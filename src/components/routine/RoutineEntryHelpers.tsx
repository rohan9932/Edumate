import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { CourseRecord, CourseType, CreateCourseInput } from '@/db/repositories/courses';
import type { RoutineEntryWithCourse } from '@/db/repositories/routine';
import { formatClockTime12 } from '@/lib/dates';
import { DAY_NAMES_SHORT, type RoutineSlot } from '@/lib/routine';
import { cn } from '@/lib/utils';

/** Horizontal selector for picking a course, start slot, or active day in RoutineEntryModal. */
export function RoutineEntrySelectors({
  courses,
  courseId,
  onSelectCourse,
  activeDays,
  dayOfWeek,
  onSelectDay,
  slots,
  startSlot,
  onSelectSlot,
}: {
  courses: CourseRecord[];
  courseId: number | null;
  onSelectCourse: (id: number) => void;
  activeDays: number[];
  dayOfWeek: number;
  onSelectDay: (day: number) => void;
  slots: RoutineSlot[];
  startSlot: number;
  onSelectSlot: (slotIndex: number) => void;
}) {
  return (
    <>
      <View className="gap-1.5">
        <Text variant="small">Course *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5">
            {courses.map((course) => {
              const selected = course.id === courseId;
              return (
                <Pressable
                  key={course.id}
                  onPress={() => onSelectCourse(course.id)}
                  className={cn(
                    'h-9 items-center justify-center rounded-md border px-3',
                    selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                  )}>
                  <Text
                    className={cn(
                      'font-geist-medium text-xs',
                      selected ? 'text-primary-foreground' : 'text-foreground'
                    )}>
                    {course.code ?? course.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <View className="gap-1.5">
        <Text variant="small">Day</Text>
        <View className="flex-row flex-wrap gap-1.5">
          {activeDays.map((day) => {
            const selected = day === dayOfWeek;
            return (
              <Pressable
                key={day}
                onPress={() => onSelectDay(day)}
                className={cn(
                  'h-8 min-w-[44px] items-center justify-center rounded-md border px-2',
                  selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-geist-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {DAY_NAMES_SHORT[day]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View className="gap-1.5">
        <Text variant="small">Start slot</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-1.5">
            {slots.map((slot) => {
              const selected = slot.index === startSlot;
              return (
                <Pressable
                  key={slot.index}
                  onPress={() => onSelectSlot(slot.index)}
                  className={cn(
                    'h-8 items-center justify-center rounded-md border px-2.5',
                    selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                  )}>
                  <Text
                    className={cn(
                      'font-geist-medium text-xs',
                      selected ? 'text-primary-foreground' : 'text-muted-foreground'
                    )}>
                    {formatClockTime12(slot.startTime)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </>
  );
}

/** Compact inline course creator shown inside RoutineEntryModal when the semester has no courses yet. */
export function QuickCoursePrompt({
  onCancel,
  onCreateCourse,
  onCreated,
}: {
  onCancel: () => void;
  onCreateCourse: (input: Omit<CreateCourseInput, 'semesterId'>) => CourseRecord | null;
  onCreated: (course: CourseRecord) => void;
}) {
  const [name, setName] = React.useState('');
  const [code, setCode] = React.useState('');
  const [type, setType] = React.useState<CourseType>('theory');
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a course name first.');
      return;
    }
    const created = onCreateCourse({
      name: trimmed,
      code: code.trim() || null,
      type,
      credit: type === 'lab' ? 1.5 : 3.0,
    });
    if (created) {
      onCreated(created);
    }
  };

  return (
    <View className="gap-3.5">
      <Text variant="muted" className="text-xs">
        Add a course to this semester first before scheduling a class.
      </Text>
      <Input
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError(null);
        }}
        placeholder="Course name (e.g., Data Structures)"
      />
      <Input
        value={code}
        onChangeText={setCode}
        placeholder="Short code (optional, e.g., CSE 2207)"
      />
      <View className="flex-row gap-2">
        {(['theory', 'lab'] as const).map((opt) => (
          <Pressable
            key={opt}
            onPress={() => setType(opt)}
            className={cn(
              'h-9 flex-1 items-center justify-center rounded-md border',
              type === opt ? 'border-foreground bg-primary' : 'border-border bg-background'
            )}>
            <Text
              className={cn(
                'font-geist-medium text-xs capitalize',
                type === opt ? 'text-primary-foreground' : 'text-muted-foreground'
              )}>
              {opt}
            </Text>
          </Pressable>
        ))}
      </View>
      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}
      <View className="flex-row justify-end gap-2">
        <Button variant="ghost" onPress={onCancel}>
          <Text>Cancel</Text>
        </Button>
        <Button onPress={handleSubmit}>
          <Text>Add course</Text>
        </Button>
      </View>
    </View>
  );
}

/** Overlayed dialog listing stacked entries in a cell so the user can pick one to edit/delete. */
export function StackedEntriesModal({
  entries,
  onClose,
  onSelectEntry,
}: {
  entries: RoutineEntryWithCourse[] | null;
  onClose: () => void;
  onSelectEntry: (entry: RoutineEntryWithCourse) => void;
}) {
  return (
    <FormDialog open={entries !== null} onClose={onClose} title="Stacked Classes">
      <View className="gap-2">
        {(entries ?? []).map((entry) => (
          <Pressable
            key={entry.id}
            onPress={() => {
              onClose();
              onSelectEntry(entry);
            }}
            className="rounded-xl border border-border bg-background px-3.5 py-3 active:bg-accent">
            <Text className="font-geist-semibold text-sm text-foreground">
              {entry.courseCode ? `${entry.courseCode} • ${entry.courseName}` : entry.courseName}
            </Text>
            <Text variant="muted" className="text-xs">
              {entry.room ? `Room ${entry.room} • ` : ''}
              {entry.spanSlots} {entry.spanSlots === 1 ? 'slot' : 'slots'}
            </Text>
          </Pressable>
        ))}
      </View>
    </FormDialog>
  );
}
