import * as React from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

function SkeletonBlock({ className }: { className: string }) {
  return <View className={`rounded-lg bg-muted ${className}`} />;
}

/** Page-shaped loading placeholders with a moving highlight on the UI thread. */
export function PageSkeleton({ variant }: { variant: 'routine' | 'course' }) {
  const position = useSharedValue(-160);
  React.useEffect(() => {
    position.value = withRepeat(withTiming(420, { duration: 1400, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(position);
  }, [position]);
  const shimmer = useAnimatedStyle(() => ({ transform: [{ translateX: position.value }] }));

  return (
    <View className="relative flex-1 overflow-hidden pt-4" accessibilityLabel="Loading" accessibilityRole="progressbar">
      {variant === 'course' ? (
        <View className="gap-7">
          <View className="gap-3 rounded-xl border border-border p-4"><SkeletonBlock className="h-5 w-3/4" /><SkeletonBlock className="h-3 w-1/2" /><SkeletonBlock className="h-3 w-full" /></View>
          {[0, 1, 2].map((item) => <View key={item} className="gap-3"><SkeletonBlock className="h-4 w-1/3" /><SkeletonBlock className="h-14 w-full" /></View>)}
        </View>
      ) : (
        <View className="gap-4"><SkeletonBlock className="h-10 w-full" /><SkeletonBlock className="h-20 w-full" /><SkeletonBlock className="h-20 w-full" /><SkeletonBlock className="h-20 w-full" /><SkeletonBlock className="h-9 w-28 self-end" /></View>
      )}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, width: 70, opacity: 0.18 }, shimmer]} className="bg-foreground" />
    </View>
  );
}
