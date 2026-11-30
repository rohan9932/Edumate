import { router } from 'expo-router';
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
import { TASK_PRIORITIES } from '@/lib/tasks';
import { PRIORITY_COLORS, type TaskPriority } from '@/lib/theme';
import { cn } from '@/lib/utils';

function goBackSafe() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/tasks');
}

/** Full-screen Quick-Add form for creating a Task. */
export function QuickTaskForm() {
  const { saveTask } = useQuickAdd();
  const [name, setName] = React.useState('');
  const [priority, setPriority] = React.useState<TaskPriority>('P4');
  const [dueDate, setDueDate] = React.useState<string | null>(null);
  const [description, setDescription] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Task name is required.');
      return;
    }
    saveTask({
      name: trimmed,
      priority,
      dueDate,
      description: description.trim() ? description.trim() : null,
    });
    goBackSafe();
  };

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="New Task" onBack={goBackSafe} />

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
                autoFocus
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
              <Text>Save Task</Text>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}
