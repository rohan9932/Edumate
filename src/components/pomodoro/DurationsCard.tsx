import * as React from 'react';
import { View } from 'react-native';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import type { PomodoroDurations } from '@/lib/pomodoro';

export function DurationsCard({
  durations,
  disabled,
  onSave,
}: {
  durations: PomodoroDurations;
  disabled: boolean;
  onSave: (patch: Partial<PomodoroDurations>) => void;
}) {
  const [focusText, setFocusText] = React.useState(String(durations.focusMin));
  const [shortText, setShortText] = React.useState(String(durations.shortBreakMin));
  const [longText, setLongText] = React.useState(String(durations.longBreakMin));
  const [roundsText, setRoundsText] = React.useState(String(durations.roundsBeforeLong));

  const fields: {
    key: keyof PomodoroDurations;
    label: string;
    value: string;
    fallback: number;
    max: number;
    setValue: (v: string) => void;
  }[] = [
    {
      key: 'focusMin',
      label: 'Focus',
      value: focusText,
      fallback: durations.focusMin,
      max: 180,
      setValue: setFocusText,
    },
    {
      key: 'shortBreakMin',
      label: 'Short',
      value: shortText,
      fallback: durations.shortBreakMin,
      max: 180,
      setValue: setShortText,
    },
    {
      key: 'longBreakMin',
      label: 'Long',
      value: longText,
      fallback: durations.longBreakMin,
      max: 180,
      setValue: setLongText,
    },
    {
      key: 'roundsBeforeLong',
      label: 'Rounds',
      value: roundsText,
      fallback: durations.roundsBeforeLong,
      max: 12,
      setValue: setRoundsText,
    },
  ];

  const commitField = (
    key: keyof PomodoroDurations,
    raw: string,
    fallback: number,
    max: number,
    setValue: (v: string) => void
  ) => {
    const parsed = Number.parseInt(raw.trim(), 10);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= max) {
      onSave({ [key]: parsed });
    } else {
      setValue(String(fallback));
    }
  };

  return (
    <Card className="mt-7">
      <CardContent className="gap-3 py-4">
        <View className="flex-row items-center justify-between">
          <Text className="font-geist-semibold text-sm tracking-wider text-muted-foreground">
            DURATIONS (MIN)
          </Text>
          {disabled ? (
            <Text variant="muted" className="text-[11px]">
              Pause to edit
            </Text>
          ) : null}
        </View>

        <View className="flex-row gap-2.5">
          {fields.map((field) => (
            <View key={field.key} className="flex-1 gap-1">
              <Text variant="muted" className="text-[11px]">
                {field.label}
              </Text>
              <Input
                value={field.value}
                editable={!disabled}
                keyboardType="number-pad"
                onChangeText={field.setValue}
                onBlur={() =>
                  commitField(field.key, field.value, field.fallback, field.max, field.setValue)
                }
                onSubmitEditing={() =>
                  commitField(field.key, field.value, field.fallback, field.max, field.setValue)
                }
                className="h-9 text-center text-sm"
              />
            </View>
          ))}
        </View>
      </CardContent>
    </Card>
  );
}
