import { router } from 'expo-router';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { QuickCoursePicker } from '@/components/quick-add/QuickCoursePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import type { AssignmentStatus } from '@/db/repositories/courseItems';
import { useQuickAdd } from '@/hooks/quick-add/useQuickAdd';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: { value: AssignmentStatus; label: string }[] = [
  { value: 'not_started', label: 'Not started' },
  { value: 'working', label: 'Working' },
  { value: 'finished', label: 'Finished' },
];

function goBackSafe() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/courses');
}

/** Full-screen Quick-Add form for creating a course Assignment. */
export function QuickAssignmentForm() {
  const { activeSemester, courses, saveAssignment, createCourseForQuickAdd } = useQuickAdd();
  const [selectedCourseId, setSelectedCourseId] = React.useState<number | null>(null);
  const [title, setTitle] = React.useState('');
  const [status, setStatus] = React.useState<AssignmentStatus>('not_started');
  const [dueDate, setDueDate] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const effectiveCourseId = selectedCourseId ?? courses[0]?.id ?? null;

  const handleSave = () => {
    if (!effectiveCourseId) {
      setError('Select or create a course first.');
      return;
    }
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Assignment title is required.');
      return;
    }
    saveAssignment(effectiveCourseId, {
      title: trimmed,
      status,
      dueDate,
      description: description.trim() ? description.trim() : null,
    });
    goBackSafe();
  };

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="New Assignment" onBack={goBackSafe} />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}>
          <View className="gap-4">
            <QuickCoursePicker
              hasActiveSemester={activeSemester !== null}
              courses={courses}
              selectedCourseId={effectiveCourseId}
              onSelectCourse={(id) => {
                setSelectedCourseId(id);
                if (error) setError(null);
              }}
              onCreateCourse={createCourseForQuickAdd}
            />

            {courses.length > 0 ? (
              <>
                <View className="gap-1.5">
                  <Text variant="small">Assignment title *</Text>
                  <Input
                    value={title}
                    onChangeText={(text) => {
                      setTitle(text);
                      if (error) setError(null);
                    }}
                    placeholder="e.g., Lab Report 1"
                  />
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
                              'font-medium text-xs',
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
                    placeholder="Details or submission notes..."
                  />
                </View>

                {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

                <Button onPress={handleSave} className="mt-2">
                  <Text>Save Assignment</Text>
                </Button>
              </>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
