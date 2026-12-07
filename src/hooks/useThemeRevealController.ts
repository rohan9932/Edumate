import type { SkImage } from '@shopify/react-native-skia';
import * as React from 'react';
import { AccessibilityInfo, Dimensions } from 'react-native';
import { cancelAnimation, Easing, runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';

import type { ThemeRevealState } from '@/components/common/ThemeRevealOverlay';
import { useSwipeLock } from '@/hooks/useSwipeLock';
import type { ResolvedTheme } from '@/lib/theme';
import {
  captureViewInMemory,
  computeRevealGeometry,
  disposeSkImage,
  HALO_DURATION_MS,
  HARD_TIMEOUT_MS,
  logThemeDiag,
  REVEAL_DURATION_MS,
  type ThemeOrigin,
} from '@/services/themeTransition';

interface StartRevealParams {
  runId: number;
  t0: number;
  fromResolved: ResolvedTheme;
  origin: ThemeOrigin;
  onCommitLocal: () => void;
  onFallback: () => void;
}

/** Manages deduplicated Skia snapshot prewarm, circular reveal overlay, and Reanimated values. */
export function useThemeRevealController(localResolvedRef: React.MutableRefObject<ResolvedTheme>) {
  const { isSwipeLocked } = useSwipeLock();
  const rootRef = React.useRef<React.ComponentRef<typeof import('react-native').View>>(null);
  const [revealState, setRevealState] = React.useState<ThemeRevealState | null>(null);

  const revealRadius = useSharedValue(0);
  const haloRadius = useSharedValue(0);
  const haloOpacity = useSharedValue(0);
  const busyRef = React.useRef(false);
  const activeImageRef = React.useRef<SkImage | null>(null);
  const prewarmImageRef = React.useRef<SkImage | null>(null);
  const prewarmThemeRef = React.useRef<ResolvedTheme | null>(null);
  const prewarmSeqRef = React.useRef(0);
  const prewarmInFlightRef = React.useRef(false);
  const hardTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRevealRef = React.useRef<{ runId: number; t0: number; maxRadius: number; onComplete: () => void } | null>(null);
  const reduceMotionRef = React.useRef(false);
  const isModalOpenRef = React.useRef(isSwipeLocked);

  React.useEffect(() => { isModalOpenRef.current = isSwipeLocked; }, [isSwipeLocked]);

  const clearPrewarm = React.useCallback(() => {
    prewarmSeqRef.current += 1;
    prewarmInFlightRef.current = false;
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

  const prepareRevealSnapshot = React.useCallback((force = false) => {
    if (busyRef.current || reduceMotionRef.current || isModalOpenRef.current) return;
    const currentTheme = localResolvedRef.current;
    if (!force && prewarmImageRef.current && prewarmThemeRef.current === currentTheme) return;
    if (prewarmInFlightRef.current) return;

    clearPrewarm();
    prewarmInFlightRef.current = true;
    const prewarmId = ++prewarmSeqRef.current;
    void captureViewInMemory(rootRef).then(({ image, captureMs }) => {
      prewarmInFlightRef.current = false;
      if (prewarmSeqRef.current !== prewarmId || busyRef.current || !image) {
        disposeSkImage(image);
        return;
      }
      prewarmImageRef.current = image;
      prewarmThemeRef.current = currentTheme;
      logThemeDiag(0, performance.now() - captureMs, 'prewarm ready', `${captureMs}ms`);
    }).catch(() => { prewarmInFlightRef.current = false; });
  }, [clearPrewarm, localResolvedRef]);

  const startReveal = React.useCallback(
    (params: StartRevealParams & { getSeq: () => number; onComplete: () => void }) => {
      const { runId, t0, fromResolved, origin, onCommitLocal, onFallback, getSeq, onComplete } = params;
      const launchWithImage = (image: SkImage | null) => {
        if (getSeq() !== runId) { disposeSkImage(image); return; }
        if (!image || reduceMotionRef.current || isModalOpenRef.current) {
          disposeSkImage(image);
          onFallback();
          return;
        }
        const { width, height } = Dimensions.get('window');
        const geom = computeRevealGeometry(width, height, origin);
        busyRef.current = true;
        activeImageRef.current = image;
        revealRadius.set(0);
        haloRadius.set(0);
        haloOpacity.set(0.85);
        haloRadius.set(withTiming(120, { duration: HALO_DURATION_MS, easing: Easing.out(Easing.cubic) }));
        haloOpacity.set(withTiming(0, { duration: HALO_DURATION_MS, easing: Easing.out(Easing.quad) }));
        pendingRevealRef.current = { runId, t0, maxRadius: geom.maxRadius, onComplete };
        hardTimeoutRef.current = setTimeout(() => {
          if (getSeq() === runId && busyRef.current) cleanupOverlayNow();
        }, HARD_TIMEOUT_MS);
        setRevealState({ image, ...geom });
        logThemeDiag(runId, t0, 'overlay mounted');
        requestAnimationFrame(() => {
          if (getSeq() === runId && busyRef.current) onCommitLocal();
        });
      };

      const readyImage =
        !reduceMotionRef.current && !isModalOpenRef.current && prewarmThemeRef.current === fromResolved
          ? prewarmImageRef.current
          : null;
      prewarmImageRef.current = null;
      prewarmThemeRef.current = null;
      prewarmSeqRef.current += 1;
      prewarmInFlightRef.current = false;

      if (readyImage) launchWithImage(readyImage);
      else if (!reduceMotionRef.current && !isModalOpenRef.current) {
        void captureViewInMemory(rootRef).then(({ image }) => launchWithImage(image)).catch(() => launchWithImage(null));
      } else launchWithImage(null);
    },
    [cleanupOverlayNow, haloOpacity, haloRadius, revealRadius]
  );

  const commitPendingReveal = React.useCallback(
    (getSeq: () => number) => {
      const pending = pendingRevealRef.current;
      if (!pending) return;
      const { runId, t0, maxRadius, onComplete } = pending;
      pendingRevealRef.current = null;
      const revealStart = performance.now();
      logThemeDiag(runId, t0, 'committed');
      const onRevealEnd = () => {
        if (getSeq() !== runId) return;
        logThemeDiag(runId, t0, 'reveal end', `revealDuration=${Math.round(performance.now() - revealStart)}ms`);
        cleanupOverlayNow();
        setTimeout(() => { if (!busyRef.current) prepareRevealSnapshot(true); }, 180);
        onComplete();
      };
      revealRadius.set(
        withTiming(maxRadius, { duration: REVEAL_DURATION_MS, easing: Easing.out(Easing.cubic) }, (finished) => {
          'worklet';
          if (finished) runOnJS(onRevealEnd)();
        })
      );
    },
    [cleanupOverlayNow, prepareRevealSnapshot, revealRadius]
  );

  React.useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then((e) => { reduceMotionRef.current = e; }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (e) => { reduceMotionRef.current = e; });
    return () => { sub.remove(); clearPrewarm(); cleanupOverlayNow(); };
  }, [cleanupOverlayNow, clearPrewarm]);

  return {
    rootRef,
    revealState,
    revealRadius,
    haloRadius,
    haloOpacity,
    busyRef,
    prepareRevealSnapshot,
    cleanupOverlayNow,
    startReveal,
    commitPendingReveal,
  };
}
