import * as React from 'react';
import { View } from 'react-native';

import { ConfirmModal } from '@/components/common/ConfirmModal';
import { SettingsHeading } from '@/components/settings/SettingsRows';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { SettingsRecord } from '@/db/repositories/settings';
import { useGoogleCalendar } from '@/hooks/settings/useGoogleCalendar';

function formatSyncTimestamp(epochMs: number | null): string {
  if (!epochMs) return 'Not synced yet';
  try {
    return `Last synced ${new Date(epochMs).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  } catch {
    return 'Synced';
  }
}

export const GoogleCalendarSettings = React.memo(function GoogleCalendarSettings({ settings }: { settings: SettingsRecord }) {
  const {
    isConfigured,
    isConnecting,
    isSyncing,
    isDisconnecting,
    actionError,
    connect,
    syncNow,
    disconnect,
  } = useGoogleCalendar();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  const errorMessage = actionError ?? settings.googleLastSyncError;

  return (
    <View className="gap-3">
      <SettingsHeading>GOOGLE CALENDAR</SettingsHeading>
      {settings.googleCalendarConnected ? (
        <View className="gap-3 rounded-lg border border-border bg-card p-4">
          <View className="gap-1">
            <Text className="text-sm font-medium">
              {settings.googleAccountEmail ?? 'Google account connected'}
            </Text>
            <Text className="text-xs text-muted-foreground">
              {formatSyncTimestamp(settings.googleLastSyncAt)}
            </Text>
            <Text className="text-xs text-muted-foreground">
              One-way sync of routine & dated tasks to your primary calendar.
            </Text>
          </View>
          {errorMessage ? (
            <Text className="text-xs text-destructive">{errorMessage}</Text>
          ) : null}
          <View className="flex-row gap-2">
            <Button
              variant="outline"
              className="flex-1"
              disabled={isSyncing || isDisconnecting}
              onPress={() => void syncNow()}>
              <Text>{isSyncing ? 'Syncing...' : 'Sync now'}</Text>
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              disabled={isSyncing || isDisconnecting}
              onPress={() => setConfirmOpen(true)}>
              <Text className="text-destructive">
                {isDisconnecting ? 'Disconnecting...' : 'Disconnect'}
              </Text>
            </Button>
          </View>
        </View>
      ) : (
        <View className="gap-3 rounded-lg border border-border bg-card p-4">
          <Text className="text-xs text-muted-foreground">
            Optional one-way sync of your class routine and dated tasks to your primary Google
            Calendar.
          </Text>
          {!isConfigured ? (
            <Text className="text-xs text-muted-foreground">
              Set EXPO_PUBLIC_GOOGLE_CLIENT_ID in the build environment to enable Google OAuth.
            </Text>
          ) : null}
          {errorMessage ? (
            <Text className="text-xs text-destructive">{errorMessage}</Text>
          ) : null}
          <Button
            variant="outline"
            disabled={!isConfigured || isConnecting}
            onPress={() => void connect()}>
            <Text>{isConnecting ? 'Connecting...' : 'Connect Google Calendar'}</Text>
          </Button>
        </View>
      )}
      <ConfirmModal
        open={confirmOpen}
        title="Disconnect Google Calendar?"
        description="This stops syncing routine and tasks, and removes previously synced Edumate events from your primary Google Calendar."
        confirmLabel="Disconnect"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          void disconnect(true);
        }}
      />
    </View>
  );
});
