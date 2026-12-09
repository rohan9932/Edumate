import { Flame, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { CalendarHeatmap } from '@/components/habits/CalendarHeatmap';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { HabitItemView } from '@/hooks/habits/useHabits';

interface HabitCardProps {
  item: HabitItemView;
  onPress: (id: number) => void;
  onToggleToday: (id: number) => void;
  onEdit?: (item: HabitItemView) => void;
  onDelete: (item: HabitItemView) => void;
}

/** Minimal habit card showing title, streak, delete action, and interactive month heatmap. */
export const HabitCard = React.memo(function HabitCard({
  item,
  onPress,
  onToggleToday,
  onDelete,
}: HabitCardProps) {
  const { habit, isDueToday, streak, heatmap } = item;

  return (
    <Card className="mb-3">
      <CardContent className="gap-3 py-3.5">
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            onPress={() => onPress(habit.id)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${habit.name} details`}
            className="flex-1 flex-row flex-wrap items-center gap-2 active:opacity-75">
            <Text className="font-semibold text-[19px] text-foreground">{habit.name}</Text>
            <Badge variant="secondary" className="gap-1">
              <Icon as={Flame} size={11} className="text-foreground" />
              <Text className="text-[11px]">Streak: {streak}</Text>
            </Badge>
          </Pressable>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            accessibilityLabel={`Delete ${habit.name}`}
            onPress={() => onDelete(item)}>
            <Icon as={Trash2} size={14} className="text-destructive" />
          </Button>
        </View>

        <CalendarHeatmap
          heatmap={heatmap}
          variant="dates"
          canToggleToday={isDueToday}
          onToggleToday={() => onToggleToday(habit.id)}
        />
      </CardContent>
    </Card>
  );
});
