import { router, useLocalSearchParams } from 'expo-router';
import { CheckSquare, Pencil, Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/components/common/Toast';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { TaskFormModal, type TaskFormValues } from '@/components/tasks/TaskFormModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useTaskDetail } from '@/hooks/tasks/useTasks';
import { getTodayDateString } from '@/lib/dates';
import { classifyTaskGroup } from '@/lib/tasks';
import { PRIORITY_COLORS } from '@/lib/theme';
import { cn } from '@/lib/utils';

function formatCompletedTimestamp(epochMs: number): string {
  return new Date(epochMs).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function goBackOrTasks() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/tasks');
}

/** Secondary Task Detail screen showing full task metadata, completion toggle, Edit, and Delete. */
export function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const parsedId = Number(id);
  const taskId = Number.isInteger(parsedId) && parsedId > 0 ? parsedId : -1;

  const { task, toggleTask, editTask, removeTask } = useTaskDetail(taskId);
  const { showToast } = useToast();
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const handleEditSubmit = React.useCallback(
    (values: TaskFormValues) => {
      editTask(values);
      showToast('Task updated');
    },
    [editTask, showToast]
  );

  const handleDeleteConfirm = React.useCallback(() => {
    setDeleteOpen(false);
    removeTask();
    showToast('Task deleted');
    goBackOrTasks();
  }, [removeTask, showToast]);

  const rightSlot = task ? (
    <View className="flex-row items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        onPress={() => setEditOpen(true)}
        accessibilityLabel="Edit task">
        <Icon as={Pencil} className="size-5 text-foreground" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onPress={() => setDeleteOpen(true)}
        accessibilityLabel="Delete task">
        <Icon as={Trash2} className="size-5 text-destructive" />
      </Button>
    </View>
  ) : null;

  if (!task) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Task Details" onBack={goBackOrTasks} />
        <View className="flex-1 justify-center">
          <EmptyState
            icon={CheckSquare}
            title="Task not found"
            subtitle="This task may have been deleted or auto-purged after 24 hours."
            actionLabel="Go back"
            onAction={goBackOrTasks}
          />
        </View>
      </ScreenShell>
    );
  }

  const isCompleted = task.completedAt !== null;
  const priorityStyle = PRIORITY_COLORS[task.priority];
  const isOverdue = !isCompleted && classifyTaskGroup(task, getTodayDateString()) === 'overdue';

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="Task Details" onBack={goBackOrTasks} rightSlot={rightSlot} />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-4 pb-8 pt-4"
        showsVerticalScrollIndicator={false}>
        <Card className="py-4">
          <CardContent className="flex-row items-start gap-3 px-4">
            <View className="pt-0.5">
              <Checkbox
                checked={isCompleted}
                onCheckedChange={toggleTask}
                accessibilityLabel={`Toggle ${task.name}`}
              />
            </View>
            <View className="flex-1 gap-1">
              <Text
                className={cn(
                  'font-geist-semibold text-base leading-snug',
                  isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
                )}>
                {task.name}
              </Text>
              {task.completedAt !== null ? (
                <Text className="text-xs text-muted-foreground">
                  Completed {formatCompletedTimestamp(task.completedAt)}
                </Text>
              ) : null}
            </View>
          </CardContent>
        </Card>

        <Card className="py-4">
          <CardContent className="gap-4 px-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-sm text-muted-foreground">Priority</Text>
              <Badge variant="outline" className={priorityStyle.badgeClass}>
                <Text className={cn('font-geist-medium text-xs', priorityStyle.textClass)}>
                  {task.priority}
                </Text>
              </Badge>
            </View>

            <View className="flex-row items-center justify-between border-t border-border pt-3">
              <Text className="text-sm text-muted-foreground">Due date</Text>
              <Text
                className={cn(
                  'font-geist-medium text-sm',
                  isOverdue ? 'text-destructive' : 'text-foreground'
                )}>
                {task.dueDate ?? 'No due date'}
              </Text>
            </View>

            <View className="gap-1.5 border-t border-border pt-3">
              <Text className="text-sm text-muted-foreground">Description</Text>
              <Text
                className={cn(
                  'text-sm leading-relaxed',
                  task.description ? 'text-foreground' : 'text-muted-foreground'
                )}>
                {task.description ?? 'No description'}
              </Text>
            </View>
          </CardContent>
        </Card>
      </ScrollView>

      <TaskFormModal
        open={editOpen}
        initialTask={task}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete task?"
        description={`"${task.name}" will be permanently deleted.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteOpen(false)}
      />
    </ScreenShell>
  );
}
