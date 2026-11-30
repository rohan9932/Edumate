import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { TopicInput, TopicRecord } from '@/db/repositories/courseItems';

interface TopicFormModalProps {
  open: boolean;
  initialTopic?: TopicRecord | null;
  onClose: () => void;
  onSubmit: (values: TopicInput) => void;
}

function TopicFormBody({
  initialTopic,
  onClose,
  onSubmit,
}: {
  initialTopic?: TopicRecord | null;
  onClose: () => void;
  onSubmit: (values: TopicInput) => void;
}) {
  const [title, setTitle] = React.useState(initialTopic?.title ?? '');
  const [dueDate, setDueDate] = React.useState<string | null>(initialTopic?.dueDate ?? null);
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Topic title is required.');
      return;
    }
    onSubmit({ title: trimmed, dueDate });
    onClose();
  };

  return (
    <View className="gap-4">
      <View className="gap-1.5">
        <Text variant="small">Topic title *</Text>
        <Input
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (error && text.trim()) setError(null);
          }}
          placeholder="e.g., AVL Trees"
          autoFocus={!initialTopic}
        />
        {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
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

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialTopic ? 'Save changes' : 'Add topic'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog form for adding or editing a course due topic. */
export function TopicFormModal({ open, initialTopic, onClose, onSubmit }: TopicFormModalProps) {
  return (
    <FormDialog open={open} onClose={onClose} title={initialTopic ? 'Edit Topic' : 'New Topic'}>
      {open ? (
        <TopicFormBody
          key={initialTopic ? `edit-${initialTopic.id}` : 'create'}
          initialTopic={initialTopic}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}
