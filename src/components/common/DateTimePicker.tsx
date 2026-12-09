import { Calendar, Clock, X } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';

import { CalendarDialogBody, TimeDialogBody } from '@/components/common/DateTimePickerDialogs';
import { FormDialog } from '@/components/common/FormDialog';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { formatClockTime12 } from '@/lib/dates';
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
  alignRight?: boolean;
  className?: string;
}

/** Monochrome date (YYYY-MM-DD) and time (HH:MM) picker rendered inside FormDialog. */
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
  alignRight = false,
  className,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);

  const TriggerIcon = mode === 'date' ? Calendar : Clock;
  const displayText = value ? (mode === 'time' ? formatClockTime12(value) : value) : placeholder ?? (mode === 'date' ? 'Select date' : 'Select time');

  return (
    <View className={cn('gap-1.5', className)}>
      {label ? <Text variant="small">{label}</Text> : null}
      <View className="flex-row items-center gap-2">
        <Pressable
          disabled={disabled}
          onPress={() => {
            if (!disabled) setOpen(true);
          }}
          accessibilityRole="button"
          accessibilityLabel={label ?? displayText}
          className={cn(
            'h-10 flex-1 flex-row items-center justify-between rounded-md border border-input bg-background px-3 dark:border-foreground/30 dark:bg-secondary/50',
            disabled && 'opacity-50'
          )}>
          <Text
            className={cn(
              'text-sm',
              alignRight && 'mr-2 flex-1 text-right',
              value ? 'text-foreground' : 'text-muted-foreground dark:text-foreground/75'
            )}
            numberOfLines={1}>
            {displayText}
          </Text>
          <Icon as={TriggerIcon} size={16} className="text-muted-foreground dark:text-foreground/75" />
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

      {open ? (
        <FormDialog
          open={open}
          onClose={() => setOpen(false)}
          title={label ?? (mode === 'date' ? 'Select Date' : 'Select Time')}>
          {mode === 'date' ? (
            <CalendarDialogBody
              key={value ?? 'today'}
              value={value}
              allowClear={allowClear}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
              onSelect={(next) => {
                onChange(next);
                setOpen(false);
              }}
              onClear={() => {
                onChange(null);
                setOpen(false);
              }}
              onClose={() => setOpen(false)}
            />
          ) : (
            <TimeDialogBody
              key={value ?? 'default-time'}
              value={value}
              onSelect={(next) => {
                onChange(next);
                setOpen(false);
              }}
              onClose={() => setOpen(false)}
            />
          )}
        </FormDialog>
      ) : null}
    </View>
  );
}
