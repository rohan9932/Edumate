import * as SystemUI from 'expo-system-ui';
import { colorScheme } from 'nativewind';
import * as React from 'react';
import { Appearance, StyleSheet, useColorScheme as useSystemColorScheme, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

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
  themeLoaded: boolean;
  tokens: ThemeTokens;
  navTheme: (typeof NAV_THEME)['light'];
  setPreference: (next: ThemePreference) => void;
}

const ThemePreferenceContext = React.createContext<ThemeContextValue | null>(null);

/** Manages Light / Dark / System theme preference (PD-09) across NativeWind and Navigation. */
export function ThemePreferenceProvider({ children }: { children: React.ReactNode }) {
  const { isReady } = useDbStatus();
  const [preference, setPreferenceState] = React.useState<ThemePreference>('system');
  const [themeLoaded, setThemeLoaded] = React.useState(false);
  const systemScheme = useSystemColorScheme();

  const rootOpacity = useSharedValue(1);
  const [containerBg, setContainerBg] = React.useState('#09090B');
  const transitionSeqRef = React.useRef(0);
  const switchTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolvedTheme = resolveThemeMode(preference, systemScheme);

  const animatedStyle = useAnimatedStyle(() => ({
    flex: 1,
    opacity: rootOpacity.value,
  }));

  const setPreference = React.useCallback(
    (next: ThemePreference) => {
      const nextResolved = resolveThemeMode(next, Appearance.getColorScheme());
      const nextBg = nextResolved === 'dark' ? '#09090B' : '#FAFAFA';
      const seq = ++transitionSeqRef.current;

      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
      }

      setContainerBg(nextBg);
      rootOpacity.set(
        withTiming(0.18, {
          duration: 160,
          easing: Easing.out(Easing.cubic),
        })
      );

      switchTimerRef.current = setTimeout(() => {
        if (seq !== transitionSeqRef.current) return;

        colorScheme.set(next);
        void SystemUI.setBackgroundColorAsync(nextBg);
        setPreferenceState(next);

        requestAnimationFrame(() => {
          if (seq !== transitionSeqRef.current) return;
          rootOpacity.set(
            withTiming(1, {
              duration: 260,
              easing: Easing.out(Easing.cubic),
            })
          );
        });
      }, 165);
    },
    [rootOpacity]
  );

  React.useEffect(() => {
    return () => {
      if (switchTimerRef.current) {
        clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!isReady) return;
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const stored = getSettings();
      if (stored) {
        const nextResolved = resolveThemeMode(stored.theme, Appearance.getColorScheme());
        colorScheme.set(stored.theme);
        void SystemUI.setBackgroundColorAsync(nextResolved === 'dark' ? '#09090B' : '#FAFAFA');
        setPreferenceState(stored.theme);
      }
      setThemeLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [isReady]);

  React.useEffect(() => {
    if (!isReady || !themeLoaded) return;
    syncNativeThemeAppearance(preference, resolvedTheme);
  }, [isReady, themeLoaded, preference, resolvedTheme]);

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

  return (
    <ThemePreferenceContext.Provider value={value}>
      <View style={[styles.root, { backgroundColor: containerBg }]}>
        <Animated.View style={animatedStyle}>{children}</Animated.View>
      </View>
    </ThemePreferenceContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

export function useThemePreference(): ThemeContextValue {
  const ctx = React.useContext(ThemePreferenceContext);
  if (!ctx) {
    throw new Error('useThemePreference must be used inside ThemePreferenceProvider.');
  }
  return ctx;
}
