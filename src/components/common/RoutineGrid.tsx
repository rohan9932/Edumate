import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import type { RoutineEntryWithCourse } from '@/db/repositories/routine';
import { formatClockTime12 } from '@/lib/dates';
import { DAY_NAMES_SHORT, entriesOverlap, type RoutineSlot } from '@/lib/routine';
import { cn } from '@/lib/utils';

const DAY_COL_WIDTH = 52;
const SLOT_WIDTH = 94;
const HEADER_HEIGHT = 44;
const ROW_HEIGHT = 76;
const STACKED_ROW_HEIGHT = 96;

function dayHasStackedEntries(dayEntries: RoutineEntryWithCourse[]): boolean {
  return dayEntries.some((entry) =>
    dayEntries.some((other) => other.id !== entry.id && entriesOverlap(entry, other))
  );
}

export type RoutineViewMode = 'vertical' | 'horizontal';

interface RoutineGridProps {
  slots: RoutineSlot[];
  activeDays: number[];
  entries: RoutineEntryWithCourse[];
  readOnly?: boolean;
  showCourseTitle?: boolean;
  onPressEmptyCell?: (dayOfWeek: number, slotIndex: number) => void;
  onPressEntry?: (entry: RoutineEntryWithCourse) => void;
  onPressStackedCell?: (entries: RoutineEntryWithCourse[]) => void;
}

/** Horizontal-scrolling weekly timetable grid with fixed day column and time header. */
export function RoutineGrid({
  slots,
  activeDays,
  entries,
  readOnly = false,
  showCourseTitle = false,
  onPressEmptyCell,
  onPressEntry,
  onPressStackedCell,
}: RoutineGridProps) {
  const totalWidth = slots.length * SLOT_WIDTH;

  return (
    <View className="overflow-hidden rounded-xl border border-border bg-card">
      <View className="flex-row">
        {/* Fixed left day column */}
        <View style={{ width: DAY_COL_WIDTH }} className="border-r border-border bg-muted/40">
          <View
            style={{ height: HEADER_HEIGHT }}
            className="items-center justify-center border-b border-border">
            <Text className="font-medium text-[11px] text-muted-foreground">Day</Text>
          </View>
          {activeDays.map((day) => {
            const dayEntries = entries.filter((entry) => entry.dayOfWeek === day);
            const rowHeight = dayHasStackedEntries(dayEntries) ? STACKED_ROW_HEIGHT : ROW_HEIGHT;
            return (
              <View
                key={day}
                style={{ height: rowHeight }}
                className="items-center justify-center border-b border-border last:border-b-0">
                <Text className="font-semibold text-xs text-foreground">
                  {DAY_NAMES_SHORT[day]}
                </Text>
              </View>
            );
          })}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ width: totalWidth }}>
            {/* Fixed top time header */}
            <View
              style={{ height: HEADER_HEIGHT }}
              className="flex-row border-b border-border bg-muted/40">
              {slots.map((slot) => (
                <View
                  key={slot.index}
                  style={{ width: SLOT_WIDTH }}
                  className="items-center justify-center border-r border-border px-0.5 last:border-r-0">
                  <Text className="font-semibold text-xs text-foreground" numberOfLines={1}>
                    {formatClockTime12(slot.startTime)}
                  </Text>
                  <Text className="text-[10px] text-muted-foreground" numberOfLines={1}>
                    {formatClockTime12(slot.endTime)}
                  </Text>
                </View>
              ))}
            </View>

            {/* Day rows */}
            {activeDays.map((day) => {
              const dayEntries = entries.filter((entry) => entry.dayOfWeek === day);
              const rowHeight = dayHasStackedEntries(dayEntries) ? STACKED_ROW_HEIGHT : ROW_HEIGHT;
              return (
                <View
                  key={day}
                  style={{ height: rowHeight }}
                  className="relative flex-row border-b border-border last:border-b-0">
                  {slots.map((slot) => (
                    <Pressable
                      key={slot.index}
                      disabled={readOnly}
                      onPress={() => onPressEmptyCell?.(day, slot.index)}
                      accessibilityRole={readOnly ? undefined : 'button'}
                      accessibilityLabel={`${DAY_NAMES_SHORT[day]} ${formatClockTime12(slot.startTime)}`}
                      style={{ width: SLOT_WIDTH, height: rowHeight }}
                      className={cn(
                        'border-r border-border last:border-r-0',
                        !readOnly && 'active:bg-accent/40'
                      )}
                    />
                  ))}

                  {dayEntries.map((entry) => {
                    const overlapping = dayEntries.filter((other) => entriesOverlap(entry, other));
                    const isStacked = overlapping.length > 1;
                    const isLab = entry.courseType === 'lab';
                    const top = isStacked ? (entry.stackOrder === 1 ? rowHeight / 2 + 1 : 2) : 3;
                    const height = isStacked ? rowHeight / 2 - 3 : rowHeight - 6;
                    const left = entry.startSlot * SLOT_WIDTH + 3;
                    const width = entry.spanSlots * SLOT_WIDTH - 6;
                    const primaryLabel = showCourseTitle
                      ? entry.courseName
                      : entry.courseCode?.trim() || entry.courseName;
                    const secondaryLabel = showCourseTitle
                      ? entry.room
                      : entry.room || (entry.courseCode?.trim() ? entry.courseName : '');

                    return (
                      <Pressable
                        key={entry.id}
                        disabled={readOnly}
                        onPress={() => {
                          if (isStacked && onPressStackedCell) {
                            onPressStackedCell(overlapping);
                            return;
                          }
                          onPressEntry?.(entry);
                        }}
                        accessibilityRole={readOnly ? undefined : 'button'}
                        accessibilityLabel={`${primaryLabel} ${entry.room}`}
                        style={{ position: 'absolute', top, left, width, height }}
                        className={cn(
                          'justify-center rounded-lg px-2',
                          isLab
                            ? 'border border-dashed border-foreground/40 border-l-2 border-l-muted-foreground bg-background'
                            : 'border border-border border-l-4 border-l-foreground bg-secondary',
                          !readOnly && 'active:opacity-80'
                        )}>
                        <Text className="font-semibold text-[11px] text-foreground" numberOfLines={1}>
                          {primaryLabel}
                        </Text>
                        {secondaryLabel ? (
                          <Text className="text-[10px] text-muted-foreground" numberOfLines={1}>
                            {secondaryLabel}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
