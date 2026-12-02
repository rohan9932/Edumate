import * as React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import { parseLocalDate } from '@/lib/dates';
import type { HabitCompletionTrend } from '@/lib/habits';

const CHART_HEIGHT = 96;
const PAD_X = 6;
const PAD_TOP = 8;
const PAD_BOTTOM = 8;

function formatShortDate(dateStr: string): string {
  return parseLocalDate(dateStr).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

function buildSmoothPaths(
  points: { x: number; y: number }[],
  baselineY: number
): { linePath: string; areaPath: string } {
  if (points.length === 0) return { linePath: '', areaPath: '' };
  const first = points[0];
  if (!first) return { linePath: '', areaPath: '' };
  if (points.length === 1) {
    const line = `M ${first.x} ${first.y}`;
    return { linePath: line, areaPath: `${line} L ${first.x} ${baselineY} Z` };
  }

  let linePath = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    if (!p0 || !p1) continue;
    const midX = (p0.x + p1.x) / 2;
    linePath += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const last = points[points.length - 1] ?? first;
  const areaPath = `${linePath} L ${last.x.toFixed(1)} ${baselineY.toFixed(1)} L ${first.x.toFixed(1)} ${baselineY.toFixed(1)} Z`;
  return { linePath, areaPath };
}

/** Monochrome habit completion trend line graph with gradient fill under the curve. */
export const HabitStreakGraph = React.memo(function HabitStreakGraph({
  trend,
  title = 'Completion Streak',
  subtitle = 'Last 14 days',
}: {
  trend: HabitCompletionTrend;
  title?: string;
  subtitle?: string;
}) {
  const { tokens, resolvedTheme } = useThemePreference();
  const [width, setWidth] = React.useState(0);

  const innerHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const baselineY = PAD_TOP + innerHeight;

  const coords = React.useMemo(() => {
    if (width <= PAD_X * 2 || trend.points.length === 0) return [];
    const usableW = width - PAD_X * 2;
    const step = trend.points.length > 1 ? usableW / (trend.points.length - 1) : 0;
    return trend.points.map((pt, index) => ({
      x: PAD_X + index * step,
      y: PAD_TOP + innerHeight * (1 - pt.rate),
    }));
  }, [width, trend.points, innerHeight]);

  const { linePath, areaPath } = React.useMemo(
    () => buildSmoothPaths(coords, baselineY),
    [coords, baselineY]
  );

  const lastPoint = coords[coords.length - 1];
  const firstDate = trend.points[0]?.date;
  const midDate = trend.points[Math.floor(trend.points.length / 2)]?.date;
  const avgPct = Math.round(trend.averageRate * 100);
  const topStopOpacity = resolvedTheme === 'dark' ? 0.32 : 0.2;

  return (
    <View className="mb-3 gap-2 border-b border-border pb-3 pt-1">
      <View className="flex-row items-center justify-between">
        <View>
          <Text className="font-geist-semibold text-sm text-foreground">{title}</Text>
          <Text variant="muted" className="text-[11px]">
            {subtitle}
          </Text>
        </View>
        <View className="items-end">
          <Text className="font-geist-semibold text-sm text-foreground">{avgPct}% avg</Text>
          <Text variant="muted" className="text-[11px]">
            Today {trend.todayDone}/{trend.todayDue}
          </Text>
        </View>
      </View>

      <View
        onLayout={(e) => {
          const nextW = Math.round(e.nativeEvent.layout.width);
          if (nextW > 0 && nextW !== width) setWidth(nextW);
        }}
        style={{ height: CHART_HEIGHT }}
      >
        {width > 0 ? (
          <Svg width={width} height={CHART_HEIGHT}>
            <Defs>
              <LinearGradient id="habitStreakArea" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={tokens.foreground} stopOpacity={topStopOpacity} />
                <Stop offset="100%" stopColor={tokens.foreground} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            {[0, 0.5, 1].map((ratio) => {
              const y = PAD_TOP + innerHeight * ratio;
              return (
                <Line
                  key={ratio}
                  x1={PAD_X}
                  y1={y}
                  x2={width - PAD_X}
                  y2={y}
                  stroke={tokens.border}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              );
            })}

            {areaPath ? <Path d={areaPath} fill="url(#habitStreakArea)" /> : null}
            {linePath ? (
              <Path
                d={linePath}
                fill="none"
                stroke={tokens.foreground}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            {lastPoint ? (
              <Circle
                cx={lastPoint.x}
                cy={lastPoint.y}
                r={3.5}
                fill={tokens.foreground}
              />
            ) : null}
          </Svg>
        ) : null}
      </View>

      <View className="flex-row items-center justify-between px-1">
        <Text variant="muted" className="text-[10px]">
          {firstDate ? formatShortDate(firstDate) : ''}
        </Text>
        <Text variant="muted" className="text-[10px]">
          {midDate ? formatShortDate(midDate) : ''}
        </Text>
        <Text variant="muted" className="text-[10px]">
          Today
        </Text>
      </View>
    </View>
  );
});
