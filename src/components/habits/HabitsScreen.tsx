import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { Flame } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { FloatingAddButton } from '@/components/common/FloatingAddButton';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { HabitCard } from '@/components/habits/HabitCard';
import { HabitFormModal, type HabitFormValues } from '@/components/habits/HabitFormModal';
import { HabitStreakGraph } from '@/components/habits/HabitStreakGraph';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { Text } from '@/components/ui/text';
import { useHabits, type HabitItemView } from '@/hooks/habits/useHabits';

/** Main Habits tab screen with FlashList of HabitCards, today-only marking, and HabitFormModal. */
export function HabitsScreen() {
  const { items, completionTrend, isLoading, editHabit, toggleToday, removeHabit } = useHabits();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<HabitItemView | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<HabitItemView | null>(null);

  const handleOpenCreate = React.useCallback(() => {
    router.push('/habits/new');
  }, []);

  const handleOpenDetail = React.useCallback((id: number) => {
    router.push({ pathname: '/habits/[id]', params: { id: String(id) } });
  }, []);

  const handleEdit = React.useCallback((item: HabitItemView) => {
    setEditingItem(item);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = React.useCallback(
    (values: HabitFormValues) => {
      if (editingItem) {
        editHabit(editingItem.habit.id, values);
      }
      setEditingItem(null);
    },
    [editingItem, editHabit]
  );

  const renderItem = React.useCallback(
    ({ item }: { item: HabitItemView }) => (
      <HabitCard
        item={item}
        onPress={handleOpenDetail}
        onToggleToday={toggleToday}
        onEdit={handleEdit}
        onDelete={setDeleteTarget}
      />
    ),
    [handleOpenDetail, toggleToday, handleEdit]
  );

  return (
    <ScreenShell edges={[]} className="relative">
      {items.length > 0 ? (
        <View className="pt-3 pb-2">
          <Text className="font-semibold text-[17px] text-foreground">Habits</Text>
        </View>
      ) : null}

      {isLoading && items.length === 0 ? (
        <PageSkeleton variant="habits" />
      ) : items.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon={Flame}
            title="No habits yet"
            subtitle="Build daily or every-N-day habits with current-month heatmaps."
            actionLabel="Create habit"
            onAction={handleOpenCreate}
          />
        </View>
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => String(item.habit.id)}
          ListHeaderComponent={<HabitStreakGraph trend={completionTrend} />}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 88 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FloatingAddButton accessibilityLabel="Add habit" onPress={handleOpenCreate} />

      <HabitFormModal
        open={formOpen}
        initialItem={editingItem}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete habit?"
        description={
          deleteTarget
            ? `Delete "${deleteTarget.habit.name}"? All schedule history and logs will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (!deleteTarget) return;
          removeHabit(deleteTarget.habit.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </ScreenShell>
  );
}
