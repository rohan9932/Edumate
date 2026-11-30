import * as React from 'react';
import { Pressable, View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import type {
  AssignmentInput,
  AssignmentRecord,
  AssignmentStatus,
} from '@/db/repositories/courseItems';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: { value: AssignmentStatus; label: string }[] = [
  { value: 'not_started', label: 'Not started' },
  { value: 'working', label: 'Working' },
  { value: 'finished', label: 'Finished' },
];

interface AssignmentFormModalProps {
  open: boolean;
  initialAssignment?: AssignmentRecord | null;
  onClose: () => void;
  onSubmit: (values: AssignmentInput) => void;
}

function AssignmentFormBody({
  initialAssignment,
  onClose,
  onSubmit,
}: {
  initialAssignment?: AssignmentRecord | null;
  onClose: () => void;
  onSubmit: (values: AssignmentInput) => void;
}) {
  const [title, setTitle] = React.useState(initialAssignment?.title ?? '');
  const [status, setStatus] = React.useState<AssignmentStatus>(
    initialAssignment?.status ?? 'not_started'
  );
  const [dueDate, setDueDate] = React.useState<string | null>(initialAssignment?.dueDate ?? null);
  const [description, setDescription] = React.useState(initialAssignment?.description ?? '');
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Assignment title is required.');
      return;
    }
    onSubmit({
      title: trimmed,
      status,
      dueDate,
      description: description.trim() ? description.trim() : null,
    });
    onClose();
  };

  return (
    <View className="gap-3.5">
      <View className="gap-1.5">
        <Text variant="small">Title *</Text>
        <Input
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (error && text.trim()) setError(null);
          }}
          placeholder="e.g., Lab Report 1"
          autoFocus={!initialAssignment}
        />
        {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
      </View>

      <View className="gap-1.5">
        <Text variant="small">Status</Text>
        <View className="flex-row gap-1.5">
          {STATUS_OPTIONS.map((option) => {
            const selected = status === option.value;
            return (
              <Pressable
                key={option.value}
                onPress={() => setStatus(option.value)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 flex-1 items-center justify-center rounded-md border px-1',
                  selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-geist-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}
                  numberOfLines={1}>
                  {option.label}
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
          placeholder="Optional details..."
          numberOfLines={3}
        />
      </View>

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialAssignment ? 'Save changes' : 'Add assignment'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog form for adding or editing a course assignment. */
export function AssignmentFormModal({
  open,
  initialAssignment,
  onClose,
  onSubmit,
}: AssignmentFormModalProps) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={initialAssignment ? 'Edit Assignment' : 'New Assignment'}>
      {open ? (
        <AssignmentFormBody
          key={initialAssignment ? `edit-${initialAssignment.id}` : 'create'}
          initialAssignment={initialAssignment}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}
