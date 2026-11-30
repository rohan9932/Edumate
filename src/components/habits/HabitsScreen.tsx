import { FlashList } from '@shopify/flash-list';
import { Flame, Plus } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { HabitCard } from '@/components/habits/HabitCard';
import { HabitFormModal, type HabitFormValues } from '@/components/habits/HabitFormModal';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useHabits, type HabitItemView } from '@/hooks/habits/useHabits';

/** Main Habits tab screen with FlashList of HabitCards, today-only marking, and HabitFormModal. */
export function HabitsScreen() {
  const { items, addHabit, editHabit, toggleToday, removeHabit } = useHabits();
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<HabitItemView | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<HabitItemView | null>(null);

  const handleOpenCreate = React.useCallback(() => {
    setEditingItem(null);
    setFormOpen(true);
  }, []);

  const handleEdit = React.useCallback((item: HabitItemView) => {
    setEditingItem(item);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = React.useCallback(
    (values: HabitFormValues) => {
      if (editingItem) {
        editHabit(editingItem.habit.id, values);
      } else {
        addHabit(values);
      }
      setEditingItem(null);
    },
    [editingItem, editHabit, addHabit]
  );

  const renderItem = React.useCallback(
    ({ item }: { item: HabitItemView }) => (
      <HabitCard
        item={item}
        onToggleToday={toggleToday}
        onEdit={handleEdit}
        onDelete={setDeleteTarget}
      />
    ),
    [toggleToday, handleEdit]
  );

  return (
    <ScreenShell edges={[]}>
      {items.length > 0 ? (
        <View className="flex-row items-center justify-between pt-3 pb-2">
          <Text className="font-geist-semibold text-base text-foreground">Habits</Text>
          <Button variant="outline" size="sm" className="h-8 px-2.5" onPress={handleOpenCreate}>
            <Icon as={Plus} size={14} className="text-foreground" />
            <Text className="text-xs">New</Text>
          </Button>
        </View>
      ) : null}

      {items.length === 0 ? (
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
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}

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
