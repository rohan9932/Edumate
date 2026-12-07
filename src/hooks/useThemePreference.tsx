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
  CAPTURE_BUDGET_MS,
  captureViewInMemory,
  disposeSkImage,
  HARD_TIMEOUT_MS,
  logThemeDiag,
  nextFrame,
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
  setPreference: (next: ThemePreference, origin?: ThemeOrigin) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) with Skia circular reveal. */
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
  const busyRef = React.useRef(false);
  const seqRef = React.useRef(0);
  const activeImageRef = React.useRef<SkImage | null>(null);
  const hardTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRevealRef = React.useRef<{ runId: number; t0: number; maxRadius: number } | null>(null);
  const appStateRef = React.useRef(AppState.currentState);
  const reduceMotionRef = React.useRef(false);
  const preferenceRef = React.useRef<ThemePreference>('system');
  const resolvedThemeRef = React.useRef<ResolvedTheme>(resolvedTheme);
  const isModalOpenRef = React.useRef(isSwipeLocked);
  const applyStartRef = React.useRef(0);
  const ignoreAppearanceUntilRef = React.useRef(0);

  React.useEffect(() => {
    isModalOpenRef.current = isSwipeLocked;
  }, [isSwipeLocked]);

  const cleanupOverlayNow = React.useCallback(() => {
    if (hardTimeoutRef.current) { clearTimeout(hardTimeoutRef.current); hardTimeoutRef.current = null; }
    pendingRevealRef.current = null;
    cancelAnimation(revealRadius);
    revealRadius.set(0);
    const prevImage = activeImageRef.current;
    activeImageRef.current = null;
    setRevealState(null);
    disposeSkImage(prevImage);
    busyRef.current = false;
  }, [revealRadius]);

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

  const switchWithCircularReveal = React.useCallback(
    async (next: ThemePreference, origin?: ThemeOrigin, osScheme?: 'light' | 'dark' | null) => {
      const targetResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
      const fromResolved = resolvedThemeRef.current;
      if (targetResolved === fromResolved && next === preferenceRef.current) return;
      if (busyRef.current) cleanupOverlayNow();

      const runId = ++seqRef.current;
      const t0 = performance.now();
      logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

      // Step 1: Optimistically update selected option synchronously on the tap frame
      setSelectedPreference(next);

      if (reduceMotionRef.current || targetResolved === fromResolved || isModalOpenRef.current) {
        applyStartRef.current = performance.now();
        logThemeDiag(runId, t0, 'applyTheme start', 'instant-fallback');
        applyThemeImmediate(next, osScheme);
        logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);
        persistThemeLater(next, runId, t0);
        return;
      }

      busyRef.current = true;
      hardTimeoutRef.current = setTimeout(() => {
        if (seqRef.current === runId && busyRef.current) {
          logThemeDiag(runId, t0, 'hard-timeout');
          cleanupOverlayNow();
        }
      }, HARD_TIMEOUT_MS);

      try {
        // Step 2: Wait 1 frame so the new selection state is painted, then capture OLD screen in memory
        await nextFrame();
        if (seqRef.current !== runId) return;
        logThemeDiag(runId, t0, 'selection painted');

        const { image, captureMs } = await captureViewInMemory(rootRef, runId, t0);
        if (seqRef.current !== runId) {
          disposeSkImage(image);
          return;
        }
        if (!image || captureMs > CAPTURE_BUDGET_MS) {
          disposeSkImage(image);
          logThemeDiag(runId, t0, 'capture-budget-fallback', `${captureMs}ms`);
          cleanupOverlayNow();
          applyStartRef.current = performance.now();
          logThemeDiag(runId, t0, 'applyTheme start');
          applyThemeImmediate(next, osScheme);
          logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);
          persistThemeLater(next, runId, t0);
          return;
        }

        const { width, height } = Dimensions.get('window');
        const cx = origin ? origin.x : width / 2;
        const cy = origin ? origin.y : height / 2;
        const maxRadius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));

        // Step 3 & 4: Mount Skia Canvas overlay + apply new theme in ONE batched update
        activeImageRef.current = image;
        revealRadius.set(0);
        pendingRevealRef.current = { runId, t0, maxRadius };
        applyStartRef.current = performance.now();
        logThemeDiag(runId, t0, 'overlay mounted + applyTheme start');
        setRevealState({ image, cx, cy, maxRadius, width, height });
        applyThemeImmediate(next, osScheme);
        logThemeDiag(runId, t0, 'applyTheme end', `${Math.round(performance.now() - applyStartRef.current)}ms`);
      } catch (err) {
        if (seqRef.current === runId) {
          logThemeDiag(runId, t0, 'reveal-error', err instanceof Error ? err.message : String(err));
          cleanupOverlayNow();
          applyThemeImmediate(next, osScheme);
          persistThemeLater(next, runId, t0);
        }
      }
    },
    [applyThemeImmediate, cleanupOverlayNow, revealRadius]
  );

  const setPreference = React.useCallback(
    (next: ThemePreference, origin?: ThemeOrigin) => {
      void switchWithCircularReveal(next, origin);
    },
    [switchWithCircularReveal]
  );

  // Step 5: Once new theme is committed, wait 1 rAF then run circular reveal on UI thread
  React.useLayoutEffect(() => {
    resolvedThemeRef.current = resolvedTheme;
    const pending = pendingRevealRef.current;
    if (!pending) return;
    const { runId, t0, maxRadius } = pending;
    pendingRevealRef.current = null;

    const commitMs = applyStartRef.current > 0 ? Math.round(performance.now() - applyStartRef.current) : 0;
    logThemeDiag(runId, t0, 'committed', `apply->commit=${commitMs}ms`);

    requestAnimationFrame(() => {
      if (seqRef.current !== runId || !busyRef.current) return;
      const revealStartAt = performance.now();
      logThemeDiag(runId, t0, 'reveal start', `maxRadius=${Math.round(maxRadius)}`);
      const onRevealEnd = () => {
        if (seqRef.current !== runId) return;
        logThemeDiag(runId, t0, 'reveal end', `revealDuration=${Math.round(performance.now() - revealStartAt)}ms`);
        cleanupOverlayNow();
        persistThemeLater(preferenceRef.current, runId, t0);
      };
      revealRadius.set(
        withTiming(maxRadius, { duration: REVEAL_DURATION_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
          'worklet';
          if (finished) runOnJS(onRevealEnd)();
        })
      );
    });
  }, [resolvedTheme, preference, cleanupOverlayNow, revealRadius]);

  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((e) => { reduceMotionRef.current = e; }).catch(() => {});
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', (e) => { reduceMotionRef.current = e; });
    const appSub = AppState.addEventListener('change', (s) => { appStateRef.current = s; });
    const appearanceSub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (preferenceRef.current !== 'system' || Date.now() < ignoreAppearanceUntilRef.current) return;
      if (appStateRef.current === 'active') void switchWithCircularReveal('system', undefined, nextOs);
      else applyThemeImmediate('system', nextOs);
    });
    return () => { motionSub.remove(); appSub.remove(); appearanceSub.remove(); cleanupOverlayNow(); };
  }, [applyThemeImmediate, cleanupOverlayNow, switchWithCircularReveal]);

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
      selectedPreference,
      resolvedTheme,
      themeLoaded,
      tokens: getThemeTokens(resolvedTheme),
      navTheme: NAV_THEME[resolvedTheme],
      setPreference,
    }),
    [preference, selectedPreference, resolvedTheme, themeLoaded, setPreference]
  );

  const rootBg = resolvedTheme === 'dark' ? '#09090B' : '#FAFAFA';

  return (
    <ThemePreferenceContext.Provider value={value}>
      <View style={[styles.root, { backgroundColor: rootBg }]}>
        <View ref={rootRef} collapsable={false} style={[styles.root, { backgroundColor: rootBg }]}>
          {children}
        </View>
        <ThemeRevealOverlay reveal={revealState} radius={revealRadius} />
      </View>
    </ThemePreferenceContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return ctx;
}
