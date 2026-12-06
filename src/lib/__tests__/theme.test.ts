import { concentricRadius, getThemeTokens, PRIORITY_COLORS, resolveThemeMode, THEME_TOKENS } from '../theme';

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
});
