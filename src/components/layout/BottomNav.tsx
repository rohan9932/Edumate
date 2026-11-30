import type { MaterialTopTabBarProps } from 'expo-router/js-top-tabs';
import {
  BookOpen,
  CalendarCheck,
  CheckSquare,
  Home,
  Timer,
  type LucideIcon,
} from 'lucide-react-native';
import * as React from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';

const TAB_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: Home },
  tasks: { label: 'Tasks', icon: CheckSquare },
  pomodoro: { label: 'Pomodoro', icon: Timer },
  habits: { label: 'Habits', icon: CalendarCheck },
  courses: { label: 'Courses', icon: BookOpen },
};

interface BottomNavProps extends MaterialTopTabBarProps {
  onVisualIndexChange?: (index: number) => void;
}

function buildOpacityRange(routesLength: number, tabIndex: number, active: boolean) {
  const inputRange = Array.from({ length: routesLength }, (_, i) => i);
  const outputRange = inputRange.map((i) => (active ? (i === tabIndex ? 1 : 0) : i === tabIndex ? 0 : 1));
  return { inputRange, outputRange };
}

/** Custom 5-item bottom navigation bar driven directly by pager Animated position for zero-delay highlight. */
export function BottomNav({
  state,
  descriptors,
  emitter,
  jumpTo,
  position,
  onVisualIndexChange,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const lastReportedRef = React.useRef(state.index);

  React.useEffect(() => {
    lastReportedRef.current = state.index;
    onVisualIndexChange?.(state.index);
  }, [state.index, onVisualIndexChange]);

  React.useEffect(() => {
    if (!onVisualIndexChange) return;
    const maxIndex = Math.max(0, state.routes.length - 1);
    const id = position.addListener(({ value }) => {
      const clamped = Math.min(maxIndex, Math.max(0, Math.round(value)));
      if (clamped !== lastReportedRef.current) {
        lastReportedRef.current = clamped;
        onVisualIndexChange(clamped);
      }
    });
    return () => {
      position.removeListener(id);
    };
  }, [position, state.routes.length, onVisualIndexChange]);

  return (
    <View style={{ paddingBottom: insets.bottom }} className="border-t border-border bg-background">
      <View className="h-14 flex-row items-center justify-around px-1">
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: Home };
          const descriptor = descriptors[route.key];
          const label = descriptor?.options.title ?? config.label;

          const activeOpacity =
            state.routes.length > 1
              ? position.interpolate({
                  ...buildOpacityRange(state.routes.length, index, true),
                  extrapolate: 'clamp',
                })
              : 1;
          const inactiveOpacity =
            state.routes.length > 1
              ? position.interpolate({
                  ...buildOpacityRange(state.routes.length, index, false),
                  extrapolate: 'clamp',
                })
              : 0;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              lastReportedRef.current = index;
              onVisualIndexChange?.(index);
              jumpTo(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              onPress={onPress}
              onLongPress={onLongPress}
              className="flex-1 items-center justify-center py-1.5">
              <View className="w-full items-center justify-center">
                <Animated.View style={{ opacity: inactiveOpacity, alignItems: 'center' }}>
                  <Icon as={config.icon} size={20} strokeWidth={1.6} className="text-muted-foreground" />
                  <Text className="mt-0.5 font-geist-regular text-[11px] text-muted-foreground" numberOfLines={1}>
                    {label}
                  </Text>
                </Animated.View>
                <Animated.View
                  style={[
                    StyleSheet.absoluteFill,
                    { opacity: activeOpacity, alignItems: 'center', justifyContent: 'center' },
                  ]}>
                  <Icon as={config.icon} size={20} strokeWidth={2.4} className="text-foreground" />
                  <Text className="mt-0.5 font-geist-bold text-[11px] text-foreground" numberOfLines={1}>
                    {label}
                  </Text>
                </Animated.View>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
