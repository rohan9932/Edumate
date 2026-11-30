import * as React from 'react';
import { Pressable, View } from 'react-native';

import { FormDialog } from '@/components/common/FormDialog';
import { DateTimePicker } from '@/components/common/DateTimePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { TASK_PRIORITIES, type TaskRecord } from '@/lib/tasks';
import { PRIORITY_COLORS, type TaskPriority } from '@/lib/theme';
import { cn } from '@/lib/utils';

export interface TaskFormValues {
  name: string;
  priority: TaskPriority;
  dueDate: string | null;
  description: string | null;
}

interface TaskFormModalProps {
  open: boolean;
  initialTask?: TaskRecord | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

function TaskFormBody({
  initialTask,
  onClose,
  onSubmit,
}: {
  initialTask?: TaskRecord | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}) {
  const [name, setName] = React.useState(initialTask?.name ?? '');
  const [priority, setPriority] = React.useState<TaskPriority>(initialTask?.priority ?? 'P4');
  const [dueDate, setDueDate] = React.useState<string | null>(initialTask?.dueDate ?? null);
  const [description, setDescription] = React.useState(initialTask?.description ?? '');
  const [nameError, setNameError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Task name is required.');
      return;
    }
    onSubmit({
      name: trimmed,
      priority,
      dueDate,
      description: description.trim() ? description.trim() : null,
    });
    onClose();
  };

  return (
    <View className="gap-4">
      <View className="gap-1.5">
        <Text variant="small">Name *</Text>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError && text.trim()) setNameError(null);
          }}
          placeholder="e.g., Finish lab report"
          autoFocus={!initialTask}
        />
        {nameError ? <Text className="text-xs text-destructive">{nameError}</Text> : null}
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
                  selected ? style.badgeClass : 'border-border bg-background'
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
        label="Due date"
        placeholder="No due date"
        value={dueDate}
        onChange={setDueDate}
        allowClear
        minimumDate={new Date()}
      />

      <View className="gap-1.5">
        <Text variant="small">Description</Text>
        <Textarea
          value={description}
          onChangeText={setDescription}
          placeholder="Optional notes..."
          numberOfLines={3}
        />
      </View>

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialTask ? 'Save changes' : 'Add task'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog modal form for creating or editing a task. */
export function TaskFormModal({ open, initialTask, onClose, onSubmit }: TaskFormModalProps) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={initialTask ? 'Edit Task' : 'New Task'}>
      {open ? (
        <TaskFormBody
          key={initialTask ? `edit-${initialTask.id}` : 'create'}
          initialTask={initialTask}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}
