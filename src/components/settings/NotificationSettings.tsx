import * as React from 'react';
import { View } from 'react-native';

import { DateTimePicker } from '@/components/common/DateTimePicker';
import { NumberRow, SettingsHeading, SwitchRow } from '@/components/settings/SettingsRows';
import { Text } from '@/components/ui/text';
import type { SettingsRecord, SettingsUpdate } from '@/db/repositories/settings';

interface Props {
  settings: SettingsRecord;
  update: (values: SettingsUpdate) => void;
  onToggle: (values: SettingsUpdate, enabled: boolean) => void;
}

function NotificationCategory({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-1.5">
      <Text className="font-semibold text-xs tracking-wider text-muted-foreground">
        {title}
      </Text>
      <View className="gap-1 rounded-xl border border-border bg-card px-3.5 py-2">
        {children}
      </View>
    </View>
  );
}

export const NotificationSettings = React.memo(function NotificationSettings({ settings, update, onToggle }: Props) {
  return (
    <View className="gap-4">
      <SettingsHeading>NOTIFICATIONS</SettingsHeading>

      <NotificationCategory title="DAILY SUMMARY">
        <SwitchRow
          label="Daily task summary"
          checked={settings.dailySummaryEnabled}
          onChange={(enabled) => onToggle({ dailySummaryEnabled: enabled }, enabled)}
        />
        <DateTimePicker
          mode="time"
          label="Summary time"
          value={settings.dailySummaryTime}
          onChange={(value) => { if (value) update({ dailySummaryTime: value }); }}
        />
      </NotificationCategory>

      <NotificationCategory title="HABITS">
        <SwitchRow
          label="Habit reminders"
          checked={settings.habitRemindersEnabled}
          onChange={(enabled) => onToggle({ habitRemindersEnabled: enabled }, enabled)}
        />
      </NotificationCategory>

      <NotificationCategory title="EXAMS">
        <SwitchRow
          label="Exam alerts"
          checked={settings.examRemindersEnabled}
          onChange={(enabled) => onToggle({ examRemindersEnabled: enabled }, enabled)}
        />
        <NumberRow
          label="Lead days"
          value={settings.examAlertLeadDays}
          onChange={(value) => update({ examAlertLeadDays: value })}
        />
        <DateTimePicker
          mode="time"
          label="Alert time"
          value={settings.examAlertTime}
          onChange={(value) => { if (value) update({ examAlertTime: value }); }}
        />
      </NotificationCategory>

      <NotificationCategory title="ASSIGNMENTS">
        <SwitchRow
          label="Assignment alerts"
          checked={settings.assignmentRemindersEnabled}
          onChange={(enabled) => onToggle({ assignmentRemindersEnabled: enabled }, enabled)}
        />
        <NumberRow
          label="Lead days"
          value={settings.assignmentAlertLeadDays}
          onChange={(value) => update({ assignmentAlertLeadDays: value })}
        />
        <DateTimePicker
          mode="time"
          label="Alert time"
          value={settings.assignmentAlertTime}
          onChange={(value) => { if (value) update({ assignmentAlertTime: value }); }}
        />
      </NotificationCategory>

      <NotificationCategory title="CLASSES">
        <SwitchRow
          label="Class reminders"
          checked={settings.classRemindersEnabled}
          onChange={(enabled) => onToggle({ classRemindersEnabled: enabled }, enabled)}
        />
        <NumberRow
          label="Lead minutes"
          value={settings.classAlertLeadMin}
          onChange={(value) => update({ classAlertLeadMin: value })}
        />
      </NotificationCategory>
    </View>
  );
});
