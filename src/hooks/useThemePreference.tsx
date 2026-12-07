import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import { Appearance, StyleSheet, useColorScheme as useSystemColorScheme, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import { getThemeTokens, NAV_THEME, resolveThemeMode, type ResolvedTheme, type ThemePreference, type ThemeTokens } from '@/lib/theme';
import { syncNativeThemeAppearance } from '@/services/themeAppearance';
import { FADE_DURATION_MS, logThemeDiag, persistThemeLater } from '@/services/themeTransition';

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
  setPreference: (next: ThemePreference) => void;
  flushPendingTheme: () => void;
}

export type ThemeContextValue = GlobalThemeContextValue & SettingsThemeContextValue;

const GlobalThemeContext = React.createContext<GlobalThemeContextValue | null>(null);
const SettingsThemeContext = React.createContext<SettingsThemeContextValue | null>(null);
const bgFor = (theme: ResolvedTheme) => (theme === 'dark' ? '#09090B' : '#FAFAFA');

/** Manages Light / Dark / System theme (PD-09) with instant CSS-var swap and 200ms solid crossfade. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [localPreference, setLocalPreferenceState] = React.useState<ThemePreference>('system');
  const [selectedPreference, setSelectedPreference] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const [fadeBg, setFadeBg] = React.useState('#FAFAFA');
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);
  const localResolvedTheme = resolveThemeMode(localPreference, systemScheme);

  const fadeOpacity = useSharedValue(0);
  const seqRef = React.useRef(0);
  const bgCommitTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingCommitRef = React.useRef<{ runId: number; t0: number } | null>(null);
  const pendingGlobalThemeRef = React.useRef<{ preference: ThemePreference; runId: number } | null>(null);
  const localPreferenceRef = React.useRef<ThemePreference>('system');
  const localResolvedRef = React.useRef<ResolvedTheme>(localResolvedTheme);
  const ignoreAppearanceUntilRef = React.useRef(0);

  const clearScheduledGlobalCommit = React.useCallback(() => {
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
    (next: ThemePreference, runId: number) => {
      clearScheduledGlobalCommit();
      bgCommitTimerRef.current = setTimeout(() => {
        bgCommitTimerRef.current = null;
        if (seqRef.current !== runId || pendingGlobalThemeRef.current?.runId !== runId) return;
        pendingGlobalThemeRef.current = null;
        applyGlobalTheme(next);
      }, FADE_DURATION_MS + 20);
    },
    [applyGlobalTheme, clearScheduledGlobalCommit]
  );

  const flushPendingTheme = React.useCallback(() => {
    clearScheduledGlobalCommit();
    cancelAnimation(fadeOpacity);
    fadeOpacity.set(0);
    const pending = pendingGlobalThemeRef.current;
    if (!pending) return;
    pendingGlobalThemeRef.current = null;
    applyGlobalTheme(pending.preference);
  }, [applyGlobalTheme, clearScheduledGlobalCommit, fadeOpacity]);

  const setPreference = React.useCallback(
    (next: ThemePreference) => {
      if (next === localPreferenceRef.current) return;
      clearScheduledGlobalCommit();

      const runId = ++seqRef.current;
      const t0 = performance.now();
      const fromResolved = localResolvedRef.current;
      const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
      logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

      localPreferenceRef.current = next;
      localResolvedRef.current = targetResolved;
      setSelectedPreference(next);
      void SystemUI.setBackgroundColorAsync(bgFor(targetResolved));

      if (fromResolved !== targetResolved) {
        setFadeBg(bgFor(fromResolved));
        fadeOpacity.set(0.35);
        fadeOpacity.set(withTiming(0, { duration: FADE_DURATION_MS, easing: Easing.out(Easing.quad) }));
      }

      pendingCommitRef.current = { runId, t0 };
      pendingGlobalThemeRef.current = { preference: next, runId };
      setLocalPreferenceState(next);
      persistThemeLater(next, runId, t0);
      scheduleBackgroundGlobalCommit(next, runId);
    },
    [clearScheduledGlobalCommit, fadeOpacity, scheduleBackgroundGlobalCommit]
  );

  React.useLayoutEffect(() => {
    localResolvedRef.current = localResolvedTheme;
    const pending = pendingCommitRef.current;
    if (!pending) return;
    pendingCommitRef.current = null;
    logThemeDiag(pending.runId, pending.t0, 'committed');
  }, [localResolvedTheme, localPreference]);

  React.useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme: nextOs }) => {
      if (localPreferenceRef.current !== 'system' || Date.now() < ignoreAppearanceUntilRef.current) return;
      applyThemeImmediate('system', nextOs);
    });
    return () => { sub.remove(); clearScheduledGlobalCommit(); cancelAnimation(fadeOpacity); };
  }, [applyThemeImmediate, clearScheduledGlobalCommit, fadeOpacity]);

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
    () => ({ selectedPreference, localResolvedTheme, localTokens: getThemeTokens(localResolvedTheme), setPreference, flushPendingTheme }),
    [selectedPreference, localResolvedTheme, setPreference, flushPendingTheme]
  );
  const fadeStyle = useAnimatedStyle(() => ({ opacity: fadeOpacity.value }));
  const rootBg = bgFor(resolvedTheme);

  return (
    <GlobalThemeContext.Provider value={globalValue}>
      <SettingsThemeContext.Provider value={settingsValue}>
        <View style={[styles.root, { backgroundColor: rootBg }]}>
          {children}
          <Animated.View
            pointerEvents="none"
            style={[styles.fadeOverlay, { backgroundColor: fadeBg }, fadeStyle]}
          />
        </View>
      </SettingsThemeContext.Provider>
    </GlobalThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fadeOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 99999 },
});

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
