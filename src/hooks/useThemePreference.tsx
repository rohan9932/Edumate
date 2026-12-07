import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import { Appearance, useColorScheme as useSystemColorScheme } from 'react-native';

import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import { getThemeTokens, NAV_THEME, resolveThemeMode, type ResolvedTheme, type ThemePreference, type ThemeTokens } from '@/lib/theme';
import { syncNativeThemeAppearance } from '@/services/themeAppearance';
import { logThemeDiag, persistThemeLater } from '@/services/themeTransition';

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
}

interface ThemeActionsContextValue {
  setPreference: (next: ThemePreference) => void;
  flushPendingTheme: () => void;
}

export type ThemeContextValue = GlobalThemeContextValue & ThemeActionsContextValue;

const GlobalThemeContext = React.createContext<GlobalThemeContextValue | null>(null);
const SettingsThemeContext = React.createContext<SettingsThemeContextValue | null>(null);
const ThemeActionsContext = React.createContext<ThemeActionsContextValue | null>(null);
const bgFor = (theme: ResolvedTheme) => (theme === 'dark' ? '#09090B' : '#FAFAFA');

/** Manages theme preference (PD-09): Settings updates immediately via scoped vars; global colorScheme syncs on exit. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [localPreference, setLocalPreferenceState] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);
  const localResolvedTheme = resolveThemeMode(localPreference, systemScheme);

  const seqRef = React.useRef(0);
  const localPreferenceRef = React.useRef<ThemePreference>('system');
  const localResolvedRef = React.useRef<ResolvedTheme>(localResolvedTheme);
  const pendingGlobalRef = React.useRef<ThemePreference | null>(null);
  const pendingCommitRef = React.useRef<{ runId: number; t0: number } | null>(null);

  const applyInstant = React.useCallback((next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
    const nextResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
    pendingGlobalRef.current = null;
    localPreferenceRef.current = next;
    localResolvedRef.current = nextResolved;
    colorScheme.set(next);
    void SystemUI.setBackgroundColorAsync(bgFor(nextResolved));
    setLocalPreferenceState(next);
    setPreferenceState(next);
  }, []);

  const flushPendingTheme = React.useCallback(() => {
    const pending = pendingGlobalRef.current;
    if (!pending) return;
    pendingGlobalRef.current = null;
    colorScheme.set(pending);
    React.startTransition(() => setPreferenceState(pending));
  }, []);

  const setPreference = React.useCallback((next: ThemePreference) => {
    if (next === localPreferenceRef.current) return;
    const runId = ++seqRef.current;
    const t0 = performance.now();
    const fromResolved = localResolvedRef.current;
    const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
    logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

    localPreferenceRef.current = next;
    localResolvedRef.current = targetResolved;
    pendingCommitRef.current = { runId, t0 };
    pendingGlobalRef.current = next;

    if (fromResolved !== targetResolved) {
      void SystemUI.setBackgroundColorAsync(bgFor(targetResolved));
    }

    setLocalPreferenceState(next);
    persistThemeLater(next, runId, t0);
  }, []);

  React.useLayoutEffect(() => {
    localResolvedRef.current = localResolvedTheme;
    const pending = pendingCommitRef.current;
    if (!pending) return;
    pendingCommitRef.current = null;
    logThemeDiag(pending.runId, pending.t0, 'committed');
  }, [localResolvedTheme, localPreference]);

  React.useEffect(() => {
    if (!isReady) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const stored = getSettings();
      if (stored) applyInstant(stored.theme);
      setThemeLoaded(true);
    });
    return () => { active = false; };
  }, [isReady, applyInstant]);

  React.useEffect(() => {
    if (isReady && themeLoaded) syncNativeThemeAppearance(localPreference, localResolvedTheme);
  }, [isReady, themeLoaded, localPreference, localResolvedTheme]);

  const globalValue = React.useMemo<GlobalThemeContextValue>(
    () => ({ preference, resolvedTheme, themeLoaded, tokens: getThemeTokens(resolvedTheme), navTheme: NAV_THEME[resolvedTheme] }),
    [preference, resolvedTheme, themeLoaded]
  );
  const settingsValue = React.useMemo<SettingsThemeContextValue>(
    () => ({ selectedPreference: localPreference, localResolvedTheme, localTokens: getThemeTokens(localResolvedTheme) }),
    [localPreference, localResolvedTheme]
  );
  const actionsValue = React.useMemo<ThemeActionsContextValue>(
    () => ({ setPreference, flushPendingTheme }),
    [setPreference, flushPendingTheme]
  );

  return (
    <ThemeActionsContext.Provider value={actionsValue}>
      <GlobalThemeContext.Provider value={globalValue}>
        <SettingsThemeContext.Provider value={settingsValue}>{children}</SettingsThemeContext.Provider>
      </GlobalThemeContext.Provider>
    </ThemeActionsContext.Provider>
  );
}

export function useThemeActions(): ThemeActionsContextValue {
  const ctx = React.useContext(ThemeActionsContext);
  if (!ctx) throw new Error('useThemeActions must be used inside ThemePreferenceProvider.');
  return ctx;
}

export function useSettingsTheme(): SettingsThemeContextValue & ThemeActionsContextValue {
  const settingsCtx = React.useContext(SettingsThemeContext);
  const actionsCtx = React.useContext(ThemeActionsContext);
  if (!settingsCtx || !actionsCtx) throw new Error('useSettingsTheme must be used inside ThemePreferenceProvider.');
  return React.useMemo(() => ({ ...settingsCtx, ...actionsCtx }), [settingsCtx, actionsCtx]);
}

export function useThemePreference(): ThemeContextValue {
  const globalCtx = React.useContext(GlobalThemeContext);
  const actionsCtx = React.useContext(ThemeActionsContext);
  if (!globalCtx || !actionsCtx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return React.useMemo(() => ({ ...globalCtx, ...actionsCtx }), [globalCtx, actionsCtx]);
}
