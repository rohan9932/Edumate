import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { ExamInput, ExamRecord } from '@/db/repositories/courseItems';

interface ExamFormModalProps {
  open: boolean;
  courseName?: string;
  initialExam?: ExamRecord | null;
  onClose: () => void;
  onSubmit: (values: ExamInput) => void;
}

function ExamFormBody({
  courseName,
  initialExam,
  onClose,
  onSubmit,
}: {
  courseName?: string;
  initialExam?: ExamRecord | null;
  onClose: () => void;
  onSubmit: (values: ExamInput) => void;
}) {
  const [title, setTitle] = React.useState(initialExam?.title ?? '');
  const [date, setDate] = React.useState<string | null>(initialExam?.date ?? null);
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Exam title is required.');
      return;
    }
    if (!date) {
      setError('Exam date is required.');
      return;
    }
    onSubmit({ title: trimmed, date });
    onClose();
  };

  return (
    <View className="gap-4">
      {courseName ? (
        <Text variant="muted" className="text-xs">
          Course: {courseName}
        </Text>
      ) : null}

      <View className="gap-1.5">
        <Text variant="small">Exam title *</Text>
        <Input
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (error) setError(null);
          }}
          placeholder="e.g., Midterm"
          autoFocus={!initialExam}
        />
      </View>

      <DateTimePicker
        mode="date"
        label="Exam date *"
        placeholder="Select date"
        value={date}
        onChange={(nextDate) => {
          setDate(nextDate);
          if (error) setError(null);
        }}
        minimumDate={new Date()}
      />

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialExam ? 'Save changes' : 'Add exam'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog form for adding or editing a course exam (PD-05: title + date only). */
export function ExamFormModal({
  open,
  courseName,
  initialExam,
  onClose,
  onSubmit,
}: ExamFormModalProps) {
  return (
    <FormDialog open={open} onClose={onClose} title={initialExam ? 'Edit Exam' : 'New Exam'}>
      {open ? (
        <ExamFormBody
          key={initialExam ? `edit-${initialExam.id}` : 'create'}
          courseName={courseName}
          initialExam={initialExam}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}
