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

import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import { buildTabOpacityInterpolation } from '@/lib/tabIndicator';

const TAB_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: Home },
  tasks: { label: 'Tasks', icon: CheckSquare },
  pomodoro: { label: 'Pomodoro', icon: Timer },
  habits: { label: 'Habits', icon: CalendarCheck },
  courses: { label: 'Courses', icon: BookOpen },
};

interface BottomNavProps extends MaterialTopTabBarProps {
  tapTarget: number | null;
  onTabTapStart: (index: number) => void;
}

/** Custom 5-item bottom navigation bar: optimistic on swipe, direct target-only highlight on tap. */
export function BottomNav({
  state,
  descriptors,
  emitter,
  jumpTo,
  position,
  tapTarget,
  onTabTapStart,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const { tokens } = useThemePreference();
  const routesLength = state.routes.length;

  return (
    <View style={{ paddingBottom: insets.bottom }} className="border-t border-border bg-background">
      <View className="h-14 flex-row items-center px-1">
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: Home };
          const TabIcon = config.icon;
          const descriptor = descriptors[route.key];
          const label = descriptor?.options.title ?? config.label;

          const activeOpacity =
            tapTarget !== null
              ? tapTarget === index
                ? 1
                : 0
              : routesLength > 1
                ? position.interpolate({
                    ...buildTabOpacityInterpolation(routesLength, index, true),
                    extrapolate: 'clamp',
                  })
                : 1;
          const inactiveOpacity =
            tapTarget !== null
              ? tapTarget === index
                ? 0
                : 1
              : routesLength > 1
                ? position.interpolate({
                    ...buildTabOpacityInterpolation(routesLength, index, false),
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
              onTabTapStart(index);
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
              accessibilityState={{ selected: tapTarget !== null ? tapTarget === index : isFocused }}
              accessibilityLabel={label}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{ flex: 1, height: 56, position: 'relative' }}>
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { alignItems: 'center', justifyContent: 'center', opacity: inactiveOpacity },
                ]}>
                <TabIcon size={20} strokeWidth={1.6} color={tokens.mutedForeground} />
                <Text
                  style={{ fontFamily: 'Geist_400Regular', color: tokens.mutedForeground }}
                  className="mt-0.5 text-[11px] leading-[14px]"
                  numberOfLines={1}>
                  {label}
                </Text>
              </Animated.View>
              <Animated.View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { alignItems: 'center', justifyContent: 'center', opacity: activeOpacity },
                ]}>
                <TabIcon size={20} strokeWidth={2.4} color={tokens.foreground} />
                <Text
                  style={{ fontFamily: 'Geist_700Bold', color: tokens.foreground }}
                  className="mt-0.5 text-[11px] leading-[14px]"
                  numberOfLines={1}>
                  {label}
                </Text>
              </Animated.View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
