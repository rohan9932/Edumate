import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '@/components/ui/text';
import type { RoutineEntryWithCourse } from '@/db/repositories/routine';
import { formatClockTime12, parseHHMMToMinutes } from '@/lib/dates';
import { DAY_NAMES_SHORT, entriesOverlap, type RoutineSlot } from '@/lib/routine';
import { cn } from '@/lib/utils';

const SLOT_HEIGHT = 72;
const TIME_GUTTER_WIDTH = 64;

interface RoutineDailyViewProps {
  slots: RoutineSlot[];
  activeDays: number[];
  entries: RoutineEntryWithCourse[];
  showCourseTitle?: boolean;
  onPressEmptyCell?: (dayOfWeek: number, slotIndex: number) => void;
  onPressEntry?: (entry: RoutineEntryWithCourse) => void;
}

/** Google Calendar-style vertical timeline for a single selected day. */
export function RoutineDailyView({
  slots,
  activeDays,
  entries,
  showCourseTitle = false,
  onPressEmptyCell,
  onPressEntry,
}: RoutineDailyViewProps) {
  const todayDow = new Date().getDay();
  const initialDay = activeDays.includes(todayDow) ? todayDow : (activeDays[0] ?? 0);
  const [selectedDay, setSelectedDay] = React.useState(initialDay);

  const effectiveDay = activeDays.includes(selectedDay) ? selectedDay : (activeDays[0] ?? 0);
  const dayEntries = React.useMemo(
    () => entries.filter((entry) => entry.dayOfWeek === effectiveDay),
    [entries, effectiveDay]
  );

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const firstSlot = slots[0];
  const lastSlot = slots[slots.length - 1];
  const startMin = firstSlot ? parseHHMMToMinutes(firstSlot.startTime) : 0;
  const endMin = lastSlot ? parseHHMMToMinutes(lastSlot.endTime) : 0;
  const totalHeight = slots.length * SLOT_HEIGHT;
  const showNowLine =
    effectiveDay === todayDow &&
    slots.length > 0 &&
    endMin > startMin &&
    nowMinutes >= startMin &&
    nowMinutes <= endMin;
  const nowTop = showNowLine ? ((nowMinutes - startMin) / (endMin - startMin)) * totalHeight : 0;

  return (
    <View className="flex-1">
      {/* Day selector strip */}
      <View className="gap-2 pb-2 pt-1">
        <View className="flex-row items-center justify-between">
          {effectiveDay === todayDow ? (
            <View className="rounded-full border border-border bg-secondary px-2 py-0.5">
              <Text className="font-medium text-[11px] text-foreground">Today</Text>
            </View>
          ) : null}
        </View>

        <View className="flex-row gap-1.5">
          {activeDays.map((day) => {
            const selected = day === effectiveDay;
            const isToday = day === todayDow;
            return (
              <Pressable
                key={day}
                onPress={() => setSelectedDay(day)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                className={cn(
                  'h-9 flex-1 items-center justify-center rounded-lg border',
                  selected
                    ? 'border-foreground bg-primary'
                    : isToday
                      ? 'border-foreground/40 bg-secondary'
                      : 'border-border bg-card'
                )}>
                <Text
                  className={cn(
                    'font-medium text-xs',
                    selected ? 'text-primary-foreground' : 'text-foreground'
                  )}>
                  {DAY_NAMES_SHORT[day]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Scrollable vertical timeline */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="flex-row overflow-hidden rounded-xl border border-border bg-card">
          {/* Left time gutter */}
          <View style={{ width: TIME_GUTTER_WIDTH }} className="border-r border-border bg-muted/30">
            {slots.map((slot, index) => (
              <View
                key={slot.index}
                style={{ height: SLOT_HEIGHT }}
                className={cn(
                  'items-end justify-start pr-2 pt-1.5',
                  index > 0 && 'border-t border-border/60'
                )}>
                <Text className="font-medium text-[11px] text-muted-foreground">
                  {formatClockTime12(slot.startTime)}
                </Text>
              </View>
            ))}
          </View>

          {/* Right event canvas */}
          <View style={{ height: totalHeight }} className="relative flex-1">
            {slots.map((slot, index) => (
              <Pressable
                key={slot.index}
                onPress={() => onPressEmptyCell?.(effectiveDay, slot.index)}
                accessibilityRole="button"
                accessibilityLabel={`${DAY_NAMES_SHORT[effectiveDay]} ${formatClockTime12(slot.startTime)}`}
                style={{ height: SLOT_HEIGHT }}
                className={cn(
                  'active:bg-accent/40',
                  index > 0 && 'border-t border-border/60'
                )}
              />
            ))}

            {dayEntries.map((entry) => {
              const overlapping = dayEntries.filter((other) => entriesOverlap(entry, other));
              const isStacked = overlapping.length > 1;
              const isLab = entry.courseType === 'lab';
              const top = entry.startSlot * SLOT_HEIGHT + 2;
              const height = entry.spanSlots * SLOT_HEIGHT - 4;
              const primaryLabel = showCourseTitle
                ? entry.courseName
                : entry.courseCode?.trim() || entry.courseName;
              const room = entry.room?.trim() ?? '';

              return (
                <Pressable
                  key={entry.id}
                  onPress={() => onPressEntry?.(entry)}
                  accessibilityRole="button"
                  accessibilityLabel={room ? `${primaryLabel} ${room}` : primaryLabel}
                  style={{
                    position: 'absolute',
                    top,
                    height,
                    left: isStacked ? (entry.stackOrder === 1 ? '50%' : 4) : 4,
                    right: isStacked ? (entry.stackOrder === 1 ? 4 : '50%') : 4,
                    marginLeft: isStacked && entry.stackOrder === 1 ? 2 : 0,
                    marginRight: isStacked && entry.stackOrder === 0 ? 2 : 0,
                  }}
                  className={cn(
                    'justify-start rounded-lg px-2.5 py-1.5 active:opacity-80',
                    isLab
                      ? 'border border-dashed border-foreground/40 border-l-2 border-l-muted-foreground bg-background'
                      : 'border border-border border-l-4 border-l-foreground bg-secondary'
                  )}>
                  <Text className="font-semibold text-xs text-foreground" numberOfLines={1}>
                    {primaryLabel}
                  </Text>
                  {room ? (
                    <Text className="mt-0.5 text-[11px] text-muted-foreground" numberOfLines={1}>
                      {room}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}

            {showNowLine ? (
              <View
                pointerEvents="none"
                style={{ position: 'absolute', top: nowTop, left: -4, right: 0 }}
                className="flex-row items-center">
                <View className="h-2 w-2 rounded-full bg-foreground" />
                <View className="h-[1.5px] flex-1 bg-foreground" />
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

