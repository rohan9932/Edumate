import * as React from 'react';
import { Pressable, View } from 'react-native';

import type { RoutineViewMode } from '@/components/common/RoutineGrid';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

const VIEW_MODES: { value: RoutineViewMode; label: string }[] = [
  { value: 'vertical', label: 'Weekly View' },
  { value: 'horizontal', label: 'Daily View' },
];

interface RoutineViewSettingsProps {
  viewMode: RoutineViewMode;
  onChangeViewMode: (mode: RoutineViewMode) => void;
  showCourseTitle: boolean;
  onToggleShowCourseTitle: (value: boolean) => void;
}

/** Routine view preferences section (layout orientation and course title visibility). */
export function RoutineViewSettings({
  viewMode,
  onChangeViewMode,
  showCourseTitle,
  onToggleShowCourseTitle,
}: RoutineViewSettingsProps) {
  return (
    <View className="gap-3">
      <View className="gap-1.5">
        <Text variant="small">View</Text>
        <View className="flex-row gap-2">
          {VIEW_MODES.map(({ value, label }) => {
            const selected = viewMode === value;
            return (
              <Pressable
                key={value}
                onPress={() => onChangeViewMode(value)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 flex-1 items-center justify-center rounded-md border px-3',
                  selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="min-h-[44px] flex-row items-center justify-between gap-3 py-1">
        <Text className="flex-1 text-sm">Show Course title</Text>
        <Switch
          checked={showCourseTitle}
          onCheckedChange={onToggleShowCourseTitle}
          accessibilityLabel="Show Course title"
        />
      </View>
    </View>
  );
}
