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
import { getSettings, updateSettings } from '@/db/repositories/settings';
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
  captureThemeSnapshot,
  deleteTempSnapshot,
  FADE_DURATION_MS,
  HARD_TIMEOUT_MS,
  logThemeStage,
  nextFrame,
} from '@/services/themeTransition';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  themeLoaded: boolean;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
  setPreference: (next: ThemePreference) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) with snapshot cross-dissolve. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const [snapshotUri, setSnapshotUri] = React.useState<string | null>(null);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const rootRef = React.useRef<View>(null);
  const overlayOpacity = useSharedValue(0);
  const busyRef = React.useRef(false);
  const seqRef = React.useRef(0);
  const activeUriRef = React.useRef<string | null>(null);
  const hardTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadResolverRef = React.useRef<(() => void) | null>(null);
  const commitResolverRef = React.useRef<(() => void) | null>(null);
  const fadeResolverRef = React.useRef<(() => void) | null>(null);
  const appStateRef = React.useRef(AppState.currentState);
  const reduceMotionRef = React.useRef(false);
  const preferenceRef = React.useRef<ThemePreference>('system');
  const resolvedThemeRef = React.useRef<ResolvedTheme>(resolvedTheme);

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const cleanupOverlayNow = React.useCallback(() => {
    if (hardTimeoutRef.current) {
      clearTimeout(hardTimeoutRef.current);
      hardTimeoutRef.current = null;
    }
    cancelAnimation(overlayOpacity);
    overlayOpacity.set(0);
    const prevUri = activeUriRef.current;
    activeUriRef.current = null;
    setSnapshotUri(null);
    deleteTempSnapshot(prevUri);
    loadResolverRef.current?.();
    commitResolverRef.current?.();
    fadeResolverRef.current?.();
    loadResolverRef.current = null;
    commitResolverRef.current = null;
    fadeResolverRef.current = null;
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

  const persistThemeLater = React.useCallback((next: ThemePreference) => {
    setTimeout(() => {
      try { updateSettings({ theme: next }); } catch {}
    }, 0);
  }, []);

  const switchThemeSmoothly = React.useCallback(
    async (next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
      const targetResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
      const fromResolved = resolvedThemeRef.current;
      if (targetResolved === fromResolved && next === preferenceRef.current) return;
      if (busyRef.current) cleanupOverlayNow();
      if (reduceMotionRef.current || targetResolved === fromResolved) {
        applyThemeImmediate(next, osScheme);
        persistThemeLater(next);
        return;
      }

      const runId = ++seqRef.current;
      const t0 = performance.now();
      busyRef.current = true;
      logThemeStage(runId, t0, 'tap', `${fromResolved}->${targetResolved} (${next})`);

      hardTimeoutRef.current = setTimeout(() => {
        if (seqRef.current === runId && busyRef.current) {
          logThemeStage(runId, t0, 'hard-timeout-cleanup');
          cleanupOverlayNow();
        }
      }, HARD_TIMEOUT_MS);

      try {
        const uri = await captureThemeSnapshot(rootRef);
        if (seqRef.current !== runId) {
          deleteTempSnapshot(uri);
          return;
        }
        logThemeStage(runId, t0, 'snapshot captured');

        activeUriRef.current = uri;
        overlayOpacity.set(1);
        await new Promise<void>((resolve) => {
          loadResolverRef.current = resolve;
          setSnapshotUri(uri);
        });
        await nextFrame();
        if (seqRef.current !== runId) return;
        logThemeStage(runId, t0, 'overlay painted');

        const appliedAt = performance.now();
        await new Promise<void>((resolve) => {
          commitResolverRef.current = resolve;
          applyThemeImmediate(next, osScheme);
        });
        logThemeStage(runId, t0, 'theme applied');

        await nextFrame();
        await nextFrame();
        if (seqRef.current !== runId) return;
        const committedAt = performance.now();
        logThemeStage(runId, t0, 'committed', `apply->commit=${Math.round(committedAt - appliedAt)}ms`);

        const fadeStartAt = performance.now();
        logThemeStage(runId, t0, 'fade start');
        await new Promise<void>((resolve) => {
          fadeResolverRef.current = resolve;
          const finish = () => { fadeResolverRef.current?.(); fadeResolverRef.current = null; };
          overlayOpacity.set(
            withTiming(0, { duration: FADE_DURATION_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
              'worklet';
              if (finished) runOnJS(finish)();
            })
          );
        });
        if (seqRef.current !== runId) return;
        logThemeStage(runId, t0, 'fade end', `fadeDuration=${Math.round(performance.now() - fadeStartAt)}ms`);
      } catch {
        if (seqRef.current === runId) { cleanupOverlayNow(); applyThemeImmediate(next, osScheme); }
      } finally {
        if (seqRef.current === runId) { cleanupOverlayNow(); persistThemeLater(next); }
      }
    },
    [applyThemeImmediate, cleanupOverlayNow, overlayOpacity, persistThemeLater]
  );

  const setPreference = React.useCallback(
    (next: ThemePreference) => {
      void switchThemeSmoothly(next);
    },
    [switchThemeSmoothly]
  );

  React.useLayoutEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    commitResolverRef.current?.();
    commitResolverRef.current = null;
  }, [resolvedTheme, preference]);

  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((e) => { reduceMotionRef.current = e; }).catch(() => {});
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (e) => { reduceMotionRef.current = e; });
    const appSub = AppState.addEventListener('change', (nextState) => { appStateRef.current = nextState; });
    const appearanceSub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (preferenceRef.current !== 'system') return;
      if (appStateRef.current === 'active') void switchThemeSmoothly('system', nextOs);
      else applyThemeImmediate('system', nextOs);
    });
    return () => {
      motionSub.remove();
      appSub.remove();
      appearanceSub.remove();
      cleanupOverlayNow();
    };
  }, [applyThemeImmediate, cleanupOverlayNow, switchThemeSmoothly]);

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

  const handleSnapshotLoad = React.useCallback(() => {
    loadResolverRef.current?.();
    loadResolverRef.current = null;
  }, []);

  const handleSnapshotError = React.useCallback(() => {
    cleanupOverlayNow();
  }, [cleanupOverlayNow]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      themeLoaded,
      tokens: getThemeTokens(resolvedTheme),
      navTheme: NAV_THEME[resolvedTheme],
      setPreference,
    }),
    [preference, resolvedTheme, themeLoaded, setPreference]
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
            onLoad={handleSnapshotLoad}
            onError={handleSnapshotError}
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
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 99999, elevation: 99999 },
});

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return ctx;
}
