import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import { Bell, BellOff } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/common/EmptyState';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { NotificationRecord } from '@/db/repositories/notifications';
import { useNotifications } from '@/hooks/notifications/useNotifications';

const TYPE_LABELS: Record<NotificationRecord['type'], string> = {
  daily_summary: 'Tasks',
  habit: 'Habit',
  exam: 'Exam',
  assignment: 'Assignment',
  class: 'Class',
  pomodoro: 'Pomodoro',
};

function formatFireTime(epochMs: number): string {
  return new Date(epochMs).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
    return;
  }
  router.replace('/');
}

const NotificationRow = React.memo(function NotificationRow({ item }: { item: NotificationRecord }) {
  return (
    <Card className="mb-2 rounded-xl py-2.5">
      <CardContent className="gap-0.5 px-3.5 py-0">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-1 flex-row items-center gap-2">
            <Text className="font-semibold flex-shrink text-sm text-foreground" numberOfLines={1}>
              {item.title}
            </Text>
            <Badge variant="secondary">
              <Text className="text-[10px]">{TYPE_LABELS[item.type]}</Text>
            </Badge>
          </View>
          <Text variant="muted" className="text-[11px]">
            {formatFireTime(item.fireAt)}
          </Text>
        </View>
        <Text variant="muted" className="text-xs">
          {item.body}
        </Text>
      </CardContent>
    </Card>
  );
});

/** Secondary Notifications History screen showing past non-cancelled notifications. */
export function NotificationsScreen() {
  const { history, isLoading, permission, exactAlarm, requestPermission, openSettings } = useNotifications();

  const renderItem = React.useCallback(
    ({ item }: { item: NotificationRecord }) => <NotificationRow item={item} />,
    []
  );

  return (
    <ScreenShell edges={['top', 'bottom']}>
      <TopBar variant="secondary" title="Notifications" onBack={goBackOrHome} />

      {!permission.granted ? (
        <Card className="mt-2 mb-3 border-destructive/40">
          <CardContent className="flex-row items-center justify-between gap-3 py-3">
            <View className="flex-1 flex-row items-center gap-2.5">
              <Icon as={BellOff} size={18} className="text-destructive" />
              <View className="flex-1">
                <Text className="font-medium text-xs text-foreground">
                  Notifications are disabled
                </Text>
                <Text variant="muted" className="text-[11px]">
                  Enable permission to receive study and class reminders.
                </Text>
              </View>
            </View>
            <Button size="sm" variant="outline" className="h-8 px-2.5" onPress={() => void requestPermission()}>
              <Text className="text-xs">{permission.canAskAgain ? 'Enable' : 'Settings'}</Text>
            </Button>
          </CardContent>
        </Card>
      ) : exactAlarm.mayUseApproximateTiming ? (
        <Card className="mt-2 mb-3">
          <CardContent className="flex-row items-center justify-between gap-3 py-2.5">
            <Text variant="muted" className="flex-1 text-[11px]">
              {exactAlarm.explanation}
            </Text>
            <Button size="sm" variant="ghost" className="h-7 px-2" onPress={() => void openSettings()}>
              <Text className="text-xs">Settings</Text>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {isLoading && history.length === 0 ? (
        <PageSkeleton variant="list" />
      ) : history.length === 0 ? (
        <View className="flex-1 justify-center">
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            subtitle="Delivered reminders from the last 14 days will appear here."
          />
        </View>
      ) : (
        <FlashList
          data={history}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={{ paddingTop: 6, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ScreenShell>
  );
}
