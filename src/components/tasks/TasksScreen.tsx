import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { CheckSquare } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/EmptyState';
import { FloatingAddButton } from '@/components/common/FloatingAddButton';
import { useToast } from '@/components/common/Toast';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TaskFormModal, type TaskFormValues } from '@/components/tasks/TaskFormModal';
import { TaskRow } from '@/components/tasks/TaskRow';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useTasks } from '@/hooks/tasks/useTasks';
import type { TaskListItem } from '@/lib/tasks';

/** Main Tasks tab screen with grouped FlashList, Clear completed, and Quick-Add FAB. */
export function TasksScreen() {
  const { items, completedCount, addTask, toggleTask, clearCompleted } = useTasks();
  const { showToast } = useToast();
  const [formOpen, setFormOpen] = React.useState(false);

  const handleOpenTask = React.useCallback((id: number) => {
    router.push(`/tasks/${id}`);
  }, []);

  const handleCreate = React.useCallback(
    (values: TaskFormValues) => {
      addTask(values);
      showToast('Task added');
    },
    [addTask, showToast]
  );

  const handleClearCompleted = React.useCallback(() => {
    clearCompleted();
    showToast('Completed tasks cleared');
  }, [clearCompleted, showToast]);

  const renderItem = React.useCallback(
    ({ item }: { item: TaskListItem }) => {
      if (item.kind === 'header') {
        return (
          <View className="bg-background pb-1 pt-4">
            <Text className="font-geist-semibold text-xs tracking-wider text-muted-foreground">
              {item.label}
            </Text>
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
      {completedCount > 0 ? (
        <View className="flex-row items-center justify-end border-b border-border py-2">
          <Button variant="outline" size="sm" onPress={handleClearCompleted}>
            <Text>Clear completed</Text>
          </Button>
        </View>
      ) : null}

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
    </ScreenShell>
  );
}
