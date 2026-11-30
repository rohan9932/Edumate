import * as React from 'react';
import { Pressable, View } from 'react-native';

import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import type { CourseRecord, CourseType } from '@/db/repositories/courses';
import { cn } from '@/lib/utils';

export interface CourseFormValues {
  name: string;
  code: string | null;
  teacherName: string;
  overview: string;
  credit: number;
  type: CourseType;
}

interface CourseFormModalProps {
  open: boolean;
  initialCourse?: CourseRecord | null;
  onClose: () => void;
  onSubmit: (values: CourseFormValues) => void;
}

function CourseFormBody({
  initialCourse,
  onClose,
  onSubmit,
}: {
  initialCourse?: CourseRecord | null;
  onClose: () => void;
  onSubmit: (values: CourseFormValues) => void;
}) {
  const [name, setName] = React.useState(initialCourse?.name ?? '');
  const [code, setCode] = React.useState(initialCourse?.code ?? '');
  const [type, setType] = React.useState<CourseType>(initialCourse?.type ?? 'theory');
  const [creditText, setCreditText] = React.useState(
    initialCourse ? String(initialCourse.credit) : '3.0'
  );
  const [teacherName, setTeacherName] = React.useState(initialCourse?.teacherName ?? '');
  const [overview, setOverview] = React.useState(initialCourse?.overview ?? '');
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Course name is required.');
      return;
    }
    const parsedCredit = Number.parseFloat(creditText.trim());
    if (!Number.isFinite(parsedCredit) || parsedCredit <= 0) {
      setError('Credit must be a positive number (e.g., 3.0 or 1.5).');
      return;
    }

    onSubmit({
      name: trimmedName,
      code: code.trim() ? code.trim() : null,
      teacherName: teacherName.trim(),
      overview: overview.trim(),
      credit: parsedCredit,
      type,
    });
    onClose();
  };

  return (
    <View className="gap-3.5">
      <View className="gap-1.5">
        <Text variant="small">Course name *</Text>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error) setError(null);
          }}
          placeholder="e.g., Data Structures"
          autoFocus={!initialCourse}
        />
      </View>

      <View className="flex-row gap-2.5">
        <View className="flex-1 gap-1.5">
          <Text variant="small">Code (optional)</Text>
          <Input value={code} onChangeText={setCode} placeholder="e.g., CSE 2207" />
        </View>
        <View className="w-24 gap-1.5">
          <Text variant="small">Credit *</Text>
          <Input
            value={creditText}
            onChangeText={(text) => {
              setCreditText(text);
              if (error) setError(null);
            }}
            keyboardType="decimal-pad"
            placeholder="3.0"
          />
        </View>
      </View>

      <View className="gap-1.5">
        <Text variant="small">Type</Text>
        <View className="flex-row gap-2">
          {(['theory', 'lab'] as const).map((option) => {
            const selected = type === option;
            return (
              <Pressable
                key={option}
                onPress={() => setType(option)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 flex-1 items-center justify-center rounded-md border',
                  selected
                    ? 'border-foreground bg-primary'
                    : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-geist-medium text-xs capitalize',
                    selected ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-1.5">
        <Text variant="small">Teacher</Text>
        <Input value={teacherName} onChangeText={setTeacherName} placeholder="e.g., Prof. Rahman" />
      </View>

      <View className="gap-1.5">
        <Text variant="small">Overview</Text>
        <Textarea
          value={overview}
          onChangeText={setOverview}
          placeholder="Optional course notes or syllabus summary..."
          numberOfLines={3}
        />
      </View>

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSave}>
          <Text>{initialCourse ? 'Save changes' : 'Add course'}</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog modal form for creating or editing a course. */
export function CourseFormModal({ open, initialCourse, onClose, onSubmit }: CourseFormModalProps) {
  return (
    <FormDialog
      open={open}
      onClose={onClose}
      title={initialCourse ? 'Edit Course' : 'New Course'}>
      {open ? (
        <CourseFormBody
          key={initialCourse ? `edit-${initialCourse.id}` : 'create'}
          initialCourse={initialCourse}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      ) : null}
    </FormDialog>
  );
}

function SemesterPromptBody({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  const [name, setName] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleContinue = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Semester name is required.');
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <View className="gap-3.5">
      <Text variant="muted" className="text-xs">
        Name your current semester before adding courses.
      </Text>
      <View className="gap-1.5">
        <Text variant="small">Semester name *</Text>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (error) setError(null);
          }}
          placeholder="e.g., Fall 2026"
          autoFocus
        />
        {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
      </View>
      <View className="flex-row justify-end gap-2 pt-1">
        <Button variant="ghost" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleContinue}>
          <Text>Continue</Text>
        </Button>
      </View>
    </View>
  );
}

/** Compact dialog prompting for semester name before adding the first course (PD-12). */
export function SemesterPromptModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
}) {
  return (
    <FormDialog open={open} onClose={onClose} title="Start Semester">
      {open ? <SemesterPromptBody onClose={onClose} onSubmit={onSubmit} /> : null}
    </FormDialog>
  );
}
