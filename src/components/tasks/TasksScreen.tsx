import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { CheckSquare, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { FloatingAddButton } from '@/components/common/FloatingAddButton';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TaskFormModal, type TaskFormValues } from '@/components/tasks/TaskFormModal';
import { TaskRow } from '@/components/tasks/TaskRow';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useTasks } from '@/hooks/tasks/useTasks';
import type { TaskListItem } from '@/lib/tasks';

/** Main Tasks tab screen with grouped FlashList, Completed Tasks section, and Quick-Add FAB. */
export function TasksScreen() {
  const { items, completedCount, addTask, toggleTask, deleteCompleted } = useTasks();
  const [formOpen, setFormOpen] = React.useState(false);
  const [deleteCompletedOpen, setDeleteCompletedOpen] = React.useState(false);

  const handleOpenTask = React.useCallback((id: number) => {
    router.push(`/tasks/${id}`);
  }, []);

  const handleCreate = React.useCallback(
    (values: TaskFormValues) => {
      addTask(values);
    },
    [addTask]
  );

  const handleDeleteCompletedConfirm = React.useCallback(() => {
    setDeleteCompletedOpen(false);
    deleteCompleted();
  }, [deleteCompleted]);

  const renderItem = React.useCallback(
    ({ item }: { item: TaskListItem }) => {
      if (item.kind === 'header') {
        return (
          <View className="flex-row items-center justify-between bg-background pb-1 pt-4">
            <Text className="font-geist-semibold text-xs tracking-wider text-muted-foreground">
              {item.label}
            </Text>
            {item.group === 'completed' ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2"
                accessibilityLabel="Delete all completed tasks"
                onPress={() => setDeleteCompletedOpen(true)}>
                <Icon as={Trash2} size={14} className="text-destructive" />
                <Text className="font-geist-medium text-xs text-destructive">Delete all</Text>
              </Button>
            ) : null}
          </View>
        );
      }

      return (
        <TaskRow
          task={item.task}
          group={item.group}
          onToggle={toggleTask}
          onPress={handleOpenTask}
        />
      );
    },
    [toggleTask, handleOpenTask]
  );

  return (
    <ScreenShell edges={[]} className="relative">
      {items.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon={CheckSquare}
            title="No tasks yet"
            subtitle="Add a task to track deadlines and priorities."
            actionLabel="Add a task"
            onAction={() => setFormOpen(true)}
          />
        </View>
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.key}
          getItemType={(item) => item.kind}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 88 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      <FloatingAddButton onPress={() => setFormOpen(true)} accessibilityLabel="Add task" />

      <TaskFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
      />

      <ConfirmModal
        open={deleteCompletedOpen}
        title="Delete completed tasks?"
        description={`This will permanently delete ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteCompletedConfirm}
        onCancel={() => setDeleteCompletedOpen(false)}
      />
    </ScreenShell>
  );
}
