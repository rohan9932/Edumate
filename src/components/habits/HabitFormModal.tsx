import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import type { HabitItemView } from '@/hooks/habits/useHabits';

export interface HabitFormValues {
  name: string;
  question: string;
  frequencyDays: number;
  reminderTime: string | null;
  notes: string | null;
}

interface HabitFormModalProps {
  open: boolean;
  initialItem?: HabitItemView | null;
  onClose: () => void;
  onSubmit: (values: HabitFormValues) => void;
}

export function HabitFormBody({
  initialItem,
  onClose,
  onSubmit,
}: {
  initialItem?: HabitItemView | null;
  onClose: () => void;
  onSubmit: (values: HabitFormValues) => void;
}) {
  const [name, setName] = React.useState(initialItem?.habit.name ?? '');
  const [question, setQuestion] = React.useState(initialItem?.habit.question ?? '');
  const [frequencyText, setFrequencyText] = React.useState(
    initialItem ? String(initialItem.currentFrequencyDays) : '1'
  );
  const [reminderTime, setReminderTime] = React.useState<string | null>(
    initialItem?.habit.reminderTime ?? null
  );
  const [notes, setNotes] = React.useState(initialItem?.habit.notes ?? '');
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Habit name is required.');
      return;
    }
    const cleanQuestion = question.trim();
    if (!cleanQuestion) {
      setError('Habit question is required.');
      return;
    }
    const frequencyDays = Number.parseInt(frequencyText.trim(), 10);
    if (!Number.isInteger(frequencyDays) || frequencyDays < 1 || frequencyDays > 365) {
      setError('Frequency must be a whole number of days (1 or more).');
      return;
    }

    onSubmit({
      name: cleanName,
      question: cleanQuestion,
      frequencyDays,
      reminderTime,
      notes: notes.trim() ? notes.trim() : null,
    });
    onClose();
  };

  return (
    <View className="gap-3.5">
      <View className="gap-1.5">
        <Text variant="small">Name *</Text>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error) setError(null);
          }}
          placeholder="e.g., Read 20 pages"
          autoFocus={!initialItem}
        />
      </View>

      <View className="gap-1.5">
        <Text variant="small">Question *</Text>
        <Input
          value={question}
          onChangeText={(text) => {
            setQuestion(text);
            if (error) setError(null);
          }}
          placeholder="e.g., Did you read 20 pages today?"
        />
      </View>

      <View className="flex-row gap-2.5">
        <View className="flex-1 gap-1.5">
          <Text variant="small">Every N days *</Text>
          <Input
            value={frequencyText}
            onChangeText={(text) => {
              setFrequencyText(text);
              if (error) setError(null);
            }}
            keyboardType="number-pad"
            placeholder="1"
          />
        </View>
        <View className="flex-1">
          <DateTimePicker
            mode="time"
            label="Reminder (optional)"
            placeholder="None"
            value={reminderTime}
            onChange={setReminderTime}
            allowClear
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text variant="small">Notes (optional)</Text>
        <Textarea
          value={notes}
          onChangeText={setNotes}
          placeholder="Optional motivation or details..."
          numberOfLines={2}
        />
      </View>

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialItem ? 'Save changes' : 'Create habit'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog form for creating or editing a habit. */
export function HabitFormModal({ open, initialItem, onClose, onSubmit }: HabitFormModalProps) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={initialItem ? 'Edit Habit' : 'New Habit'}>
      {open ? (
        <HabitFormBody
          key={initialItem ? `edit-${initialItem.habit.id}` : 'create'}
          initialItem={initialItem}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}
