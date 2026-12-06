import * as React from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import { computeRingMetrics } from '@/lib/ringMath';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export type ChartColorKey = 'chart1' | 'chart2' | 'chart3' | 'chart4' | 'chart5';

interface StatRingProps {
  title: string;
  done: number;
  total: number;
  colorKey?: ChartColorKey;
  size?: number;
  strokeWidth?: number;
}

/** Circular SVG progress ring backed by theme chart-* tokens; animates progress on the UI thread. */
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
  const animatedOffset = useSharedValue(circumference);

  React.useEffect(() => {
    animatedOffset.value = withTiming(strokeDashoffset, {
      duration: 450,
      easing: Easing.out(Easing.cubic),
    });
  }, [strokeDashoffset, animatedOffset]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: animatedOffset.value,
  }));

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
            <AnimatedCircle
              cx={center}
              cy={center}
              r={radius}
              stroke={tokens[colorKey]}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              animatedProps={animatedProps}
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
