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

interface ThemeActionsContextValue {
  setPreference: (next: ThemePreference) => void;
}

export type ThemeContextValue = GlobalThemeContextValue & ThemeActionsContextValue;

const GlobalThemeContext = React.createContext<GlobalThemeContextValue | null>(null);
const ThemeActionsContext = React.createContext<ThemeActionsContextValue | null>(null);
const bgFor = (theme: ResolvedTheme) => (theme === 'dark' ? '#09090B' : '#FAFAFA');

/** Manages Light / Dark / System theme (PD-09) directly via NativeWind and startTransition. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const systemScheme = useSystemColorScheme();
  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const seqRef = React.useRef(0);
  const preferenceRef = React.useRef<ThemePreference>('system');
  const resolvedRef = React.useRef<ResolvedTheme>(resolvedTheme);
  const pendingCommitRef = React.useRef<{ runId: number; t0: number } | null>(null);

  const applyInstant = React.useCallback((next: ThemePreference, osScheme?: 'light' | 'dark' | null) => {
    const nextResolved = resolveThemeMode(next, osScheme ?? Appearance.getColorScheme());
    preferenceRef.current = next;
    resolvedRef.current = nextResolved;
    colorScheme.set(next);
    void SystemUI.setBackgroundColorAsync(bgFor(nextResolved));
    setPreferenceState(next);
  }, []);

  const setPreference = React.useCallback((next: ThemePreference) => {
    if (next === preferenceRef.current) return;
    const runId = ++seqRef.current;
    const t0 = performance.now();
    const fromResolved = resolvedRef.current;
    const targetResolved = resolveThemeMode(next, Appearance.getColorScheme());
    logThemeDiag(runId, t0, 'onPress', `${fromResolved}->${targetResolved} (${next})`);

    preferenceRef.current = next;
    resolvedRef.current = targetResolved;
    pendingCommitRef.current = { runId, t0 };

    if (fromResolved !== targetResolved) {
      colorScheme.set(next);
      void SystemUI.setBackgroundColorAsync(bgFor(targetResolved));
    }

    React.startTransition(() => setPreferenceState(next));
    persistThemeLater(next, runId, t0);
  }, []);

  React.useLayoutEffect(() => {
    resolvedRef.current = resolvedTheme;
    const pending = pendingCommitRef.current;
    if (!pending) return;
    pendingCommitRef.current = null;
    logThemeDiag(pending.runId, pending.t0, 'committed');
  }, [resolvedTheme, preference]);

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
    if (isReady && themeLoaded) syncNativeThemeAppearance(preference, resolvedTheme);
  }, [isReady, themeLoaded, preference, resolvedTheme]);

  const globalValue = React.useMemo<GlobalThemeContextValue>(
    () => ({ preference, resolvedTheme, themeLoaded, tokens: getThemeTokens(resolvedTheme), navTheme: NAV_THEME[resolvedTheme] }),
    [preference, resolvedTheme, themeLoaded]
  );
  const actionsValue = React.useMemo<ThemeActionsContextValue>(
    () => ({ setPreference }),
    [setPreference]
  );

  return (
    <ThemeActionsContext.Provider value={actionsValue}>
      <GlobalThemeContext.Provider value={globalValue}>{children}</GlobalThemeContext.Provider>
    </ThemeActionsContext.Provider>
  );
}

export function useThemeActions(): ThemeActionsContextValue {
  const ctx = React.useContext(ThemeActionsContext);
  if (!ctx) throw new Error('useThemeActions must be used inside ThemePreferenceProvider.');
  return ctx;
}

export function useThemePreference(): ThemeContextValue {
  const globalCtx = React.useContext(GlobalThemeContext);
  const actionsCtx = React.useContext(ThemeActionsContext);
  if (!globalCtx || !actionsCtx) throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  return React.useMemo(() => ({ ...globalCtx, ...actionsCtx }), [globalCtx, actionsCtx]);
}
