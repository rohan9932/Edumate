import * as React from 'react';
import { Pressable, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { FormDialog } from '@/components/common/FormDialog';
import {
  QuickCoursePrompt,
  RoutineEntrySelectors,
} from '@/components/routine/RoutineEntryHelpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { CourseRecord, CreateCourseInput } from '@/db/repositories/courses';
import type { RoutineEntryWithCourse, SaveRoutineEntryInput } from '@/db/repositories/routine';
import { checkEntryPlacement, type RoutineSlot } from '@/lib/routine';
import { cn } from '@/lib/utils';

interface RoutineEntryModalProps {
  open: boolean;
  courses: CourseRecord[];
  slots: RoutineSlot[];
  activeDays: number[];
  existingEntries: RoutineEntryWithCourse[];
  initialEntry?: RoutineEntryWithCourse | null;
  initialDay?: number;
  initialSlot?: number;
  onClose: () => void;
  onSave: (input: Omit<SaveRoutineEntryInput, 'semesterId'>, editId?: number) => void;
  onDelete?: (id: number) => void;
  onQuickCreateCourse: (input: Omit<CreateCourseInput, 'semesterId'>) => CourseRecord | null;
}

function RoutineEntryFormBody({
  courses,
  slots,
  activeDays,
  existingEntries,
  initialEntry,
  initialDay,
  initialSlot,
  onClose,
  onSave,
  onDelete,
  onQuickCreateCourse,
}: Omit<RoutineEntryModalProps, 'open'>) {
  const [courseId, setCourseId] = React.useState<number | null>(
    initialEntry?.courseId ?? courses[0]?.id ?? null
  );
  const [dayOfWeek, setDayOfWeek] = React.useState<number>(
    initialEntry?.dayOfWeek ?? initialDay ?? activeDays[0] ?? 0
  );
  const [startSlot, setStartSlot] = React.useState<number>(
    initialEntry?.startSlot ?? initialSlot ?? 0
  );
  const [spanSlots, setSpanSlots] = React.useState<number>(initialEntry?.spanSlots ?? 1);
  const [room, setRoom] = React.useState(initialEntry?.room ?? '');
  const [error, setError] = React.useState<string | null>(null);
  const [pendingStack, setPendingStack] = React.useState<{
    input: Omit<SaveRoutineEntryInput, 'semesterId'>;
  } | null>(null);

  if (courses.length === 0) {
    return (
      <QuickCoursePrompt
        onCancel={onClose}
        onCreateCourse={onQuickCreateCourse}
        onCreated={(created) => {
          setCourseId(created.id);
          setError(null);
        }}
      />
    );
  }

  const handleSave = () => {
    if (!courseId) {
      setError('Select a course.');
      return;
    }
    const placement = checkEntryPlacement(
      { id: initialEntry?.id, dayOfWeek, startSlot, spanSlots },
      existingEntries,
      slots.length,
      activeDays
    );
    if (!placement.ok) {
      setError(placement.reason);
      return;
    }

    const input: Omit<SaveRoutineEntryInput, 'semesterId'> = {
      courseId,
      dayOfWeek,
      startSlot,
      spanSlots,
      room: room.trim(),
      stackOrder: placement.stackOrder,
    };

    if (placement.hasOverlap) {
      setPendingStack({ input });
      return;
    }

    onSave(input, initialEntry?.id);
    onClose();
  };

  return (
    <View className="gap-3.5">
      <RoutineEntrySelectors
        courses={courses}
        courseId={courseId}
        onSelectCourse={(id) => {
          setCourseId(id);
          if (error) setError(null);
        }}
        activeDays={activeDays}
        dayOfWeek={dayOfWeek}
        onSelectDay={setDayOfWeek}
        slots={slots}
        startSlot={startSlot}
        onSelectSlot={(slotIndex) => {
          setStartSlot(slotIndex);
          if (error) setError(null);
        }}
      />

      <View className="flex-row gap-2.5">
        <View className="flex-1 gap-1.5">
          <Text variant="small">Consecutive slots</Text>
          <View className="flex-row gap-1.5">
            {[1, 2, 3, 4].map((span) => {
              const selected = span === spanSlots;
              return (
                <Pressable
                  key={span}
                  onPress={() => {
                    setSpanSlots(span);
                    if (error) setError(null);
                  }}
                  className={cn(
                    'h-9 flex-1 items-center justify-center rounded-md border',
                    selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                  )}>
                  <Text
                    className={cn(
                      'font-geist-medium text-xs',
                      selected ? 'text-primary-foreground' : 'text-muted-foreground'
                    )}>
                    {span}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View className="flex-1 gap-1.5">
          <Text variant="small">Room</Text>
          <Input value={room} onChangeText={setRoom} placeholder="e.g., R-302" />
        </View>
      </View>

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      <View className="flex-row items-center justify-between pt-1">
        {initialEntry && onDelete ? (
          <Button
            variant="ghost"
            onPress={() => {
              onDelete(initialEntry.id);
              onClose();
            }}>
            <Text className="text-destructive">Delete</Text>
          </Button>
        ) : (
          <View />
        )}
        <View className="flex-row gap-2">
          <Button variant="ghost" onPress={onClose}>
            <Text>Cancel</Text>
          </Button>
          <Button onPress={handleSave}>
            <Text>{initialEntry ? 'Save' : 'Add class'}</Text>
          </Button>
        </View>
      </View>

      <ConfirmModal
        open={pendingStack !== null}
        title="Stack overlapping class?"
        description="This time slot already has a class. Stack this class in the same slot?"
        confirmLabel="Stack"
        onConfirm={() => {
          if (!pendingStack) return;
          const payload = pendingStack.input;
          setPendingStack(null);
          onSave(payload, initialEntry?.id);
          onClose();
        }}
        onCancel={() => setPendingStack(null)}
      />
    </View>
  );
}

/** Overlayed dialog modal for adding or editing a routine class entry. */
export function RoutineEntryModal(props: RoutineEntryModalProps) {
  return (
    <FormDialog
      open={props.open}
      onClose={props.onClose}
      title={props.initialEntry ? 'Edit Class' : 'Add Class'}>
      {props.open ? (
        <RoutineEntryFormBody
          key={
            props.initialEntry
              ? `edit-${props.initialEntry.id}`
              : `new-${props.initialDay ?? 0}-${props.initialSlot ?? 0}`
          }
          courses={props.courses}
          slots={props.slots}
          activeDays={props.activeDays}
          existingEntries={props.existingEntries}
          initialEntry={props.initialEntry}
          initialDay={props.initialDay}
          initialSlot={props.initialSlot}
          onClose={props.onClose}
          onSave={props.onSave}
          onDelete={props.onDelete}
          onQuickCreateCourse={props.onQuickCreateCourse}
        />
      ) : null}
    </FormDialog>
  );
}
