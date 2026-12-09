import * as React from 'react';
import { View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { FormDialog } from '@/components/common/FormDialog';
import {
  QuickCoursePrompt,
  RoutineCourseSelector,
} from '@/components/routine/RoutineEntryHelpers';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { CourseRecord, CreateCourseInput } from '@/db/repositories/courses';
import type { RoutineEntryWithCourse, SaveRoutineEntryInput } from '@/db/repositories/routine';
import {
  checkEntryPlacement,
  DEFAULT_LAB_SPAN_SLOTS,
  entriesOverlap,
  resolveCourseSpanSlots,
  type RoutineSlot,
} from '@/lib/routine';

interface RoutineEntryModalProps {
  open: boolean;
  courses: CourseRecord[];
  slots: RoutineSlot[];
  activeDays: number[];
  labSpanSlots?: number;
  existingEntries: RoutineEntryWithCourse[];
  initialEntry?: RoutineEntryWithCourse | null;
  initialDay?: number;
  initialSlot?: number;
  onClose: () => void;
  onSave: (input: Omit<SaveRoutineEntryInput, 'semesterId'>, editId?: number) => void;
  onDelete?: (id: number) => void;
  onStackNew?: (day: number, slot: number) => void;
  onQuickCreateCourse: (input: Omit<CreateCourseInput, 'semesterId'>) => CourseRecord | null;
}

function RoutineEntryFormBody({
  courses,
  slots,
  activeDays,
  labSpanSlots = DEFAULT_LAB_SPAN_SLOTS,
  existingEntries,
  initialEntry,
  initialDay,
  initialSlot,
  onClose,
  onSave,
  onDelete,
  onStackNew,
  onQuickCreateCourse,
}: Omit<RoutineEntryModalProps, 'open'>) {
  const [courseId, setCourseId] = React.useState<number | null>(
    initialEntry?.courseId ?? courses[0]?.id ?? null
  );
  const dayOfWeek = initialEntry?.dayOfWeek ?? initialDay ?? activeDays[0] ?? 0;
  const startSlot = initialEntry?.startSlot ?? initialSlot ?? 0;
  const [room, setRoom] = React.useState(initialEntry?.room ?? '');
  const [addingCourse, setAddingCourse] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pendingStack, setPendingStack] = React.useState<{
    input: Omit<SaveRoutineEntryInput, 'semesterId'>;
  } | null>(null);

  if (courses.length === 0 || addingCourse) {
    return (
      <QuickCoursePrompt
        description={
          courses.length === 0
            ? 'Add a course to this semester first before scheduling a class.'
            : 'Add a new course to this semester.'
        }
        onCancel={courses.length === 0 ? onClose : () => setAddingCourse(false)}
        onCreateCourse={onQuickCreateCourse}
        onCreated={(created) => {
          setCourseId(created.id);
          setAddingCourse(false);
          setError(null);
        }}
      />
    );
  }

  const handleSave = () => {
    const selectedCourse = courses.find((c) => c.id === courseId);
    if (!courseId || !selectedCourse) {
      setError('Select a course.');
      return;
    }
    const spanSlots =
      initialEntry && initialEntry.courseId === courseId
        ? initialEntry.spanSlots
        : resolveCourseSpanSlots(selectedCourse.type, labSpanSlots, startSlot, slots.length);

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
      <RoutineCourseSelector
        courses={courses}
        courseId={courseId}
        onSelectCourse={(id) => {
          setCourseId(id);
          if (error) setError(null);
        }}
        onAddCourse={() => setAddingCourse(true)}
      />

      <View className="gap-1.5">
        <Text variant="small">Room</Text>
        <Input value={room} onChangeText={setRoom} placeholder="e.g., R-302" />
      </View>

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      <View className="flex-row items-center justify-between pt-1">
        <View className="flex-row items-center gap-1">
          {initialEntry && onDelete ? (
            <Button
              variant="ghost"
              size="sm"
              onPress={() => {
                onDelete(initialEntry.id);
                onClose();
              }}>
              <Text className="text-xs text-destructive">Delete</Text>
            </Button>
          ) : null}
          {initialEntry &&
          onStackNew &&
          existingEntries.filter((e) => entriesOverlap(e, initialEntry)).length < 2 ? (
            <Button
              variant="outline"
              size="sm"
              onPress={() => onStackNew(initialEntry.dayOfWeek, initialEntry.startSlot)}>
              <Text className="text-xs">Stack</Text>
            </Button>
          ) : null}
        </View>
        <View className="flex-row gap-2">
          <Button variant="ghost" size="sm" onPress={onClose}>
            <Text className="text-xs">Cancel</Text>
          </Button>
          <Button size="sm" onPress={handleSave}>
            <Text className="text-xs">{initialEntry ? 'Save' : 'Add'}</Text>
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
          labSpanSlots={props.labSpanSlots}
          existingEntries={props.existingEntries}
          initialEntry={props.initialEntry}
          initialDay={props.initialDay}
          initialSlot={props.initialSlot}
          onClose={props.onClose}
          onSave={props.onSave}
          onDelete={props.onDelete}
          onStackNew={props.onStackNew}
          onQuickCreateCourse={props.onQuickCreateCourse}
        />
      ) : null}
    </FormDialog>
  );
}
