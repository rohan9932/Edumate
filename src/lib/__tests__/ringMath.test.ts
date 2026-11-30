import { computeRingMetrics } from '../ringMath';

describe('computeRingMetrics', () => {
  it('handles 0/0 cleanly with empty track and no NaN', () => {
    const metrics = computeRingMetrics(0, 0, 96, 8);
    expect(metrics.label).toBe('0/0');
    expect(metrics.ratio).toBe(0);
    expect(Number.isNaN(metrics.strokeDashoffset)).toBe(false);
    expect(metrics.strokeDashoffset).toBeCloseTo(metrics.circumference, 5);
  });

  it('computes partial and clamped progress accurately', () => {
    const half = computeRingMetrics(2, 4, 100, 10);
    expect(half.label).toBe('2/4');
    expect(half.ratio).toBe(0.5);
    expect(half.strokeDashoffset).toBeCloseTo(half.circumference / 2, 5);

    const clamped = computeRingMetrics(10, 4, 100, 10);
    expect(clamped.ratio).toBe(1);
    expect(clamped.strokeDashoffset).toBeCloseTo(0, 5);
  });

  it('sanitizes negative or non-finite values', () => {
    const neg = computeRingMetrics(-3, -2, 80, 8);
    expect(neg.label).toBe('0/0');
    expect(neg.ratio).toBe(0);

    const nan = computeRingMetrics(Number.NaN, Number.POSITIVE_INFINITY, 80, 8);
    expect(nan.label).toBe('0/0');
    expect(nan.ratio).toBe(0);
  });
});
