import { router } from 'expo-router';
import * as React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { QuickCoursePicker } from '@/components/quick-add/QuickCoursePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useQuickAdd } from '@/hooks/quick-add/useQuickAdd';

function goBackSafe() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/courses');
}

/** Full-screen Quick-Add form for creating a course Exam (PD-05: course, title, date). */
export function QuickExamForm() {
  const { activeSemester, courses, saveExam, createCourseForQuickAdd } = useQuickAdd();
  const [selectedCourseId, setSelectedCourseId] = React.useState<number | null>(null);
  const [title, setTitle] = React.useState('');
  const [date, setDate] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const effectiveCourseId = selectedCourseId ?? courses[0]?.id ?? null;

  const handleSave = () => {
    if (!effectiveCourseId) {
      setError('Select or create a course first.');
      return;
    }
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Exam title is required.');
      return;
    }
    if (!date) {
      setError('Exam date is required.');
      return;
    }
    saveExam(effectiveCourseId, { title: trimmed, date });
    goBackSafe();
  };

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="New Exam" onBack={goBackSafe} />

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
                  <Text variant="small">Exam title *</Text>
                  <Input
                    value={title}
                    onChangeText={(text) => {
                      setTitle(text);
                      if (error) setError(null);
                    }}
                    placeholder="e.g., Midterm"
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

                <Button onPress={handleSave} className="mt-2">
                  <Text>Save Exam</Text>
                </Button>
              </>
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
