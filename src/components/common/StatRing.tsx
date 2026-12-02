import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import { computeRingMetrics } from '@/lib/ringMath';

export type ChartColorKey = 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'chart5';

interface StatRingProps {
  title: string;
  done: number;
  total: number;
  colorKey?: ChartColorKey;
  size?: number;
  strokeWidth?: number;
}

/** Circular SVG progress ring backed by theme chart-* tokens; renders 0/0 cleanly. */
export function StatRing({
  title,
  done,
  total,
  colorKey = 'chart1',
  size = 96,
  strokeWidth = 9,
}: StatRingProps) {
  const { tokens } = useThemePreference();
  const { radius, circumference, strokeDashoffset, label, ratio } = computeRingMetrics(
    done,
    total,
    size,
    strokeWidth
  );
  const center = size / 2;

  return (
    <View
      className="items-center gap-2"
      accessible
      accessibilityLabel={`${title}: ${label}`}>
      <View style={{ width: size, height: size }} className="items-center justify-center">
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={tokens.muted}
            strokeWidth={strokeWidth}
            fill="none"
          />
          {ratio > 0 ? (
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={tokens[colorKey]}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
              transform={`rotate(-90 ${center} ${center})`}
            />
          ) : null}
        </Svg>
        <View className="absolute inset-0 items-center justify-center">
          <Text className={size < 84 ? 'font-semibold text-sm text-foreground' : 'font-semibold text-base text-foreground'}>
            {label}
          </Text>
        </View>
      </View>
      <Text variant="muted" className="text-xs font-medium">
        {title}
      </Text>
    </View>
  );
}
