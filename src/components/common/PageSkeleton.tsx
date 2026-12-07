import * as React from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type AnimatedStyle,
} from 'react-native-reanimated';

export type PageSkeletonVariant = 'routine' | 'course' | 'list' | 'dashboard';

function SkeletonBlock({ className, shimmer }: { className: string; shimmer: AnimatedStyle<ViewStyle> }) {
  return (
    <View className={`overflow-hidden rounded-lg bg-muted ${className}`}>
      <Animated.View pointerEvents="none" className="absolute bottom-0 top-0 w-16 bg-background/40" style={shimmer} />
    </View>
  );
}

/** Page-shaped loading placeholders with a moving highlight clipped to each block. */
export function PageSkeleton({ variant }: { variant: PageSkeletonVariant }) {
  const position = useSharedValue(-80);
  React.useEffect(() => {
    position.set(withRepeat(withTiming(500, { duration: 1800, easing: Easing.linear }), -1, false));
    return () => cancelAnimation(position);
  }, [position]);
  const shimmer = useAnimatedStyle(() => ({ transform: [{ translateX: position.value }] }));

  return (
    <View className="flex-1 overflow-hidden pt-4" accessibilityLabel="Loading" accessibilityRole="progressbar">
      {variant === 'course' ? (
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
    </View>
  );
}
