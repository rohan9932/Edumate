import { router, useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { useQuickAdd } from '@/hooks/quick-add/useQuickAdd';
import { useTaskDetail } from '@/hooks/tasks/useTasks';
import { TASK_PRIORITIES, type TaskRecord } from '@/lib/tasks';
import { PRIORITY_COLORS, type TaskPriority } from '@/lib/theme';
import { cn } from '@/lib/utils';

function goBackSafe() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/tasks');
}

/** Shared full-screen Task form for creation and editing. */
function TaskForm({ task }: { task: TaskRecord | null }) {
  const { saveTask } = useQuickAdd();
  const { editTask } = useTaskDetail(task?.id ?? -1);
  const [name, setName] = React.useState(task?.name ?? '');
  const [priority, setPriority] = React.useState<TaskPriority>(task?.priority ?? 'P4');
  const [dueDate, setDueDate] = React.useState<string | null>(task?.dueDate ?? null);
  const [description, setDescription] = React.useState(task?.description ?? '');
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Task name is required.');
      return;
    }
    const values = {
      name: trimmed,
      priority,
      dueDate,
      description: description.trim() ? description.trim() : null,
    };
    if (task) editTask(values);
    else saveTask(values);
    goBackSafe();
  };

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title={task ? 'Edit Task' : 'New Task'} onBack={goBackSafe} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}>
          <View className="gap-4">
            <View className="gap-1.5">
              <Text variant="small">Name *</Text>
              <Input
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (error && text.trim()) setError(null);
                }}
                placeholder="e.g., Finish lab report"
                autoFocus={!task}
              />
              {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
            </View>

            <View className="gap-1.5">
              <Text variant="small">Priority</Text>
              <View className="flex-row gap-2">
                {TASK_PRIORITIES.map((option) => {
                  const selected = priority === option;
                  const style = PRIORITY_COLORS[option];
                  return (
                    <Pressable
                      key={option}
                      onPress={() => setPriority(option)}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      className={cn(
                        'h-9 flex-1 items-center justify-center rounded-md border',
                        selected ? style.badgeClass : 'border-border bg-card'
                      )}>
                      <Text
                        className={cn(
                          'font-geist-medium text-xs',
                          selected ? style.textClass : 'text-muted-foreground'
                        )}>
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <DateTimePicker
              mode="date"
              label="Due date (optional)"
              placeholder="No due date"
              value={dueDate}
              onChange={setDueDate}
              allowClear
              minimumDate={new Date()}
            />

            <View className="gap-1.5">
              <Text variant="small">Description (optional)</Text>
              <Textarea
                value={description}
                onChangeText={setDescription}
                placeholder="Optional notes..."
                numberOfLines={3}
              />
            </View>

            <Button onPress={handleSave} className="mt-2">
              <Text>{task ? 'Save changes' : 'Save Task'}</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}

/** Loads the existing task before mounting the edit form. */
export function QuickTaskForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const taskId = Number(id);
  const { task } = useTaskDetail(taskId);
  if (id && !task) {
    return (
      <ScreenShell edges={['top', 'bottom']}>
        <TopBar variant="secondary" title="Edit Task" onBack={goBackSafe} />
        <Text>Task not found.</Text>
      </ScreenShell>
    );
  }
  return <TaskForm key={task?.id ?? 'new'} task={id ? task : null} />;
}
