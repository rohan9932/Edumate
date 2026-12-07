import { Platform } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type TaskPriority = 'P1' | 'P2' | 'P3' | 'P4';

export interface ThemeTokens {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  border: string;
  input: string;
  ring: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
}

/** Mirrored from docs/DESIGN_SYSTEM.md CSS tokens for non-NativeWind consumers (SVG, Navigation). */
export const THEME_TOKENS: Record<ResolvedTheme, ThemeTokens> = {
  light: {
    background: 'hsl(0, 0%, 98%)',
    foreground: 'hsl(240, 10%, 3.9%)',
    card: 'hsl(0, 0%, 100%)',
    cardForeground: 'hsl(240, 10%, 3.9%)',
    popover: 'hsl(0, 0%, 100%)',
    popoverForeground: 'hsl(240, 10%, 3.9%)',
    primary: 'hsl(240, 5.9%, 10%)',
    primaryForeground: 'hsl(0, 0%, 98%)',
    secondary: 'hsl(240, 4.8%, 95.9%)',
    secondaryForeground: 'hsl(240, 5.9%, 10%)',
    muted: 'hsl(240, 4.8%, 95.9%)',
    mutedForeground: 'hsl(240, 3.8%, 46.1%)',
    accent: 'hsl(240, 4.8%, 95.9%)',
    accentForeground: 'hsl(240, 5.9%, 10%)',
    destructive: 'hsl(0, 84.2%, 60.2%)',
    border: 'hsl(240, 5.9%, 90%)',
    input: 'hsl(240, 5.9%, 90%)',
    ring: 'hsl(240, 5%, 64.9%)',
    chart1: 'hsl(12, 76%, 61%)',
    chart2: 'hsl(173, 58%, 39%)',
    chart3: 'hsl(197, 37%, 24%)',
    chart4: 'hsl(43, 74%, 66%)',
    chart5: 'hsl(27, 87%, 67%)',
  },
  dark: {
    background: 'hsl(240, 10%, 3.9%)',
    foreground: 'hsl(0, 0%, 98%)',
    card: 'hsl(240, 5.9%, 10%)',
    cardForeground: 'hsl(0, 0%, 98%)',
    popover: 'hsl(240, 3.7%, 15.9%)',
    popoverForeground: 'hsl(0, 0%, 98%)',
    primary: 'hsl(0, 0%, 98%)',
    primaryForeground: 'hsl(240, 5.9%, 10%)',
    secondary: 'hsl(240, 5.9%, 10%)',
    secondaryForeground: 'hsl(0, 0%, 98%)',
    muted: 'hsl(240, 3.7%, 15.9%)',
    mutedForeground: 'hsl(240, 5%, 64.9%)',
    accent: 'hsl(240, 3.7%, 15.9%)',
    accentForeground: 'hsl(0, 0%, 98%)',
    destructive: 'hsl(0, 70.9%, 59.4%)',
    border: 'hsl(240, 5.3%, 26.1%)',
    input: 'hsl(240, 5.3%, 26.1%)',
    ring: 'hsl(240, 5%, 64.9%)',
    chart1: 'hsl(220, 70%, 50%)',
    chart2: 'hsl(160, 60%, 45%)',
    chart3: 'hsl(30, 80%, 55%)',
    chart4: 'hsl(280, 65%, 60%)',
    chart5: 'hsl(340, 75%, 55%)',
  },
};

/** PD-15 priority visual tokens (always paired with text label P1..P4). */
export const PRIORITY_COLORS: Record<
  TaskPriority,
  { textClass: string; badgeClass: string; dotColor: Record<ResolvedTheme, string> }
> = {
  P1: {
    textClass: 'text-red-600 dark:text-red-400',
    badgeClass: 'border-red-500/40 bg-red-500/10',
    dotColor: { light: 'hsl(0, 72%, 51%)', dark: 'hsl(0, 84%, 67%)' },
  },
  P2: {
    textClass: 'text-amber-600 dark:text-amber-400',
    badgeClass: 'border-amber-500/40 bg-amber-500/10',
    dotColor: { light: 'hsl(38, 92%, 44%)', dark: 'hsl(43, 96%, 60%)' },
  },
  P3: {
    textClass: 'text-blue-600 dark:text-blue-400',
    badgeClass: 'border-blue-500/40 bg-blue-500/10',
    dotColor: { light: 'hsl(217, 91%, 53%)', dark: 'hsl(213, 94%, 68%)' },
  },
  P4: {
    textClass: 'text-muted-foreground',
    badgeClass: 'border-border bg-muted',
    dotColor: { light: 'hsl(240, 3.8%, 46.1%)', dark: 'hsl(240, 5%, 64.9%)' },
  },
};

export function resolveThemeMode(
  preference: ThemePreference,
  systemScheme: 'light' | 'dark' | null | undefined
): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemScheme === 'dark' ? 'dark' : 'light';
}

/** Concentric border radius rule: inner = max(0, outer - padding). */
export function concentricRadius(outerRadius: number, padding: number): number {
  return Math.max(0, outerRadius - padding);
}

export function getThemeTokens(theme: ResolvedTheme): ThemeTokens {
  return THEME_TOKENS[theme];
}

/** Space-separated HSL channels matching src/global.css for scoped NativeWind vars(). */
export const THEME_CSS_VARS: Record<ResolvedTheme, Record<string, string>> = {
  light: {
    '--background': '0 0% 98%',
    '--foreground': '240 10% 3.9%',
    '--card': '0 0% 100%',
    '--card-foreground': '240 10% 3.9%',
    '--popover': '0 0% 100%',
    '--popover-foreground': '240 10% 3.9%',
    '--primary': '240 5.9% 10%',
    '--primary-foreground': '0 0% 98%',
    '--secondary': '240 4.8% 95.9%',
    '--secondary-foreground': '240 5.9% 10%',
    '--muted': '240 4.8% 95.9%',
    '--muted-foreground': '240 3.8% 46.1%',
    '--accent': '240 4.8% 95.9%',
    '--accent-foreground': '240 5.9% 10%',
    '--destructive': '0 84.2% 60.2%',
    '--border': '240 5.9% 90%',
    '--input': '240 5.9% 90%',
    '--ring': '240 5% 64.9%',
    '--chart-1': '12 76% 61%',
    '--chart-2': '173 58% 39%',
    '--chart-3': '197 37% 24%',
    '--chart-4': '43 74% 66%',
    '--chart-5': '27 87% 67%',
  },
  dark: {
    '--background': '240 10% 3.9%',
    '--foreground': '0 0% 98%',
    '--card': '240 5.9% 10%',
    '--card-foreground': '0 0% 98%',
    '--popover': '240 3.7% 15.9%',
    '--popover-foreground': '0 0% 98%',
    '--primary': '0 0% 98%',
    '--primary-foreground': '240 5.9% 10%',
    '--secondary': '240 5.9% 10%',
    '--secondary-foreground': '0 0% 98%',
    '--muted': '240 3.7% 15.9%',
    '--muted-foreground': '240 5% 64.9%',
    '--accent': '240 3.7% 15.9%',
    '--accent-foreground': '0 0% 98%',
    '--destructive': '0 70.9% 59.4%',
    '--border': '240 5.3% 26.1%',
    '--input': '240 5.3% 26.1%',
    '--ring': '240 5% 64.9%',
    '--chart-1': '220 70% 50%',
    '--chart-2': '160 60% 45%',
    '--chart-3': '30 80% 55%',
    '--chart-4': '280 65% 60%',
    '--chart-5': '340 75% 55%',
  },
};

/** High-contrast input placeholder colors so hints remain legible in dark mode. */
export const INPUT_PLACEHOLDER_COLORS: Record<ResolvedTheme, string> = {
  light: THEME_TOKENS.light.mutedForeground,
  dark: 'hsl(0, 0%, 82%)',
};

const SYSTEM_FONT_FAMILY = Platform.select({ ios: 'System', default: 'sans-serif' }) ?? 'sans-serif';

const SYSTEM_NAV_FONTS = {
  regular: { fontFamily: SYSTEM_FONT_FAMILY, fontWeight: '400' as const },
  medium: { fontFamily: SYSTEM_FONT_FAMILY, fontWeight: '500' as const },
  bold: { fontFamily: SYSTEM_FONT_FAMILY, fontWeight: '700' as const },
  heavy: { fontFamily: SYSTEM_FONT_FAMILY, fontWeight: '700' as const },
};

/** React Navigation theme objects backed by Edumate monochrome tokens. */
export const NAV_THEME = {
  light: {
    dark: false,
    colors: {
      background: THEME_TOKENS.light.background,
      border: THEME_TOKENS.light.border,
      card: THEME_TOKENS.light.card,
      notification: THEME_TOKENS.light.destructive,
      primary: THEME_TOKENS.light.primary,
      text: THEME_TOKENS.light.foreground,
    },
    fonts: SYSTEM_NAV_FONTS,
  },
  dark: {
    dark: true,
    colors: {
      background: THEME_TOKENS.dark.background,
      border: THEME_TOKENS.dark.border,
      card: THEME_TOKENS.dark.card,
      notification: THEME_TOKENS.dark.destructive,
      primary: THEME_TOKENS.dark.primary,
      text: THEME_TOKENS.dark.foreground,
    },
    fonts: SYSTEM_NAV_FONTS,
  },
};
