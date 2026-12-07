import * as React from 'react';
import { View, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

export function SkeletonBlock({
  className,
  shimmer,
}: {
  className: string;
  shimmer: AnimatedStyle<ViewStyle>;
}) {
  return (
    <View className={`overflow-hidden rounded-lg bg-foreground/10 ${className}`}>
      <Animated.View
        pointerEvents="none"
        className="absolute -bottom-2 -top-2 w-32 items-center justify-center bg-background/25"
        style={[shimmer, { transformOrigin: 'center' }]}>
        <View className="h-full w-16 items-center justify-center bg-background/40">
          <View className="h-full w-6 bg-background/55" />
        </View>
      </Animated.View>
    </View>
  );
}

type ShimmerProps = { shimmer: AnimatedStyle<ViewStyle> };

export function HabitsSkeleton({ shimmer }: ShimmerProps) {
  return (
    <View className="flex-1 gap-4">
      <SkeletonBlock className="h-5 w-20" shimmer={shimmer} />
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <View className="flex-row items-center justify-between">
          <SkeletonBlock className="h-4 w-32" shimmer={shimmer} />
          <SkeletonBlock className="h-4 w-12" shimmer={shimmer} />
        </View>
        <SkeletonBlock className="h-24 w-full rounded-lg" shimmer={shimmer} />
      </View>
      {[0, 1].map((card) => (
        <View key={card} className="gap-3 rounded-xl border border-border bg-card p-4">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-2">
              <SkeletonBlock className="h-5 w-32" shimmer={shimmer} />
              <SkeletonBlock className="h-5 w-20 rounded-full" shimmer={shimmer} />
            </View>
            <SkeletonBlock className="h-8 w-8 rounded-full" shimmer={shimmer} />
          </View>
          <View className="flex-row flex-wrap gap-1.5">
            {Array.from({ length: 14 }, (_, idx) => (
              <SkeletonBlock key={idx} className="h-6 w-6 rounded-md" shimmer={shimmer} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

export function TasksSkeleton({ shimmer }: ShimmerProps) {
  return (
    <View className="flex-1 gap-6">
      {[0, 1].map((section) => (
        <View key={section} className="gap-1">
          <SkeletonBlock className="mb-2 h-4 w-24" shimmer={shimmer} />
          {[0, 1, 2].map((row) => (
            <View key={row} className="flex-row items-center gap-3 border-b border-border py-3">
              <SkeletonBlock className="h-5 w-5 rounded-[4px]" shimmer={shimmer} />
              <View className="flex-1 gap-1.5">
                <SkeletonBlock className="h-4 w-3/4" shimmer={shimmer} />
                {section === 0 && row === 0 ? (
                  <SkeletonBlock className="h-3 w-20" shimmer={shimmer} />
                ) : null}
              </View>
              <SkeletonBlock className="h-6 w-10 rounded-full" shimmer={shimmer} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

export function CoursesSkeleton({ shimmer }: ShimmerProps) {
  return (
    <View className="flex-1 gap-5">
      <View className="flex-row items-center justify-between">
        <View className="gap-1.5">
          <SkeletonBlock className="h-5 w-32" shimmer={shimmer} />
          <SkeletonBlock className="h-3 w-20" shimmer={shimmer} />
        </View>
        <SkeletonBlock className="h-8 w-28 rounded-xl" shimmer={shimmer} />
      </View>
      <View className="gap-2.5">
        <SkeletonBlock className="h-3.5 w-16" shimmer={shimmer} />
        {[0, 1].map((card) => (
          <View key={card} className="flex-row items-start justify-between rounded-xl border border-border bg-card px-3.5 py-3">
            <View className="flex-1 gap-1.5">
              <SkeletonBlock className="h-3 w-16" shimmer={shimmer} />
              <SkeletonBlock className="h-4 w-3/4" shimmer={shimmer} />
              <SkeletonBlock className="h-3 w-1/2" shimmer={shimmer} />
            </View>
            <SkeletonBlock className="h-8 w-8 rounded-full" shimmer={shimmer} />
          </View>
        ))}
      </View>
      <View className="gap-2.5">
        <SkeletonBlock className="h-3.5 w-12" shimmer={shimmer} />
        <View className="flex-row items-start justify-between rounded-xl border border-border bg-card px-3.5 py-3">
          <View className="flex-1 gap-1.5">
            <SkeletonBlock className="h-3 w-16" shimmer={shimmer} />
            <SkeletonBlock className="h-4 w-2/3" shimmer={shimmer} />
            <SkeletonBlock className="h-3 w-1/2" shimmer={shimmer} />
          </View>
          <SkeletonBlock className="h-8 w-8 rounded-full" shimmer={shimmer} />
        </View>
      </View>
    </View>
  );
}

export function HabitDetailSkeleton({ shimmer }: ShimmerProps) {
  return (
    <View className="flex-1 gap-5">
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <View className="flex-row items-center justify-between">
          <SkeletonBlock className="h-6 w-1/2" shimmer={shimmer} />
          <SkeletonBlock className="h-6 w-20 rounded-full" shimmer={shimmer} />
        </View>
        <SkeletonBlock className="h-3.5 w-2/3" shimmer={shimmer} />
      </View>
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <SkeletonBlock className="h-4 w-36" shimmer={shimmer} />
        <SkeletonBlock className="h-28 w-full" shimmer={shimmer} />
      </View>
      <View className="gap-3 rounded-xl border border-border bg-card p-4">
        <SkeletonBlock className="h-4 w-28" shimmer={shimmer} />
        <View className="flex-row flex-wrap gap-1.5">
          {Array.from({ length: 14 }, (_, idx) => (
            <SkeletonBlock key={idx} className="h-6 w-6 rounded-md" shimmer={shimmer} />
          ))}
        </View>
      </View>
    </View>
  );
}

export function SettingsSkeleton({ shimmer }: ShimmerProps) {
  return (
    <View className="flex-1 gap-7 px-6">
      <View className="gap-3">
        <SkeletonBlock className="h-3.5 w-24" shimmer={shimmer} />
        <SkeletonBlock className="h-4 w-14" shimmer={shimmer} />
        <View className="flex-row gap-2">
          <SkeletonBlock className="h-10 flex-1 rounded-xl" shimmer={shimmer} />
          <SkeletonBlock className="h-10 flex-1 rounded-xl" shimmer={shimmer} />
          <SkeletonBlock className="h-10 flex-1 rounded-xl" shimmer={shimmer} />
        </View>
      </View>
      <View className="gap-2">
        <SkeletonBlock className="h-3.5 w-20" shimmer={shimmer} />
        <View className="flex-row items-center justify-between py-2">
          <SkeletonBlock className="h-4 w-36" shimmer={shimmer} />
          <SkeletonBlock className="h-5 w-9 rounded-full" shimmer={shimmer} />
        </View>
      </View>
      <View className="gap-3">
        <SkeletonBlock className="h-3.5 w-32" shimmer={shimmer} />
        <View className="flex-row flex-wrap gap-2">
          {[0, 1, 2, 3].map((item) => (
            <SkeletonBlock key={item} className="h-12 min-w-[47%] flex-1 rounded-lg" shimmer={shimmer} />
          ))}
        </View>
      </View>
      <View className="gap-3">
        <SkeletonBlock className="h-3.5 w-28" shimmer={shimmer} />
        {[0, 1, 2].map((item) => (
          <View key={item} className="flex-row items-center justify-between py-1.5">
            <SkeletonBlock className="h-4 w-40" shimmer={shimmer} />
            <SkeletonBlock className="h-5 w-9 rounded-full" shimmer={shimmer} />
          </View>
        ))}
      </View>
    </View>
  );
}
