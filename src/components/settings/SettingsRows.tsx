import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';

export const SettingsHeading = React.memo(function SettingsHeading({ children }: { children: string }) {
  return <Text className="font-semibold text-sm tracking-wider text-muted-foreground">{children}</Text>;
});

export const SwitchRow = React.memo(function SwitchRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between gap-3 py-1.5">
      <Text className="flex-1 text-sm">{label}</Text>
      <Switch checked={checked} onCheckedChange={onChange} accessibilityLabel={label} />
    </View>
  );
});

export const NumberRow = React.memo(function NumberRow({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [text, setText] = React.useState(String(value));
  const [error, setError] = React.useState(false);
  const save = () => {
    const clean = text.trim();
    const next = Number(clean);
    if (!/^\d+$/.test(clean) || !Number.isSafeInteger(next)) {
      setError(true);
      return;
    }
    setError(false);
    setText(String(next));
    if (next !== value) onChange(next);
  };
  return (
    <View className="gap-1 py-1.5">
      <View className="min-h-[40px] flex-row items-center justify-between gap-3">
        <Text className="flex-1 text-sm">{label}</Text>
        <Input
          className="h-10 w-32 rounded-md border-input bg-background px-3 text-right text-sm sm:h-10 dark:border-foreground/30 dark:bg-secondary/50"
          value={text}
          onChangeText={setText}
          onBlur={save}
          keyboardType="number-pad"
          accessibilityLabel={label}
        />
      </View>
      {error ? <Text className="text-xs text-destructive">Enter a whole number of 0 or more.</Text> : null}
    </View>
  );
});

export const TimeRow = React.memo(function TimeRow({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <View className="min-h-[40px] flex-row items-center justify-between gap-3 py-1.5">
      <Text className="flex-1 text-sm">{label}</Text>
      <DateTimePicker
        mode="time"
        value={value}
        alignRight
        onChange={(next) => { if (next) onChange(next); }}
        className="w-32"
      />
    </View>
  );
});
