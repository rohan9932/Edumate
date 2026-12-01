import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';

import { HabitFormBody } from '@/components/habits/HabitFormModal';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { useHabits } from '@/hooks/habits/useHabits';

function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace('/habits');
}

export function HabitCreateScreen() {
  const { addHabit } = useHabits();
  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="New Habit" onBack={goBackSafe} />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 12, paddingBottom: 32 }}>
          <HabitFormBody onClose={goBackSafe} onSubmit={addHabit} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
