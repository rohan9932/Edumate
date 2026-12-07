import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { NumberRow, SettingsHeading, SwitchRow } from '@/components/settings/SettingsRows';
import type { SettingsRecord, SettingsUpdate } from '@/db/repositories/settings';

interface Props {
  settings: SettingsRecord;
  update: (values: SettingsUpdate) => void;
  onToggle: (values: SettingsUpdate, enabled: boolean) => void;
}

export const NotificationSettings = React.memo(function NotificationSettings({ settings, update, onToggle }: Props) {
  return (
    <View className="gap-2">
      <SettingsHeading>NOTIFICATIONS</SettingsHeading>
      <SwitchRow label="Daily task summary" checked={settings.dailySummaryEnabled} onChange={(enabled) => onToggle({ dailySummaryEnabled: enabled }, enabled)} />
      <DateTimePicker mode="time" label="Daily summary time" value={settings.dailySummaryTime} onChange={(value) => { if (value) update({ dailySummaryTime: value }); }} />
      <SwitchRow label="Habit reminders" checked={settings.habitRemindersEnabled} onChange={(enabled) => onToggle({ habitRemindersEnabled: enabled }, enabled)} />
      <SwitchRow label="Exam alerts" checked={settings.examRemindersEnabled} onChange={(enabled) => onToggle({ examRemindersEnabled: enabled }, enabled)} />
      <NumberRow label="Exam lead days" value={settings.examAlertLeadDays} onChange={(value) => update({ examAlertLeadDays: value })} />
      <DateTimePicker mode="time" label="Exam alert time" value={settings.examAlertTime} onChange={(value) => { if (value) update({ examAlertTime: value }); }} />
      <SwitchRow label="Assignment alerts" checked={settings.assignmentRemindersEnabled} onChange={(enabled) => onToggle({ assignmentRemindersEnabled: enabled }, enabled)} />
      <NumberRow label="Assignment lead days" value={settings.assignmentAlertLeadDays} onChange={(value) => update({ assignmentAlertLeadDays: value })} />
      <DateTimePicker mode="time" label="Assignment alert time" value={settings.assignmentAlertTime} onChange={(value) => { if (value) update({ assignmentAlertTime: value }); }} />
      <SwitchRow label="Class reminders" checked={settings.classRemindersEnabled} onChange={(enabled) => onToggle({ classRemindersEnabled: enabled }, enabled)} />
      <NumberRow label="Class lead minutes" value={settings.classAlertLeadMin} onChange={(value) => update({ classAlertLeadMin: value })} />
    </View>
  );
});
