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
import type { ThemeTokens } from '@/lib/theme';

const TAB_CONFIG: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: Home },
  tasks: { label: 'Tasks', icon: CheckSquare },
  pomodoro: { label: 'Pomodoro', icon: Timer },
  habits: { label: 'Habits', icon: CalendarCheck },
  courses: { label: 'Courses', icon: BookOpen },
};

interface BottomNavProps extends MaterialTopTabBarProps {
  subscribeSwipeStart: (listener: () => void) => () => void;
}

interface TabVisualContentProps {
  icon: LucideIcon;
  label: string;
  active: boolean;
  tokens: ThemeTokens;
}

function TabVisualContent({ icon: TabIcon, label, active, tokens }: TabVisualContentProps) {
  const color = active ? tokens.foreground : tokens.mutedForeground;
  return (
    <>
      <View style={active ? { transform: [{ scale: 1.06 }] } : undefined}>
        <TabIcon size={20} strokeWidth={active ? 2.4 : 1.6} color={color} />
      </View>
      <Text
        style={{ fontFamily: active ? 'Geist_700Bold' : 'Geist_400Regular', color }}
        className="mt-1 text-[11px] leading-[14px]"
        numberOfLines={1}>
        {label}
      </Text>
    </>
  );
}

/** Custom 5-item bottom navigation bar: optimistic on swipe, flicker-free direct highlight on tap. */
export function BottomNav({
  state,
  descriptors,
  emitter,
  jumpTo,
  position,
  subscribeSwipeStart,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const { tokens } = useThemePreference();
  const routesLength = state.routes.length;
  const [tapTarget, setTapTarget] = React.useState<number | null>(null);

  React.useEffect(() => {
    return subscribeSwipeStart(() => setTapTarget(null));
  }, [subscribeSwipeStart]);

  const isTapMode = tapTarget !== null;

  return (
    <View style={{ paddingBottom: insets.bottom }} className="border-t border-border bg-background">
      <View className="h-14 flex-row items-center px-1">
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: Home };
          const descriptor = descriptors[route.key];
          const label = descriptor?.options.title ?? config.label;

          const activeOpacity =
            routesLength > 1
              ? position.interpolate({
                  ...buildTabOpacityInterpolation(routesLength, index, true),
                  extrapolate: 'clamp',
                })
              : 1;
          const inactiveOpacity =
            routesLength > 1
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
              setTapTarget(index);
              jumpTo(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({ type: 'tabLongPress', target: route.key });
          };

          const isTapSelected = tapTarget === index;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isTapMode ? isTapSelected : isFocused }}
              accessibilityLabel={label}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{ flex: 1, height: 56, position: 'relative' }}>
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: isTapMode ? 0 : 1 }]}>
                <Animated.View
                  style={[
                    StyleSheet.absoluteFill,
                    { alignItems: 'center', justifyContent: 'center', opacity: inactiveOpacity },
                  ]}>
                  <TabVisualContent icon={config.icon} label={label} active={false} tokens={tokens} />
                </Animated.View>
                <Animated.View
                  style={[
                    StyleSheet.absoluteFill,
                    { alignItems: 'center', justifyContent: 'center', opacity: activeOpacity },
                  ]}>
                  <TabVisualContent icon={config.icon} label={label} active tokens={tokens} />
                </Animated.View>
              </View>

              <View
                pointerEvents="none"
                style={[
                  StyleSheet.absoluteFill,
                  { alignItems: 'center', justifyContent: 'center', opacity: isTapMode ? 1 : 0 },
                ]}>
                <TabVisualContent
                  icon={config.icon}
                  label={label}
                  active={isTapSelected}
                  tokens={tokens}
                />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
