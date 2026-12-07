import { NativeModules, Platform } from 'react-native';

import type { ResolvedTheme, ThemePreference } from '@/lib/theme';

interface ThemeAppearanceNativeModule {
  setThemeAppearance?: (preference: ThemePreference, resolvedTheme: ResolvedTheme) => void;
}

const nativeModule = NativeModules.ThemeAppearance as ThemeAppearanceNativeModule | undefined;

/** Persists theme preference for cold-start Android splash screen night mode. */
export function syncNativeThemeAppearance(
  preference: ThemePreference,
  resolvedTheme: ResolvedTheme
): void {
  if (Platform.OS !== 'android') return;
  setTimeout(() => {
    try {
      nativeModule?.setThemeAppearance?.(preference, resolvedTheme);
    } catch {
      // Ignore on environments without the native module (e.g., Expo Go / Jest)
    }
  }, 0);
}
