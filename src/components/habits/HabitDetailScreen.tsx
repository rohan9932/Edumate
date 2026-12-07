import { router, useLocalSearchParams } from 'expo-router';
import { Flame, Pencil, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { CalendarHeatmap } from '@/components/habits/CalendarHeatmap';
import { HabitFormModal } from '@/components/habits/HabitFormModal';
import { HabitStreakGraph } from '@/components/habits/HabitStreakGraph';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useHabitDetail } from '@/hooks/habits/useHabitDetail';
import { formatClockTime12 } from '@/lib/dates';
import { cn } from '@/lib/utils';

function goBackOrHabits() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/habits');
}

/** Secondary Habit Detail screen showing info, 30-day progress graph, today toggle, and heatmap. */
export function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habitId = Number(id);
  const { detail, isLoading, editHabit, toggleToday, removeHabit } = useHabitDetail(
    Number.isFinite(habitId) ? habitId : -1
  );

  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  if (isLoading && !detail) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Habit Details" onBack={goBackOrHabits} />
        <PageSkeleton variant="habitDetail" />
      </ScreenShell>
    );
  }

  if (!detail) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Habit Details" onBack={goBackOrHabits} />
        <View className="flex-1 justify-center">
          <EmptyState
            icon={Flame}
            title="Habit not found"
            subtitle="This habit may have been deleted."
            actionLabel="Back to habits"
            onAction={goBackOrHabits}
          />
        </View>
      </ScreenShell>
    );
  }

  const { item, progressTrend } = detail;
  const { habit, currentFrequencyDays, isDueToday, isDoneToday, nextDueDate, streak, heatmap } =
    item;
  const freqLabel =
    currentFrequencyDays === 1 ? 'Every 1 day' : `Every ${currentFrequencyDays} days`;
  const metaParts = [
    freqLabel,
    habit.reminderTime ? `Reminder ${formatClockTime12(habit.reminderTime)}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

  const rightSlot = (
    <View className="flex-row items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        accessibilityLabel="Edit habit"
        onPress={() => setEditOpen(true)}>
        <Icon as={Pencil} size={18} className="text-foreground" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        accessibilityLabel="Delete habit"
        onPress={() => setDeleteOpen(true)}>
        <Icon as={Trash2} size={18} className="text-destructive" />
      </Button>
    </View>
  );

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar
        variant="secondary"
        title={habit.name}
        onBack={goBackOrHabits}
        rightSlot={rightSlot}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}>
        <Card className="mt-2 mb-3">
          <CardContent className="gap-2 py-4">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="font-semibold flex-1 text-xl text-foreground">
                {habit.name}
              </Text>
              <Badge variant="secondary" className="gap-1">
                <Icon as={Flame} size={12} className="text-foreground" />
                <Text className="text-xs">Streak: {streak}</Text>
              </Badge>
            </View>
            <Text className="text-sm italic text-muted-foreground">{habit.question}</Text>
            <Text variant="muted" className="text-xs">
              {metaParts}
            </Text>
            {habit.notes?.trim() ? (
              <Text className="pt-1 text-sm text-foreground">{habit.notes}</Text>
            ) : null}
          </CardContent>
        </Card>

        <HabitStreakGraph
          trend={progressTrend}
          title="Progress"
          subtitle="30-day rolling consistency"
        />

        <Pressable
          disabled={!isDueToday}
          onPress={() => {
            if (isDueToday) toggleToday();
          }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isDoneToday, disabled: !isDueToday }}
          className={cn(
            'mb-3 flex-row items-center gap-2.5 rounded-lg border border-border/70 bg-card px-3.5 py-3',
            isDueToday && 'active:bg-accent/50'
          )}>
          <Checkbox
            checked={isDoneToday}
            disabled={!isDueToday}
            onCheckedChange={() => {
              if (isDueToday) toggleToday();
            }}
          />
          <Text
            className={cn(
              'text-sm',
              isDueToday ? 'font-medium text-foreground' : 'text-muted-foreground'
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

        <Card>
          <CardContent className="py-3.5">
            <CalendarHeatmap heatmap={heatmap} />
          </CardContent>
        </Card>
      </ScrollView>

      <HabitFormModal
        open={editOpen}
        initialItem={item}
        onClose={() => setEditOpen(false)}
        onSubmit={(values) => {
          editHabit(values);
          setEditOpen(false);
        }}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete habit?"
        description={`Delete "${habit.name}"? All schedule history and logs will be permanently removed.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          setDeleteOpen(false);
          removeHabit();
          goBackOrHabits();
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </ScreenShell>
  );
}
