import { Flame, Pencil, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { CalendarHeatmap } from '@/components/habits/CalendarHeatmap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { HabitItemView } from '@/hooks/habits/useHabits';
import { formatClockTime12 } from '@/lib/dates';
import { cn } from '@/lib/utils';

interface HabitCardProps {
  item: HabitItemView;
  onPress: (id: number) => void;
  onToggleToday: (id: number) => void;
  onEdit: (item: HabitItemView) => void;
  onDelete: (item: HabitItemView) => void;
}

/** Habit card showing question, streak, today-only checkbox, and current-month heatmap. */
export const HabitCard = React.memo(function HabitCard({
  item,
  onPress,
  onToggleToday,
  onEdit,
  onDelete,
}: HabitCardProps) {
  const { habit, currentFrequencyDays, isDueToday, isDoneToday, nextDueDate, streak, heatmap } =
    item;
  const freqLabel =
    currentFrequencyDays === 1 ? 'Every 1 day' : `Every ${currentFrequencyDays} days`;
  const metaParts = [freqLabel, habit.reminderTime ? `Reminder ${formatClockTime12(habit.reminderTime)}` : null]
    .filter(Boolean)
    .join(' • ');

  return (
    <Card className="mb-3">
      <CardContent className="gap-3 py-3.5">
        <View className="flex-row items-start justify-between gap-2">
          <Pressable
            onPress={() => onPress(habit.id)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${habit.name} details`}
            className="flex-1 gap-0.5 active:opacity-75">
            <View className="flex-row flex-wrap items-center gap-2">
              <Text className="font-geist-semibold text-base text-foreground">{habit.name}</Text>
              <Badge variant="secondary" className="gap-1">
                <Icon as={Flame} size={11} className="text-foreground" />
                <Text className="text-[11px]">Streak: {streak}</Text>
              </Badge>
            </View>
            <Text className="text-xs italic text-muted-foreground">{habit.question}</Text>
            <Text variant="muted" className="text-[11px]">
              {metaParts}
            </Text>
          </Pressable>

          <View className="flex-row items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              accessibilityLabel={`Edit ${habit.name}`}
              onPress={() => onEdit(item)}>
              <Icon as={Pencil} size={14} className="text-muted-foreground" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              accessibilityLabel={`Delete ${habit.name}`}
              onPress={() => onDelete(item)}>
              <Icon as={Trash2} size={14} className="text-destructive" />
            </Button>
          </View>
        </View>

        <Pressable
          disabled={!isDueToday}
          onPress={() => {
            if (isDueToday) onToggleToday(habit.id);
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isDoneToday, disabled: !isDueToday }}
          className={cn(
            'flex-row items-center gap-2.5 rounded-lg border border-border/70 bg-background px-3 py-2',
            isDueToday && 'active:bg-accent/50'
          )}>
          <Checkbox
            checked={isDoneToday}
            disabled={!isDueToday}
            onCheckedChange={() => {
              if (isDueToday) onToggleToday(habit.id);
            }}
          />
          <Text
            className={cn(
              'text-xs',
              isDueToday ? 'font-geist-medium text-foreground' : 'text-muted-foreground'
            )}>
            {isDueToday
              ? isDoneToday
                ? 'Done today'
                : 'Mark done today'
              : nextDueDate
                ? `Next due on ${nextDueDate}`
                : 'Not due today'}
          </Text>
        </Pressable>

        <CalendarHeatmap heatmap={heatmap} variant="bars" />
      </CardContent>
    </Card>
  );
});
