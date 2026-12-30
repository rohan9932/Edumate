import * as React from 'react';
import { Pressable, View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { RoutineEntryWithCourse, RoutineSettingsRecord } from '@/db/repositories/routine';
import {
  computeFixedWindowSlotCount,
  DAY_NAMES_SHORT,
  DEFAULT_ACTIVE_DAYS,
  DEFAULT_LAB_SPAN_SLOTS,
  findOutOfBoundsEntryIds,
  parseActiveDays,
  ROUTINE_START_TIME,
} from '@/lib/routine';
import { cn } from '@/lib/utils';

interface RoutineSetupFormProps {
  hasSemester: boolean;
  initialSettings?: RoutineSettingsRecord | null;
  existingEntries?: RoutineEntryWithCourse[];
  hideActions?: boolean;
  submitRef?: React.MutableRefObject<(() => void) | null>;
  onSave: (payload: {
    semesterName?: string;
    slotCount: number;
    slotDurationMin: number;
    labSpanSlots: number;
    startTime: string;
    activeDays: number[];
    pruneEntryIds?: number[];
  }) => void;
}

/** Form for fixed 8:00 AM–6:00 PM routine setup (slot duration, lab slot span, and active days). */
export function RoutineSetupForm({
  hasSemester,
  initialSettings,
  existingEntries = [],
  hideActions = false,
  submitRef,
  onSave,
}: RoutineSetupFormProps) {
  const [semesterName, setSemesterName] = React.useState('');
  const [durationText, setDurationText] = React.useState(
    String(initialSettings?.slotDurationMin ?? 50)
  );
  const [labSpanText, setLabSpanText] = React.useState(
    String(initialSettings?.labSpanSlots ?? DEFAULT_LAB_SPAN_SLOTS)
  );
  const [activeDays, setActiveDays] = React.useState<number[]>(() =>
    initialSettings ? parseActiveDays(initialSettings.activeDays) : [...DEFAULT_ACTIVE_DAYS]
  );
  const [error, setError] = React.useState<string | null>(null);
  const [pendingPrune, setPendingPrune] = React.useState<{
    slotCount: number;
    slotDurationMin: number;
    labSpanSlots: number;
    startTime: string;
    activeDays: number[];
    pruneEntryIds: number[];
  } | null>(null);

  const parsedDuration = Number.parseInt(durationText.trim(), 10);
  const previewSlots =
    Number.isInteger(parsedDuration) && parsedDuration >= 30 && parsedDuration <= 240
      ? computeFixedWindowSlotCount(parsedDuration)
      : null;

  const toggleDay = (day: number) => {
    setActiveDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
    if (error) setError(null);
  };

  const handleSubmit = () => {
    const cleanSem = semesterName.trim();
    if (!hasSemester && !cleanSem) {
      setError('Semester name is required.');
      return;
    }
    const slotDurationMin = Number.parseInt(durationText.trim(), 10);
    if (!Number.isInteger(slotDurationMin) || slotDurationMin < 30 || slotDurationMin > 240) {
      setError('Class slot duration must be between 30 and 240 minutes.');
      return;
    }
    const labSpanSlots = Number.parseInt(labSpanText.trim(), 10);
    if (!Number.isInteger(labSpanSlots) || labSpanSlots < 1 || labSpanSlots > 6) {
      setError('Lab slots must be a whole number between 1 and 6.');
      return;
    }
    if (activeDays.length === 0) {
      setError('Select at least one active day.');
      return;
    }

    const slotCount = computeFixedWindowSlotCount(slotDurationMin);
    const pruneEntryIds = initialSettings
      ? findOutOfBoundsEntryIds(existingEntries, slotCount, activeDays)
      : [];

    if (pruneEntryIds.length > 0) {
      setPendingPrune({
        slotCount,
        slotDurationMin,
        labSpanSlots,
        startTime: ROUTINE_START_TIME,
        activeDays,
        pruneEntryIds,
      });
      return;
    }

    onSave({
      semesterName: hasSemester ? undefined : cleanSem,
      slotCount,
      slotDurationMin,
      labSpanSlots,
      startTime: ROUTINE_START_TIME,
      activeDays,
    });
  };

  React.useEffect(() => {
    if (!submitRef) return;
    submitRef.current = handleSubmit;
    return () => {
      submitRef.current = null;
    };
  });

  return (
    <View className="gap-4">
      {!hasSemester ? (
        <View className="gap-1.5">
          <Text variant="small">Semester name *</Text>
          <Input
            value={semesterName}
            onChangeText={(text) => {
              setSemesterName(text);
              if (error) setError(null);
            }}
            placeholder="e.g., Fall 2026"
          />
        </View>
      ) : null}

      <View className="flex-row gap-2.5">
        <View className="flex-1 gap-1.5">
          <Text variant="small">Minutes per slot *</Text>
          <Input
            value={durationText}
            onChangeText={(text) => {
              setDurationText(text);
              if (error) setError(null);
            }}
            keyboardType="number-pad"
            placeholder="50"
          />
        </View>
        <View className="flex-1 gap-1.5">
          <Text variant="small">Lab slots (theory) *</Text>
          <Input
            value={labSpanText}
            onChangeText={(text) => {
              setLabSpanText(text);
              if (error) setError(null);
            }}
            keyboardType="number-pad"
            placeholder="3"
          />
        </View>
      </View>

      <Text variant="muted" className="text-xs">
        {previewSlots
          ? `Fixed 8:00 AM – 6:00 PM • ${previewSlots} slots (${parsedDuration} min each)`
          : 'Fixed schedule window: 8:00 AM – 6:00 PM'}
      </Text>

      <View className="gap-1.5">
        <Text variant="small">Active days</Text>
        <View className="flex-row flex-wrap gap-1.5">
          {DAY_NAMES_SHORT.map((label, dayIndex) => {
            const selected = activeDays.includes(dayIndex);
            return (
              <Pressable
                key={label}
                onPress={() => toggleDay(dayIndex)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 min-w-[44px] items-center justify-center rounded-md border px-2',
                  selected ? 'border-foreground bg-primary' : 'border-border bg-background'
                )}>
                <Text
                  className={cn(
                    'font-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {error ? <Text className="text-xs text-destructive">{error}</Text> : null}

      {!hideActions ? (
        <View className="flex-row justify-end gap-2 pt-1">
          <Button size="sm" onPress={handleSubmit}>
            <Text>Save routine</Text>
          </Button>
        </View>
      ) : null}

      <ConfirmModal
        open={pendingPrune !== null}
        title="Remove out-of-bounds classes?"
        description={
          pendingPrune
            ? `${pendingPrune.pruneEntryIds.length} scheduled ${pendingPrune.pruneEntryIds.length === 1 ? 'class falls' : 'classes fall'} outside the new slots or active days and will be removed.`
            : ''
        }
        confirmLabel="Update"
        destructive
        onConfirm={() => {
          if (!pendingPrune) return;
          const payload = pendingPrune;
          setPendingPrune(null);
          onSave(payload);
        }}
        onCancel={() => setPendingPrune(null)}
      />
    </View>
  );
}
