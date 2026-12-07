import type { SkImage } from '@shopify/react-native-skia';
import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import {
  AccessibilityInfo,
  Appearance,
  AppState,
  Dimensions,
  StyleSheet,
  useColorScheme as useSystemColorScheme,
  View,
} from 'react-native';
import { cancelAnimation, Easing, runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemeRevealOverlay, type ThemeRevealState } from '@/components/common/ThemeRevealOverlay';
import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import { useSwipeLock } from '@/hooks/useSwipeLock';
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
  captureViewInMemory,
  disposeSkImage,
  HARD_TIMEOUT_MS,
  logThemeDiag,
  persistThemeLater,
  REVEAL_DURATION_MS,
} from '@/services/themeTransition';

export interface ThemeOrigin {
  x: number;
  y: number;
}

interface ThemeContextValue {
  preference: ThemePreference;
  selectedPreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  themeLoaded: boolean;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
  prepareRevealSnapshot: () => void;
  setPreference: (next: ThemePreference, origin?: ThemeOrigin) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) with 0ms-overhead Skia circular reveal. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const { isSwipeLocked } = useSwipeLock();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [selectedPreference, setSelectedPreference] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const [revealState, setRevealState] = React.useState<ThemeRevealState | null>(null);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const rootRef = React.useRef<React.ComponentRef<typeof View>>(null);
  const revealRadius = useSharedValue(0);
  const haloRadius = useSharedValue(0);
  const haloOpacity = useSharedValue(0);
  const busyRef = React.useRef(false);
  const seqRef = React.useRef(0);
  const activeImageRef = React.useRef<SkImage | null>(null);
  const prewarmImageRef = React.useRef<SkImage | null>(null);
  const prewarmThemeRef = React.useRef<ResolvedTheme | null>(null);
  const prewarmSeqRef = React.useRef(0);
  const hardTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRevealRef = React.useRef<{ runId: number; t0: number; maxRadius: number } | null>(null);
  const appStateRef = React.useRef(AppState.currentState);
  const reduceMotionRef = React.useRef(false);
  const preferenceRef = React.useRef<ThemePreference>('system');
  const resolvedThemeRef = React.useRef<ResolvedTheme>(resolvedTheme);
  const isModalOpenRef = React.useRef(isSwipeLocked);
  const applyStartRef = React.useRef(0);
  const ignoreAppearanceUntilRef = React.useRef(0);

  React.useEffect(() => { isModalOpenRef.current = isSwipeLocked; }, [isSwipeLocked]);

  const clearPrewarm = React.useCallback(() => {
    prewarmSeqRef.current += 1;
    const stale = prewarmImageRef.current;
    prewarmImageRef.current = null;
    prewarmThemeRef.current = null;
    disposeSkImage(stale);
  }, []);

  const cleanupOverlayNow = React.useCallback(() => {
    if (hardTimeoutRef.current) { clearTimeout(hardTimeoutRef.current); hardTimeoutRef.current = null; }
    pendingRevealRef.current = null;
    cancelAnimation(revealRadius); cancelAnimation(haloRadius); cancelAnimation(haloOpacity);
    revealRadius.set(0); haloRadius.set(0); haloOpacity.set(0);
    const prevImage = activeImageRef.current;
    activeImageRef.current = null;
    setRevealState(null);
    disposeSkImage(prevImage);
    busyRef.current = false;
  }, [haloOpacity, haloRadius, revealRadius]);

  const prepareRevealSnapshot = React.useCallback(() => {
    if (busyRef.current || reduceMotionRef.current || isModalOpenRef.current) return;
    clearPrewarm();
    const prewarmId = ++prewarmSeqRef.current;
    const capturedTheme = resolvedThemeRef.current;
    void captureViewInMemory(rootRef)
      .then(({ image, captureMs }) => {
        if (prewarmSeqRef.current !== prewarmId || busyRef.current || !image) {
          disposeSkImage(image);
          return;
        }
        prewarmImageRef.current = image;
        prewarmThemeRef.current = capturedTheme;
        if (process.env.EXPO_PUBLIC_THEME_DIAG === '1') {
          console.log(`[ThemeDiag] prewarm ready (${captureMs}ms, theme=${capturedTheme})`);
        }
      })
      .catch(() => {});
  }, [clearPrewarm]);

  const applyThemeImmediate = React.useCallback(
    (next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
      const nextResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
      const nextBg = nextResolved === 'dark' ? '#09090B' : '#FAFAFA';
      preferenceRef.current = next;
      resolvedThemeRef.current = nextResolved;
      ignoreAppearanceUntilRef.current = Date.now() + 500;
      colorScheme.set(next);
      void SystemUI.setBackgroundColorAsync(nextBg);
      setPreferenceState(next);
      setSelectedPreference(next);
    },
    []
  );

  const setPreference = React.useCallback(
    (next: ThemePreference, origin?: ThemeOrigin) => {
      if (next === preferenceRef.current) return;
      if (busyRef.current) cleanupOverlayNow();

      const runId = ++seqRef.current;
      const t0 = performance.now();
      const fromResolved = resolvedThemeRef.current;
      const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
      logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

      setSelectedPreference(next);

      const readyImage =
        !reduceMotionRef.current &&
        !isModalOpenRef.current &&
        prewarmThemeRef.current === fromResolved
          ? prewarmImageRef.current
          : null;

      prewarmImageRef.current = null;
      prewarmThemeRef.current = null;
      prewarmSeqRef.current += 1;

      if (!readyImage) {
        applyStartRef.current = performance.now();
        logThemeDiag(runId, t0, 'applyTheme start', 'instant-no-prewarm');
        applyThemeImmediate(next);
        logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);
        persistThemeLater(next, runId, t0);
        setTimeout(() => { if (!busyRef.current) prepareRevealSnapshot(); }, 350);
        return;
      }

      const { width, height } = Dimensions.get('window');
      const cx = origin ? origin.x : width / 2;
      const cy = origin ? origin.y : height / 2;
      const maxRadius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));

      busyRef.current = true;
      activeImageRef.current = readyImage;
      revealRadius.set(0);
      haloRadius.set(0);
      haloOpacity.set(1);
      haloRadius.set(withTiming(64, { duration: 240, easing: Easing.out(Easing.cubic) }));
      haloOpacity.set(withTiming(0, { duration: 280, easing: Easing.out(Easing.quad) }));
      pendingRevealRef.current = { runId, t0, maxRadius };
      hardTimeoutRef.current = setTimeout(() => {
        if (seqRef.current === runId && busyRef.current) {
          logThemeDiag(runId, t0, 'hard-timeout');
          cleanupOverlayNow();
        }
      }, HARD_TIMEOUT_MS);

      setRevealState({ image: readyImage, cx, cy, maxRadius, width, height });
      requestAnimationFrame(() => {
        if (seqRef.current !== runId || !busyRef.current) return;
        applyStartRef.current = performance.now();
        logThemeDiag(runId, t0, 'overlay mounted + applyTheme start');
        applyThemeImmediate(next);
        logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);
      });
    },
    [applyThemeImmediate, cleanupOverlayNow, haloOpacity, haloRadius, prepareRevealSnapshot, revealRadius]
  );

  React.useLayoutEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    const pending = pendingRevealRef.current;
    if (!pending) return;
    const { runId, t0, maxRadius } = pending;
    pendingRevealRef.current = null;

    const commitMs = applyStartRef.current > 0 ? Math.round(performance.now() - applyStartRef.current) : 0;
    logThemeDiag(runId, t0, 'committed', `apply->commit=${commitMs}ms`);

    const revealStartAt = performance.now();
    logThemeDiag(runId, t0, 'reveal start', `maxRadius=${Math.round(maxRadius)}`);
    const onRevealEnd = () => {
      if (seqRef.current !== runId) return;
      logThemeDiag(runId, t0, 'reveal end', `revealDuration=${Math.round(performance.now() - revealStartAt)}ms`);
      cleanupOverlayNow();
      persistThemeLater(preferenceRef.current, runId, t0);
      setTimeout(() => { if (!busyRef.current) prepareRevealSnapshot(); }, 500);
    };
    revealRadius.set(
      withTiming(maxRadius, { duration: REVEAL_DURATION_MS, easing: Easing.bezier(0.22, 1, 0.36, 1) }, (finished) => {
        'worklet';
        if (finished) runOnJS(onRevealEnd)();
      })
    );
  }, [resolvedTheme, preference, cleanupOverlayNow, prepareRevealSnapshot, revealRadius]);

  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((e) => { reduceMotionRef.current = e; }).catch(() => {});
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (e) => { reduceMotionRef.current = e; });
    const appSub = AppState.addEventListener('change', (s) => { appStateRef.current = s; });
    const appearanceSub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (preferenceRef.current !== 'system' || Date.now() < ignoreAppearanceUntilRef.current) return;
      if (appStateRef.current === 'active') setPreference('system');
      else applyThemeImmediate('system', nextOs);
    });
    return () => { motionSub.remove(); appSub.remove(); appearanceSub.remove(); clearPrewarm(); cleanupOverlayNow(); };
  }, [applyThemeImmediate, cleanupOverlayNow, clearPrewarm, setPreference]);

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
    if (isReady && themeLoaded) syncNativeThemeAppearance(preference, resolvedTheme);
  }, [isReady, themeLoaded, preference, resolvedTheme]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({ preference, selectedPreference, resolvedTheme, themeLoaded, tokens: getThemeTokens(resolvedTheme), navTheme: NAV_THEME[resolvedTheme], prepareRevealSnapshot, setPreference }),
    [preference, selectedPreference, resolvedTheme, themeLoaded, prepareRevealSnapshot, setPreference]
  );

  const rootBg = resolvedTheme === 'dark' ? '#09090B' : '#FAFAFA';

  return (
    <ThemePreferenceContext.Provider value={value}>
      <View style={[styles.root, { backgroundColor: rootBg }]}>
        <View ref={rootRef} collapsable={false} style={[styles.root, { backgroundColor: rootBg }]}>
          {children}
        </View>
        <ThemeRevealOverlay
          reveal={revealState}
          radius={revealRadius}
          haloRadius={haloRadius}
          haloOpacity={haloOpacity}
        />
      </View>
    </ThemePreferenceContext.Provider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return ctx;
}
