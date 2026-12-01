import * as React from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type AnimatedStyle } from 'react-native-reanimated';

function SkeletonBlock({ className, shimmer }: { className: string; shimmer: AnimatedStyle<ViewStyle> }) {
  return (
    <View className={`overflow-hidden rounded-lg bg-muted ${className}`}>
      <Animated.View pointerEvents="none" className="absolute bottom-0 top-0 w-16 bg-background/40" style={shimmer} />
    </View>
  );
}

/** Page-shaped loading placeholders with a moving highlight clipped to each block. */
export function PageSkeleton({ variant }: { variant: 'routine' | 'course' }) {
  const position = useSharedValue(-80);
  React.useEffect(() => {
    position.value = withRepeat(withTiming(500, { duration: 1800, easing: Easing.linear }), -1, false);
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
          {[0, 1, 2].map((item) => <View key={item} className="gap-3"><SkeletonBlock className="h-4 w-1/3" shimmer={shimmer} /><SkeletonBlock className="h-14 w-full" shimmer={shimmer} /></View>)}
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
