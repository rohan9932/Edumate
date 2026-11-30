import { buildTabOpacityInterpolation } from '../tabIndicator';

describe('buildTabOpacityInterpolation', () => {
  it('builds strictly increasing inputRange with 1 at tabIndex and 0 at other tabs', () => {
    for (let tabIndex = 0; tabIndex < 5; tabIndex += 1) {
      const active = buildTabOpacityInterpolation(5, tabIndex, true);
      const inactive = buildTabOpacityInterpolation(5, tabIndex, false);

      expect(active.inputRange).toEqual(inactive.inputRange);
      expect(active.inputRange.length).toBe(active.outputRange.length);

      for (let i = 1; i < active.inputRange.length; i += 1) {
        const curr = active.inputRange[i] ?? 0;
        const prev = active.inputRange[i - 1] ?? 0;
        expect(curr).toBeGreaterThan(prev);
      }

      for (let i = 0; i < 5; i += 1) {
        const idx = active.inputRange.indexOf(i);
        expect(idx).toBeGreaterThanOrEqual(0);
        expect(active.outputRange[idx]).toBe(i === tabIndex ? 1 : 0);
        expect(inactive.outputRange[idx]).toBe(i === tabIndex ? 0 : 1);
      }
    }
  });
});
