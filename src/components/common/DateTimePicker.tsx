import RNDateTimePicker, {
  type DateTimePickerChangeEvent,
} from '@react-native-community/datetimepicker';
import { Calendar, Clock, X } from 'lucide-react-native';
import * as React from 'react';
import { Platform, Pressable, View } from 'react-native';

import { BottomSheet } from '@/components/common/BottomSheet';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useThemePreference } from '@/hooks/useThemePreference';
import {
  formatLocalDate,
  formatMinutesAsHHMM,
  parseHHMMToMinutes,
  parseLocalDate,
} from '@/lib/dates';
import { cn } from '@/lib/utils';

interface DateTimePickerProps {
  mode: 'date' | 'time';
  value: string | null;
  onChange: (next: string | null) => void;
  label?: string;
  placeholder?: string;
  allowClear?: boolean;
  minimumDate?: Date;
  maximumDate?: Date;
  disabled?: boolean;
  className?: string;
}

function toPickerDate(mode: 'date' | 'time', value: string | null): Date {
  if (mode === 'date') {
    if (value) {
      try {
        return parseLocalDate(value);
      } catch {
        return new Date();
      }
    }
    return new Date();
  }

  const base = new Date();
  if (value) {
    try {
      const mins = parseHHMMToMinutes(value);
      base.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      return base;
    } catch {
      return base;
    }
  }
  return base;
}

function fromPickerDate(mode: 'date' | 'time', date: Date): string {
  if (mode === 'date') {
    return formatLocalDate(date);
  }
  return formatMinutesAsHHMM(date.getHours() * 60 + date.getMinutes());
}

/** Monochrome date (YYYY-MM-DD) and time (HH:MM) picker wrapper. */
export function DateTimePicker({
  mode,
  value,
  onChange,
  label,
  placeholder,
  allowClear = false,
  minimumDate,
  maximumDate,
  disabled = false,
  className,
}: DateTimePickerProps) {
  const { resolvedTheme } = useThemePreference();
  const [open, setOpen] = React.useState(false);
  const [iosDraft, setIosDraft] = React.useState<Date>(() => toPickerDate(mode, value));

  const openPicker = () => {
    if (disabled) return;
    setIosDraft(toPickerDate(mode, value));
    setOpen(true);
  };

  const handleAndroidChange = (_event: DateTimePickerChangeEvent, selected: Date) => {
    setOpen(false);
    onChange(fromPickerDate(mode, selected));
  };

  const TriggerIcon = mode === 'date' ? Calendar : Clock;
  const displayText = value ?? placeholder ?? (mode === 'date' ? 'Select date' : 'Select time');

  return (
    <View className={cn('gap-1.5', className)}>
      {label ? <Text variant="small">{label}</Text> : null}
      <View className="flex-row items-center gap-2">
        <Pressable
          disabled={disabled}
          onPress={openPicker}
          accessibilityRole="button"
          accessibilityLabel={label ?? displayText}
          className={cn(
            'h-10 flex-1 flex-row items-center justify-between rounded-md border border-input bg-background px-3',
            disabled && 'opacity-50'
          )}>
          <Text
            className={cn('text-sm', value ? 'text-foreground' : 'text-muted-foreground')}
            numberOfLines={1}>
            {displayText}
          </Text>
          <Icon as={TriggerIcon} size={16} className="text-muted-foreground" />
        </Pressable>

        {allowClear && value ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            accessibilityLabel={`Clear ${label ?? mode}`}
            onPress={() => onChange(null)}>
            <Icon as={X} size={16} className="text-muted-foreground" />
          </Button>
        ) : null}
      </View>

      {open && Platform.OS === 'android' ? (
        <RNDateTimePicker
          value={toPickerDate(mode, value)}
          mode={mode}
          is24Hour
          firstDayOfWeek={0}
          minimumDate={mode === 'date' ? minimumDate : undefined}
          maximumDate={mode === 'date' ? maximumDate : undefined}
          onValueChange={handleAndroidChange}
          onDismiss={() => setOpen(false)}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <BottomSheet
          open={open}
          onClose={() => setOpen(false)}
          title={label ?? (mode === 'date' ? 'Select Date' : 'Select Time')}>
          <RNDateTimePicker
            value={iosDraft}
            mode={mode}
            display="spinner"
            themeVariant={resolvedTheme}
            minimumDate={mode === 'date' ? minimumDate : undefined}
            maximumDate={mode === 'date' ? maximumDate : undefined}
            onValueChange={(_event, date) => setIosDraft(date)}
          />
          <View className="mt-2 flex-row justify-end gap-2">
            <Button variant="ghost" onPress={() => setOpen(false)}>
              <Text>Cancel</Text>
            </Button>
            <Button
              onPress={() => {
                setOpen(false);
                onChange(fromPickerDate(mode, iosDraft));
              }}>
              <Text>Done</Text>
            </Button>
          </View>
        </BottomSheet>
      ) : null}
    </View>
  );
}
