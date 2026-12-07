import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import { Appearance, StyleSheet, useColorScheme as useSystemColorScheme, View } from 'react-native';

import { ThemeRevealOverlay } from '@/components/common/ThemeRevealOverlay';
import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import { useThemeRevealController } from '@/hooks/useThemeRevealController';
import { getThemeTokens, NAV_THEME, resolveThemeMode, type ResolvedTheme, type ThemePreference, type ThemeTokens } from '@/lib/theme';
import { syncNativeThemeAppearance } from '@/services/themeAppearance';
import { logThemeDiag, persistThemeLater, type ThemeOrigin } from '@/services/themeTransition';

export type { ThemeOrigin };

interface GlobalThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  themeLoaded: boolean;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
}

interface SettingsThemeContextValue {
  selectedPreference: ThemePreference;
  localResolvedTheme: ResolvedTheme;
  localTokens: ThemeTokens;
  prepareRevealSnapshot: (force?: boolean) => void;
  setPreference: (next: ThemePreference, origin?: ThemeOrigin) => void;
  flushPendingTheme: () => void;
}

export type ThemeContextValue = GlobalThemeContextValue & SettingsThemeContextValue;

const GlobalThemeContext = React.createContext<GlobalThemeContextValue | null>(null);
const SettingsThemeContext = React.createContext<SettingsThemeContextValue | null>(null);
const bgFor = (theme: ResolvedTheme) => (theme === 'dark' ? '#09090B' : '#FAFAFA');

/** Manages Light / Dark / System theme (PD-09) with Settings-first lazy render and snappy Skia reveal. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [localPreference, setLocalPreferenceState] = React.useState<ThemePreference>('system');
  const [selectedPreference, setSelectedPreference] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);
  const localResolvedTheme = resolveThemeMode(localPreference, systemScheme);

  const seqRef = React.useRef(0);
  const bgCommitTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const bgFrameRef = React.useRef<number | null>(null);
  const pendingGlobalThemeRef = React.useRef<{ preference: ThemePreference; runId: number } | null>(null);
  const localPreferenceRef = React.useRef<ThemePreference>('system');
  const localResolvedRef = React.useRef<ResolvedTheme>(localResolvedTheme);
  const ignoreAppearanceUntilRef = React.useRef(0);

  const {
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
  } = useThemeRevealController(localResolvedRef);

  const clearScheduledGlobalCommit = React.useCallback(() => {
    if (bgFrameRef.current !== null) { cancelAnimationFrame(bgFrameRef.current); bgFrameRef.current = null; }
    if (bgCommitTimerRef.current) { clearTimeout(bgCommitTimerRef.current); bgCommitTimerRef.current = null; }
  }, []);

  const applyGlobalTheme = React.useCallback((next: ThemePreference) => {
    ignoreAppearanceUntilRef.current = Date.now() + 500;
    colorScheme.set(next);
    React.startTransition(() => setPreferenceState(next));
  }, []);

  const applyThemeImmediate = React.useCallback(
    (next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
      const nextResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
      clearScheduledGlobalCommit();
      pendingGlobalThemeRef.current = null;
      localPreferenceRef.current = next;
      localResolvedRef.current = nextResolved;
      void SystemUI.setBackgroundColorAsync(bgFor(nextResolved));
      setLocalPreferenceState(next);
      setSelectedPreference(next);
      applyGlobalTheme(next);
    },
    [applyGlobalTheme, clearScheduledGlobalCommit]
  );

  const scheduleBackgroundGlobalCommit = React.useCallback(
    (next: ThemePreference, runId: number, t0: number) => {
      clearScheduledGlobalCommit();
      bgCommitTimerRef.current = setTimeout(() => {
        bgCommitTimerRef.current = null;
        bgFrameRef.current = requestAnimationFrame(() => {
          bgFrameRef.current = null;
          if (seqRef.current !== runId || pendingGlobalThemeRef.current?.runId !== runId) return;
          pendingGlobalThemeRef.current = null;
          logThemeDiag(runId, t0, 'background global commit');
          applyGlobalTheme(next);
        });
      }, 120);
    },
    [applyGlobalTheme, clearScheduledGlobalCommit]
  );

  const flushPendingTheme = React.useCallback(() => {
    if (busyRef.current) cleanupOverlayNow();
    clearScheduledGlobalCommit();
    const pending = pendingGlobalThemeRef.current;
    if (!pending) return;
    pendingGlobalThemeRef.current = null;
    applyGlobalTheme(pending.preference);
  }, [applyGlobalTheme, busyRef, cleanupOverlayNow, clearScheduledGlobalCommit]);

  const setPreference = React.useCallback(
    (next: ThemePreference, origin?: ThemeOrigin) => {
      if (next === localPreferenceRef.current) return;
      if (busyRef.current) cleanupOverlayNow();
      clearScheduledGlobalCommit();

      const runId = ++seqRef.current;
      const t0 = performance.now();
      const fromResolved = localResolvedRef.current;
      const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
      localPreferenceRef.current = next;
      localResolvedRef.current = targetResolved;
      setSelectedPreference(next);

      if (!origin || fromResolved === targetResolved) {
        logThemeDiag(runId, t0, fromResolved === targetResolved ? 'skip-reveal same resolved theme' : 'instant-no-origin');
        applyThemeImmediate(next);
        persistThemeLater(next, runId, t0);
        return;
      }

      void SystemUI.setBackgroundColorAsync(bgFor(targetResolved));
      pendingGlobalThemeRef.current = { preference: next, runId };
      const finishSettingsReveal = () => {
        persistThemeLater(next, runId, t0);
        scheduleBackgroundGlobalCommit(next, runId, t0);
      };

      startReveal({
        runId,
        t0,
        fromResolved,
        origin,
        getSeq: () => seqRef.current,
        onCommitLocal: () => setLocalPreferenceState(next),
        onFallback: () => {
          setLocalPreferenceState(next);
          finishSettingsReveal();
        },
        onComplete: finishSettingsReveal,
      });
    },
    [applyThemeImmediate, busyRef, cleanupOverlayNow, clearScheduledGlobalCommit, scheduleBackgroundGlobalCommit, startReveal]
  );

  React.useLayoutEffect(() => {
    localResolvedRef.current = localResolvedTheme;
    commitPendingReveal(() => seqRef.current);
  }, [localResolvedTheme, localPreference, commitPendingReveal]);

  React.useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (localPreferenceRef.current !== 'system' || Date.now() < ignoreAppearanceUntilRef.current) return;
      applyThemeImmediate('system', nextOs);
    });
    return () => { sub.remove(); clearScheduledGlobalCommit(); };
  }, [applyThemeImmediate, clearScheduledGlobalCommit]);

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

  const globalValue = React.useMemo<GlobalThemeContextValue>(
    () => ({ preference, resolvedTheme, themeLoaded, tokens: getThemeTokens(resolvedTheme), navTheme: NAV_THEME[resolvedTheme] }),
    [preference, resolvedTheme, themeLoaded]
  );
  const settingsValue = React.useMemo<SettingsThemeContextValue>(
    () => ({ selectedPreference, localResolvedTheme, localTokens: getThemeTokens(localResolvedTheme), prepareRevealSnapshot, setPreference, flushPendingTheme }),
    [selectedPreference, localResolvedTheme, prepareRevealSnapshot, setPreference, flushPendingTheme]
  );
  const rootBg = bgFor(resolvedTheme);

  return (
    <GlobalThemeContext.Provider value={globalValue}>
      <SettingsThemeContext.Provider value={settingsValue}>
        <View style={[styles.root, { backgroundColor: rootBg }]}>
          <View ref={rootRef} collapsable={false} style={[styles.root, { backgroundColor: rootBg }]}>
            {children}
          </View>
          <ThemeRevealOverlay reveal={revealState} radius={revealRadius} haloRadius={haloRadius} haloOpacity={haloOpacity} />
        </View>
      </SettingsThemeContext.Provider>
    </GlobalThemeContext.Provider>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });

export function useSettingsTheme(): SettingsThemeContextValue {
  const ctx = React.useContext(SettingsThemeContext);
  if (!ctx) throw new Error('useSettingsTheme must be used inside ThemePreferenceProvider.');
  return ctx;
}

export function useThemePreference(): ThemeContextValue {
  const globalCtx = React.useContext(GlobalThemeContext);
  const settingsCtx = React.useContext(SettingsThemeContext);
  if (!globalCtx || !settingsCtx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return React.useMemo(() => ({ ...globalCtx, ...settingsCtx }), [globalCtx, settingsCtx]);
}
