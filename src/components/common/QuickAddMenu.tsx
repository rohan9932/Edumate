import { router } from 'expo-router';
import { BookOpen, Calendar, ClipboardList, Plus, type LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { BackHandler, Pressable, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { FloatingAddButton } from '@/components/common/FloatingAddButton';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

const QUICK_ADD_ITEMS = [
  { label: 'New Assignment', icon: ClipboardList, route: '/quick-add/assignment' },
  { label: 'New Topic', icon: BookOpen, route: '/quick-add/topic' },
  { label: 'New Exam', icon: Calendar, route: '/quick-add/exam' },
] as const;

interface QuickAddItemProps {
  item: { label: string; icon: LucideIcon; route: string };
  index: number;
  total: number;
  progress: SharedValue<number>;
  onSelect: (route: (typeof QUICK_ADD_ITEMS)[number]['route']) => void;
}

function AnimatedQuickAddItem({ item, index, total, progress, onSelect }: QuickAddItemProps) {
  const distanceFromFab = (total - index) * 44;

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35, 1], [0, 0.6, 1]),
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [distanceFromFab, 0]) },
      { scale: interpolate(progress.value, [0, 1], [0.6, 1]) },
    ],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={() => onSelect(item.route as (typeof QUICK_ADD_ITEMS)[number]['route'])}
        accessibilityRole="button"
        accessibilityLabel={item.label}
        className="flex-row items-center gap-2.5 rounded-full border border-border bg-card px-4 py-2.5 shadow-md shadow-black/20 active:bg-accent">
        <Icon as={item.icon} size={16} className="text-foreground" />
        <Text className="font-medium text-sm text-foreground">{item.label}</Text>
      </Pressable>
    </Animated.View>
  );
}

/** Shared Quick-Add FAB and animated floating menu (PD-11: used on Courses screen). */
export function QuickAddMenu() {
  const [open, setOpen] = React.useState(false);
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = open
      ? withSpring(1, { damping: 18, stiffness: 240, mass: 0.8 })
      : withTiming(0, { duration: 160, easing: Easing.in(Easing.cubic) });
  }, [open, progress]);

  React.useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [open]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const fabIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${interpolate(progress.value, [0, 1], [0, 45])}deg` }],
  }));

  const handleSelect = React.useCallback((route: (typeof QUICK_ADD_ITEMS)[number]['route']) => {
    setOpen(false);
    router.push(route);
  }, []);

  return (
    <>
      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={backdropStyle}
        className="absolute inset-0 bg-black/40">
        <Pressable
          onPress={() => setOpen(false)}
          accessibilityLabel="Close quick add menu"
          className="flex-1"
        />
      </Animated.View>

      <View
        pointerEvents={open ? 'box-none' : 'none'}
        className="absolute bottom-20 right-4 items-end gap-2.5">
        {QUICK_ADD_ITEMS.map((item, index) => (
          <AnimatedQuickAddItem
            key={item.route}
            item={item}
            index={index}
            total={QUICK_ADD_ITEMS.length}
            progress={progress}
            onSelect={handleSelect}
          />
        ))}
      </View>

      <FloatingAddButton
        onPress={() => setOpen((prev) => !prev)}
        accessibilityLabel={open ? 'Close quick add' : 'Quick add'}>
        <Animated.View style={fabIconStyle}>
          <Icon as={Plus} size={22} className="text-primary-foreground" />
        </Animated.View>
      </FloatingAddButton>
    </>
  );
}
