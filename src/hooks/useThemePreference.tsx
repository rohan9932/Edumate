import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import { Appearance, useColorScheme as useSystemColorScheme } from 'react-native';

import { useDbStatus } from '@/db/DbProvider';
import { getSettings } from '@/db/repositories/settings';
import { syncNativeThemeAppearance } from '@/services/themeAppearance';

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

  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const setPreference = React.useCallback((next: ThemePreference) => {
    colorScheme.set(next);
    const nextResolved = resolveThemeMode(next, Appearance.getColorScheme());
    void SystemUI.setBackgroundColorAsync(nextResolved === 'dark' ? '#09090B' : '#FAFAFA');
    React.startTransition(() => {
      setPreferenceState(next);
    });
  }, []);

  React.useEffect(() => {
    if (!isReady) return;
    let active = true;
    void Promise.resolve().then(() => {
      const stored = getSettings();
      if (active && stored) {
        colorScheme.set(stored.theme);
        setPreferenceState(stored.theme);
      }
    });
    return () => { active = false; };
  }, [isReady]);

  React.useEffect(() => {
    if (!isReady) return;
    syncNativeThemeAppearance(preference, resolvedTheme);
  }, [isReady, preference, resolvedTheme]);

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
