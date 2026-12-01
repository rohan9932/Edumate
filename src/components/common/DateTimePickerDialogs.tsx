import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import {
  formatLocalDate,
  formatClockTime12,
  formatMinutesAsHHMM,
  getMonthGridBounds,
  getTodayDateString,
  parseHHMMToMinutes,
  parseLocalDate,
} from '@/lib/dates';
import { cn } from '@/lib/utils';

const WEEKDAY_HEADERS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;
const MINUTE_PRESETS = [0, 15, 30, 45] as const;

function safeParseDate(dateStr: string): Date {
  try {
    return parseLocalDate(dateStr);
  } catch {
    return new Date();
  }
}

function getInitialMonth(value: string | null): { year: number; month0: number } {
  const base = value ? safeParseDate(value) : new Date();
  return { year: base.getFullYear(), month0: base.getMonth() };
}

function buildMonthWeeks(year: number, month0: number): (number | null)[][] {
  const { daysInMonth, firstWeekday } = getMonthGridBounds(year, month0);
  const cells: (number | null)[] = Array.from({ length: firstWeekday }, () => null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function CalendarDialogBody({
  value,
  allowClear,
  minimumDate,
  maximumDate,
  onSelect,
  onClear,
  onClose,
}: {
  value: string | null;
  allowClear: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  onSelect: (dateStr: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [{ year, month0 }, setView] = React.useState(() => getInitialMonth(value));
  const todayStr = getTodayDateString();
  const minStr = minimumDate ? formatLocalDate(minimumDate) : null;
  const maxStr = maximumDate ? formatLocalDate(maximumDate) : null;
  const weeks = React.useMemo(() => buildMonthWeeks(year, month0), [year, month0]);

  const shiftMonth = (delta: number) => {
    const next = new Date(year, month0 + delta, 1);
    setView({ year: next.getFullYear(), month0: next.getMonth() });
  };

  const todayDisabled =
    (minStr !== null && todayStr < minStr) || (maxStr !== null && todayStr > maxStr);

  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size="icon" accessibilityLabel="Previous month" onPress={() => shiftMonth(-1)}>
          <Icon as={ChevronLeft} size={18} className="text-foreground" />
        </Button>
        <Text className="font-geist-semibold text-base text-foreground">
          {MONTH_NAMES[month0]} {year}
        </Text>
        <Button variant="ghost" size="icon" accessibilityLabel="Next month" onPress={() => shiftMonth(1)}>
          <Icon as={ChevronRight} size={18} className="text-foreground" />
        </Button>
      </View>

      <View className="flex-row">
        {WEEKDAY_HEADERS.map((day) => (
          <View key={day} className="flex-1 items-center py-1">
            <Text className="font-geist-medium text-xs text-muted-foreground">{day}</Text>
          </View>
        ))}
      </View>

      <View className="gap-1">
        {weeks.map((week, wIdx) => (
          <View key={wIdx} className="flex-row gap-1">
            {week.map((day, dIdx) => {
              if (day === null) {
                return <View key={`empty-${wIdx}-${dIdx}`} className="h-10 flex-1" />;
              }
              const dateStr = formatLocalDate(new Date(year, month0, day));
              const isDisabled =
                (minStr !== null && dateStr < minStr) || (maxStr !== null && dateStr > maxStr);
              const isSelected = dateStr === value;
              const isToday = dateStr === todayStr;

              return (
                <Pressable
                  key={dateStr}
                  disabled={isDisabled}
                  onPress={() => onSelect(dateStr)}
                  accessibilityRole="button"
                  accessibilityLabel={dateStr}
                  accessibilityState={{ selected: isSelected, disabled: isDisabled }}
                  className={cn(
                    'h-10 flex-1 items-center justify-center rounded-lg',
                    isSelected && 'bg-primary',
                    !isSelected && isToday && 'border border-foreground/40 bg-secondary/60',
                    !isSelected && !isToday && 'active:bg-accent',
                    isDisabled && 'opacity-30'
                  )}>
                  <Text
                    className={cn(
                      'text-sm',
                      isSelected ? 'font-geist-semibold text-primary-foreground' : 'text-foreground',
                      !isSelected && isToday && 'font-geist-semibold'
                    )}>
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View className="flex-row items-center justify-between border-t border-border pt-3">
        <Button variant="outline" size="sm" disabled={todayDisabled} onPress={() => onSelect(todayStr)}>
          <Text>Today</Text>
        </Button>
        <View className="flex-row items-center gap-2">
          {allowClear && value ? (
            <Button variant="ghost" size="sm" onPress={onClear}>
              <Text>Clear</Text>
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" onPress={onClose}>
            <Text>Cancel</Text>
          </Button>
        </View>
      </View>
    </View>
  );
}

export function TimeDialogBody({
  value,
  onSelect,
  onClose,
}: {
  value: string | null;
  onSelect: (timeStr: string) => void;
  onClose: () => void;
}) {
  const initialMins = React.useMemo(() => {
    if (!value) return 9 * 60;
    try {
      return parseHHMMToMinutes(value);
    } catch {
      return 9 * 60;
    }
  }, [value]);

  const [hours, setHours] = React.useState(Math.floor(initialMins / 60));
  const [minutes, setMinutes] = React.useState(initialMins % 60);

  const stepHours = (delta: number) => setHours((prev) => (prev + delta + 24) % 24);
  const stepMinutes = (delta: number) => setMinutes((prev) => (prev + delta + 60) % 60);
  const formatted = formatMinutesAsHHMM(hours * 60 + minutes);

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-center gap-6 py-2">
        <View className="items-center gap-2">
          <Button variant="outline" size="icon" accessibilityLabel="Increase hour" onPress={() => stepHours(1)}>
            <Icon as={Plus} size={16} className="text-foreground" />
          </Button>
          <Text className="font-geist-bold text-3xl text-foreground">{hours % 12 || 12}</Text>
          <Button variant="outline" size="icon" accessibilityLabel="Decrease hour" onPress={() => stepHours(-1)}>
            <Icon as={Minus} size={16} className="text-foreground" />
          </Button>
        </View>

        <Text className="font-geist-bold text-3xl text-muted-foreground">:</Text>

        <View className="items-center gap-2">
          <Button variant="outline" size="icon" accessibilityLabel="Increase minute" onPress={() => stepMinutes(5)}>
            <Icon as={Plus} size={16} className="text-foreground" />
          </Button>
          <Text className="font-geist-bold text-3xl text-foreground">{String(minutes).padStart(2, '0')}</Text>
          <Button variant="outline" size="icon" accessibilityLabel="Decrease minute" onPress={() => stepMinutes(-5)}>
            <Icon as={Minus} size={16} className="text-foreground" />
          </Button>
        </View>
      </View>

      <View className="flex-row justify-center gap-2">
        {(['AM', 'PM'] as const).map((period) => (
          <Button key={period} variant={(hours < 12 ? 'AM' : 'PM') === period ? 'default' : 'outline'} size="sm" accessibilityState={{ selected: (hours < 12 ? 'AM' : 'PM') === period }} onPress={() => setHours((current) => current % 12 + (period === 'PM' ? 12 : 0))}>
            <Text>{period}</Text>
          </Button>
        ))}
      </View>

      <View className="flex-row gap-2">
        {MINUTE_PRESETS.map((preset) => {
          const selected = minutes === preset;
          return (
            <Pressable
              key={preset}
              onPress={() => setMinutes(preset)}
              className={cn(
                'h-8 flex-1 items-center justify-center rounded-md border',
                selected ? 'border-primary bg-primary' : 'border-border bg-secondary/40'
              )}>
              <Text
                className={cn(
                  'font-geist-medium text-xs',
                  selected ? 'text-primary-foreground' : 'text-foreground'
                )}>
                :{String(preset).padStart(2, '0')}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View className="flex-row justify-end gap-2 border-t border-border pt-3">
        <Button variant="ghost" size="sm" onPress={onClose}>
          <Text>Cancel</Text>
        </Button>
        <Button size="sm" onPress={() => onSelect(formatted)}>
          <Text>Set {formatClockTime12(formatted)}</Text>
        </Button>
      </View>
    </View>
  );
}
