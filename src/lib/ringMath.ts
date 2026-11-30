export interface RingMetrics {
  safeDone: number;
  safeTotal: number;
  ratio: number;
  radius: number;
  circumference: number;
  strokeDashoffset: number;
  label: string;
}

/** Computes SVG circle progress geometry, handling 0/0 safely without NaN. */
export function computeRingMetrics(
  done: number,
  total: number,
  size: number,
  strokeWidth: number
): RingMetrics {
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
  const safeDone = Number.isFinite(done) && done > 0 ? Math.floor(done) : 0;
  const ratio = safeTotal === 0 ? 0 : Math.min(1, Math.max(0, safeDone / safeTotal));
  const radius = Math.max(1, (size - strokeWidth) / 2);
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - ratio);

  return {
    safeDone,
    safeTotal,
    ratio,
    radius,
    circumference,
    strokeDashoffset,
    label: `${safeDone}/${safeTotal}`,
  };
}
