import { Plus, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface FloatingAddButtonProps {
  onPress: () => void;
  icon?: LucideIcon;
  accessibilityLabel?: string;
  className?: string;
  children?: React.ReactNode;
}

/** Monochrome floating action button (h-12 w-12) using primary tokens and tactile spring feedback. */
export function FloatingAddButton({
  onPress,
  icon = Plus,
  accessibilityLabel = 'Quick add',
  className,
  children,
}: FloatingAddButtonProps) {
  const [pressed, setPressed] = React.useState(false);
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withSpring(pressed ? 0.94 : 1, { damping: 16, stiffness: 320 });
  }, [pressed, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={animatedStyle}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={cn(
        'absolute bottom-4 right-4 h-12 w-12 items-center justify-center rounded-full bg-primary shadow-md shadow-black/20 active:bg-primary/90',
        className
      )}>
      {children ?? <Icon as={icon} size={22} className="text-primary-foreground" />}
    </AnimatedPressable>
  );
}
