import { cn } from '@/lib/utils';
import * as SwitchPrimitives from '@rn-primitives/switch';
import * as React from 'react';
import { Platform } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedThumb = Animated.createAnimatedComponent(SwitchPrimitives.Thumb);

function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitives.Root>) {
  const translateX = useSharedValue(props.checked ? 14 : 0);

  React.useEffect(() => {
    translateX.value = withSpring(props.checked ? 14 : 0, {
      damping: 18,
      stiffness: 260,
      mass: 0.8,
    });
  }, [props.checked, translateX]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <SwitchPrimitives.Root
      className={cn(
        'flex h-[1.15rem] w-8 shrink-0 flex-row items-center rounded-full border border-transparent shadow-sm shadow-black/5',
        Platform.select({
          web: 'focus-visible:border-ring focus-visible:ring-ring/50 peer inline-flex outline-none transition-all focus-visible:ring-[3px] disabled:cursor-not-allowed',
        }),
        props.checked ? 'bg-primary' : 'bg-input dark:bg-input/80',
        props.disabled && 'opacity-50',
        className
      )}
      {...props}>
      <AnimatedThumb
        style={thumbStyle}
        className={cn(
          'bg-background size-4 rounded-full',
          Platform.select({
            web: 'pointer-events-none block ring-0 transition-transform',
          }),
          props.checked ? 'dark:bg-primary-foreground' : 'dark:bg-foreground'
        )}
      />
    </SwitchPrimitives.Root>
  );
}

export { Switch };
