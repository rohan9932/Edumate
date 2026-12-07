import {
  concentricRadius,
  getThemeTokens,
  PRIORITY_COLORS,
  resolveThemeMode,
  THEME_CSS_VARS,
  THEME_TOKENS,
} from '../theme';

describe('theme helpers', () => {
  it('resolves explicit and system theme preferences', () => {
    expect(resolveThemeMode('light', 'dark')).toBe('light');
    expect(resolveThemeMode('dark', 'light')).toBe('dark');
    expect(resolveThemeMode('system', 'dark')).toBe('dark');
    expect(resolveThemeMode('system', 'light')).toBe('light');
    expect(resolveThemeMode('system', null)).toBe('light');
  });

  it('provides matching light and dark tokens and all PD-15 priorities', () => {
    expect(getThemeTokens('light')).toEqual(THEME_TOKENS.light);
    expect(getThemeTokens('dark')).toEqual(THEME_TOKENS.dark);
    expect(Object.keys(PRIORITY_COLORS)).toEqual(['P1', 'P2', 'P3', 'P4']);
  });

  it('computes concentric inner border radius clamped at zero', () => {
    expect(concentricRadius(24, 16)).toBe(8);
    expect(concentricRadius(16, 8)).toBe(8);
    expect(concentricRadius(12, 16)).toBe(0);
  });

  it('defines matching scoped CSS variable channels for light and dark', () => {
    const lightKeys = Object.keys(THEME_CSS_VARS.light).sort();
    const darkKeys = Object.keys(THEME_CSS_VARS.dark).sort();
    expect(lightKeys).toEqual(darkKeys);
    expect(lightKeys).toContain('--background');
    expect(lightKeys).toContain('--foreground');
    expect(THEME_CSS_VARS.light['--background']).not.toEqual(THEME_CSS_VARS.dark['--background']);
  });
});
