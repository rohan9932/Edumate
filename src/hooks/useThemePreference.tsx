import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import {
  AccessibilityInfo,
  Appearance,
  AppState,
  StyleSheet,
  useColorScheme as useSystemColorScheme,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import {
  getThemeTokens,
  NAV_THEME,
  resolveThemeMode,
  type ResolvedTheme,
  type ThemePreference,
  type ThemeTokens,
} from '@/lib/theme';
import { syncNativeThemeAppearance } from '@/services/themeAppearance';
import {
  captureAndPrefetchSnapshot,
  deleteTempSnapshot,
  FADE_DURATION_MS,
  HARD_TIMEOUT_MS,
  logThemeDiag,
  persistThemeLater,
} from '@/services/themeTransition';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  themeLoaded: boolean;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
  prepareSnapshot: () => void;
  setPreference: (next: ThemePreference) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) with optimistic pre-warmed cross-dissolve. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const [snapshotUri, setSnapshotUri] = React.useState<string | null>(null);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const rootRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const overlayOpacity = useSharedValue(0);
  const busyRef = React.useRef(false);
  const seqRef = React.useRef(0);
  const diagStartRef = React.useRef(0);
  const activeUriRef = React.useRef<string | null>(null);
  const prewarmUriRef = React.useRef<string | null>(null);
  const prewarmThemeRef = React.useRef<ResolvedTheme | null>(null);
  const prewarmSeqRef = React.useRef(0);
  const hardTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingFadeRef = React.useRef<{ runId: number; t0: number } | null>(null);
  const appStateRef = React.useRef(AppState.currentState);
  const reduceMotionRef = React.useRef(false);
  const preferenceRef = React.useRef<ThemePreference>('system');
  const resolvedThemeRef = React.useRef<ResolvedTheme>(resolvedTheme);
  const applyStartRef = React.useRef(0);

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const clearPrewarm = React.useCallback(() => {
    prewarmSeqRef.current += 1;
    const stale = prewarmUriRef.current;
    prewarmUriRef.current = null;
    prewarmThemeRef.current = null;
    deleteTempSnapshot(stale);
  }, []);

  const cleanupOverlayNow = React.useCallback(() => {
    if (hardTimeoutRef.current) { clearTimeout(hardTimeoutRef.current); hardTimeoutRef.current = null; }
    pendingFadeRef.current = null;
    cancelAnimation(overlayOpacity);
    overlayOpacity.set(0);
    const prevUri = activeUriRef.current;
    activeUriRef.current = null;
    setSnapshotUri(null);
    deleteTempSnapshot(prevUri);
    busyRef.current = false;
  }, [overlayOpacity]);

  const applyThemeImmediate = React.useCallback(
    (next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
      const nextResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
      const nextBg = nextResolved === 'dark' ? '#09090B' : '#FAFAFA';
      preferenceRef.current = next;
      resolvedThemeRef.current = nextResolved;
      colorScheme.set(next);
      void SystemUI.setBackgroundColorAsync(nextBg);
      setPreferenceState(next);
    },
    []
  );

  const prepareSnapshot = React.useCallback(() => {
    if (busyRef.current || reduceMotionRef.current) return;
    clearPrewarm();
    const prewarmId = ++prewarmSeqRef.current;
    const runId = seqRef.current + 1;
    const t0 = performance.now();
    diagStartRef.current = t0;
    const fromTheme = resolvedThemeRef.current;
    logThemeDiag(runId, t0, 'onPressIn', `from=${fromTheme}`);

    void captureAndPrefetchSnapshot(rootRef, runId, t0)
      .then((uri) => {
        if (prewarmSeqRef.current !== prewarmId || busyRef.current) {
          deleteTempSnapshot(uri);
          return;
        }
        prewarmUriRef.current = uri;
        prewarmThemeRef.current = fromTheme;
      })
      .catch(() => {});
  }, [clearPrewarm]);

  const setPreference = React.useCallback(
    (next: ThemePreference) => {
      const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
      const fromResolved = resolvedThemeRef.current;
      if (targetResolved === fromResolved && next === preferenceRef.current) {
        clearPrewarm();
        return;
      }

      if (busyRef.current) cleanupOverlayNow();

      const runId = ++seqRef.current;
      const t0 = diagStartRef.current > 0 ? diagStartRef.current : performance.now();
      diagStartRef.current = 0;
      logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

      const readyUri =
        !reduceMotionRef.current &&
        targetResolved !== fromResolved &&
        prewarmThemeRef.current === fromResolved
          ? prewarmUriRef.current
          : null;

      prewarmUriRef.current = null;
      prewarmThemeRef.current = null;
      prewarmSeqRef.current += 1;

      if (readyUri) {
        busyRef.current = true;
        activeUriRef.current = readyUri;
        overlayOpacity.set(1);
        pendingFadeRef.current = { runId, t0 };
        hardTimeoutRef.current = setTimeout(() => {
          if (seqRef.current === runId && busyRef.current) {
            logThemeDiag(runId, t0, 'hard-timeout');
            cleanupOverlayNow();
          }
        }, HARD_TIMEOUT_MS);
        setSnapshotUri(readyUri);
      } else {
        logThemeDiag(runId, t0, 'instant-fallback', 'snapshot not ready');
      }

      applyStartRef.current = performance.now();
      logThemeDiag(runId, t0, 'applyTheme start');
      applyThemeImmediate(next);
      logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);

      if (!readyUri) persistThemeLater(next, runId, t0);
    },
    [applyThemeImmediate, cleanupOverlayNow, clearPrewarm, overlayOpacity]
  );

  React.useLayoutEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    const pending = pendingFadeRef.current;
    if (!pending) return;
    const { runId, t0 } = pending;
    pendingFadeRef.current = null;
    const commitMs = applyStartRef.current > 0 ? Math.round(performance.now() - applyStartRef.current) : 0;
    logThemeDiag(runId, t0, 'committed', `apply->commit=${commitMs}ms`);
    requestAnimationFrame(() => {
      if (seqRef.current !== runId || !busyRef.current) return;
      const fadeStartAt = performance.now();
      logThemeDiag(runId, t0, 'fade start');
      const onFadeEnd = () => {
        if (seqRef.current !== runId) return;
        logThemeDiag(runId, t0, 'fade end', `fadeDuration=${Math.round(performance.now() - fadeStartAt)}ms`);
        cleanupOverlayNow();
        persistThemeLater(preferenceRef.current, runId, t0);
      };
      overlayOpacity.set(
        withTiming(0, { duration: FADE_DURATION_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
          'worklet';
          if (finished) runOnJS(onFadeEnd)();
        })
      );
    });
  }, [resolvedTheme, preference, cleanupOverlayNow, overlayOpacity]);

  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((e) => { reduceMotionRef.current = e; }).catch(() => {});
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (e) => { reduceMotionRef.current = e; });
    const appSub = AppState.addEventListener('change', (nextState) => { appStateRef.current = nextState; });
    const appearanceSub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (preferenceRef.current !== 'system') return;
      applyThemeImmediate('system', nextOs);
    });
    return () => {
      motionSub.remove();
      appSub.remove();
      appearanceSub.remove();
      clearPrewarm();
      cleanupOverlayNow();
    };
  }, [applyThemeImmediate, cleanupOverlayNow, clearPrewarm]);

  React.useEffect(() => {
    if (!isReady) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const stored = getSettings();
      if (stored) applyThemeImmediate(stored.theme);
      setThemeLoaded(true);
    });
    return () => { active = false; };
  }, [isReady, applyThemeImmediate]);

  React.useEffect(() => {
    if (!isReady || !themeLoaded) return;
    syncNativeThemeAppearance(preference, resolvedTheme);
  }, [isReady, themeLoaded, preference, resolvedTheme]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      themeLoaded,
      tokens: getThemeTokens(resolvedTheme),
      navTheme: NAV_THEME[resolvedTheme],
      prepareSnapshot,
      setPreference,
    }),
    [preference, resolvedTheme, themeLoaded, prepareSnapshot, setPreference]
  );

  const rootBg = resolvedTheme === 'dark' ? '#09090B' : '#FAFAFA';

  return (
    <ThemePreferenceContext.Provider value={value}>
      <View style={[styles.root, { backgroundColor: rootBg }]}>
        <View ref={rootRef} collapsable={false} style={[styles.root, { backgroundColor: rootBg }]}>
          {children}
        </View>
        {snapshotUri ? (
          <Animated.Image
            source={{ uri: snapshotUri }}
            fadeDuration={0}
            pointerEvents="none"
            resizeMode="stretch"
            style={[styles.overlay, overlayAnimatedStyle]}
          />
        ) : null}
      </View>
    </ThemePreferenceContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 99999, elevation: 99999 },
});

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return ctx;
}
