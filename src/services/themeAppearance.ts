import { NativeModules, Platform } from 'react-native';

import type { ResolvedTheme, ThemePreference } from '@/lib/theme';

interface ThemeAppearanceNativeModule {
  setThemeAppearance?: (preference: ThemePreference, resolvedTheme: ResolvedTheme) => void;
}

const nativeModule = NativeModules.ThemeAppearance as ThemeAppearanceNativeModule | undefined;

/** Persists theme preference for cold-start splash night mode and toggles Light/Dark Android launcher icon. */
export function syncNativeThemeAppearance(
  preference: ThemePreference,
  resolvedTheme: ResolvedTheme
): void {
  if (Platform.OS !== 'android') return;
  try {
    nativeModule?.setThemeAppearance?.(preference, resolvedTheme);
  } catch {
    // Ignore on environments without the native module (e.g., Expo Go / Jest)
  }
}
