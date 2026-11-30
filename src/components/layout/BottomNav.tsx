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
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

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

/** Custom 5-item bottom navigation bar synced immediately with pager position. */
export function BottomNav({
  state,
  descriptors,
  emitter,
  jumpTo,
  position,
  onVisualIndexChange,
}: BottomNavProps) {
  const insets = useSafeAreaInsets();
  const [gestureTarget, setGestureTarget] = React.useState<{ base: number; target: number } | null>(
    null
  );
  const activeIndex =
    gestureTarget && gestureTarget.base === state.index ? gestureTarget.target : state.index;
  const stateIndexRef = React.useRef(state.index);
  const lastReportedRef = React.useRef(activeIndex);

  React.useEffect(() => {
    stateIndexRef.current = state.index;
    lastReportedRef.current = activeIndex;
    onVisualIndexChange?.(activeIndex);
  }, [state.index, activeIndex, onVisualIndexChange]);

  React.useEffect(() => {
    const maxIndex = Math.max(0, state.routes.length - 1);
    const id = position.addListener(({ value }) => {
      const clamped = Math.min(maxIndex, Math.max(0, Math.round(value)));
      if (clamped !== lastReportedRef.current) {
        lastReportedRef.current = clamped;
        setGestureTarget({ base: stateIndexRef.current, target: clamped });
        onVisualIndexChange?.(clamped);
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
          const isActive = activeIndex === index;
          const config = TAB_CONFIG[route.name] ?? { label: route.name, icon: Home };
          const descriptor = descriptors[route.key];
          const label = descriptor?.options.title ?? config.label;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (state.index !== index && !event.defaultPrevented) {
              lastReportedRef.current = index;
              setGestureTarget({ base: state.index, target: index });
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
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={label}
              onPress={onPress}
              onLongPress={onLongPress}
              className="flex-1 items-center justify-center py-1">
              <Icon
                as={config.icon}
                size={20}
                strokeWidth={isActive ? 2.4 : 1.6}
                className={isActive ? 'text-foreground' : 'text-muted-foreground'}
              />
              <Text
                className={cn(
                  'mt-0.5 text-[11px] leading-[14px]',
                  isActive
                    ? 'font-geist-bold text-foreground'
                    : 'font-geist-regular text-muted-foreground'
                )}
                numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
