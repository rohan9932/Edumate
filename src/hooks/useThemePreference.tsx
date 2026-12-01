import { useColorScheme as useNativeWindColorScheme } from 'nativewind';
import * as React from 'react';
import { useColorScheme as useSystemColorScheme } from 'react-native';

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

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
  setPreference: (next: ThemePreference) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) across NativeWind and Navigation. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const systemScheme = useSystemColorScheme();
  const { setColorScheme } = useNativeWindColorScheme();

  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const setPreference = React.useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      setColorScheme(next);
    },
    [setColorScheme]
  );

  React.useEffect(() => {
    if (!isReady) return;
    let active = true;
    void Promise.resolve().then(() => {
      const stored = getSettings();
      if (active && stored) setPreferenceState(stored.theme);
    });
    return () => { active = false; };
  }, [isReady]);

  React.useEffect(() => {
    setColorScheme(preference);
  }, [preference, setColorScheme]);

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      tokens: getThemeTokens(resolvedTheme),
      navTheme: NAV_THEME[resolvedTheme],
      setPreference,
    }),
    [preference, resolvedTheme, setPreference]
  );

  return <ThemePreferenceContext.Provider value={value}>{children}</ThemePreferenceContext.Provider>;
}

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  }
  return ctx;
}
