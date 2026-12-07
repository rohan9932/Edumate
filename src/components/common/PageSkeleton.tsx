import * as React from 'react';
import { View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import {
  CoursesSkeleton,
  HabitDetailSkeleton,
  HabitsSkeleton,
  SettingsSkeleton,
  SkeletonBlock,
  TasksSkeleton,
} from '@/components/common/PageSkeletonVariants';

export type PageSkeletonVariant =
  | 'routine'
  | 'course'
  | 'courses'
  | 'list'
  | 'dashboard'
  | 'habits'
  | 'habitDetail'
  | 'settings'
  | 'tasks';

/** Page-shaped loading placeholders with a slow feathered shimmer animation. */
export function PageSkeleton({ variant }: { variant: PageSkeletonVariant }) {
  const position = useSharedValue(-140);
  const pulse = useSharedValue(0.8);

  React.useEffect(() => {
    position.set(withRepeat(withTiming(460, { duration: 2400, easing: Easing.inOut(Easing.ease) }), -1, false));
    pulse.set(withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true));
    return () => {
      cancelAnimation(position);
      cancelAnimation(pulse);
    };
  }, [position, pulse]);

  const shimmer = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value }, { skewX: '-12deg' }],
  }));
  const containerPulse = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <Animated.View
      style={[{ flex: 1 }, containerPulse]}
      className="overflow-hidden pt-4"
      accessibilityLabel="Loading"
      accessibilityRole="progressbar">
      {variant === 'habits' ? (
        <HabitsSkeleton shimmer={shimmer} />
      ) : variant === 'tasks' ? (
        <TasksSkeleton shimmer={shimmer} />
      ) : variant === 'courses' ? (
        <CoursesSkeleton shimmer={shimmer} />
      ) : variant === 'habitDetail' ? (
        <HabitDetailSkeleton shimmer={shimmer} />
      ) : variant === 'settings' ? (
        <SettingsSkeleton shimmer={shimmer} />
      ) : variant === 'course' ? (
        <View className="gap-7">
          <View className="gap-3 rounded-xl border border-border p-4">
            <SkeletonBlock className="h-5 w-3/4" shimmer={shimmer} />
            <SkeletonBlock className="h-3 w-1/2" shimmer={shimmer} />
            <SkeletonBlock className="h-3 w-full" shimmer={shimmer} />
          </View>
          {[0, 1, 2].map((item) => (
            <View key={item} className="gap-3">
              <SkeletonBlock className="h-4 w-1/3" shimmer={shimmer} />
              <SkeletonBlock className="h-14 w-full" shimmer={shimmer} />
            </View>
          ))}
        </View>
      ) : variant === 'dashboard' ? (
        <View className="gap-6">
          <View className="flex-row justify-between gap-2">
            {[0, 1, 2, 3].map((item) => (
              <View key={item} className="flex-1 items-center gap-2 rounded-xl border border-border p-3">
                <SkeletonBlock className="h-12 w-12 rounded-full" shimmer={shimmer} />
                <SkeletonBlock className="h-3 w-12" shimmer={shimmer} />
              </View>
            ))}
          </View>
          {[0, 1, 2].map((item) => (
            <View key={item} className="gap-2.5">
              <SkeletonBlock className="h-4 w-1/3" shimmer={shimmer} />
              <SkeletonBlock className="h-16 w-full" shimmer={shimmer} />
            </View>
          ))}
        </View>
      ) : variant === 'list' ? (
        <View className="gap-3">
          <SkeletonBlock className="h-4 w-1/4" shimmer={shimmer} />
          {[0, 1, 2, 3].map((item) => (
            <SkeletonBlock key={item} className="h-16 w-full rounded-xl" shimmer={shimmer} />
          ))}
        </View>
      ) : (
        <View className="gap-4">
          <SkeletonBlock className="h-10 w-full" shimmer={shimmer} />
          <SkeletonBlock className="h-20 w-full" shimmer={shimmer} />
          <SkeletonBlock className="h-20 w-full" shimmer={shimmer} />
          <SkeletonBlock className="h-20 w-full" shimmer={shimmer} />
          <SkeletonBlock className="h-9 w-28 self-end" shimmer={shimmer} />
        </View>
      )}
    </Animated.View>
  );
}
