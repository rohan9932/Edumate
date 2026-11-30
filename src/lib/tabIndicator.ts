export interface OpacityInterpolation {
  inputRange: number[];
  outputRange: number[];
}

/**
 * Builds a monotonically increasing interpolation curve for native-driver tab cross-fading.
 * Transitions around 35%-65% of a swipe so target tabs highlight optimistically before settle.
 */
export function buildTabOpacityInterpolation(
  routesLength: number,
  tabIndex: number,
  active: boolean
): OpacityInterpolation {
  if (routesLength <= 1) {
    return {
      inputRange: [0, 1],
      outputRange: active ? [1, 1] : [0, 0],
    };
  }

  const points = new Map<number, number>();
  for (let i = 0; i < routesLength; i += 1) {
    points.set(i, i === tabIndex ? 1 : 0);
  }

  if (tabIndex > 0) {
    const prev = tabIndex - 1;
    points.set(Number((prev + 0.35).toFixed(2)), 0);
    points.set(Number((prev + 0.65).toFixed(2)), 1);
  }

  if (tabIndex < routesLength - 1) {
    points.set(Number((tabIndex + 0.35).toFixed(2)), 1);
    points.set(Number((tabIndex + 0.65).toFixed(2)), 0);
  }

  const sorted = [...points.entries()].sort((a, b) => a[0] - b[0]);
  return {
    inputRange: sorted.map(([pos]) => pos),
    outputRange: sorted.map(([, val]) => (active ? val : 1 - val)),
  };
}
