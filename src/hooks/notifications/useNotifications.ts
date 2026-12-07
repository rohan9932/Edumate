import * as React from 'react';
import { AppState } from 'react-native';

import {
  activeNotificationsQuery,
  type NotificationRecord,
} from '@/db/repositories/notifications';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import {
  checkExactAlarmPermission,
  ensureNotificationPermission,
  getNotificationPermissionStatus,
  openNotificationSystemSettings,
  reconcileNotifications,
  type ExactAlarmStatus,
  type NotificationPermissionResult,
} from '@/services/notifications';

/** Provides live notification history (fireAt <= now, not cancelled) and permission state. */
export function useNotifications() {
  const { data: activeRows, isLoading } = useCachedLiveQuery<NotificationRecord[]>(
    'notifications:active',
    activeNotificationsQuery()
  );
  const [nowMs, setNowMs] = React.useState(() => Date.now());
  const [permission, setPermission] = React.useState<NotificationPermissionResult>({
    granted: true,
    canAskAgain: true,
  });
  const [exactAlarm] = React.useState<ExactAlarmStatus>(() => checkExactAlarmPermission());

  React.useEffect(() => {
    let active = true;
    const sync = async () => {
      const status = await getNotificationPermissionStatus();
      if (!active) return;
      setPermission(status);
      setNowMs(Date.now());
    };
    void sync();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void sync();
      }
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  const history = React.useMemo<NotificationRecord[]>(
    () => activeRows.filter((row) => row.fireAt <= nowMs),
    [activeRows, nowMs]
  );

  const requestPermission = React.useCallback(async () => {
    const next = await ensureNotificationPermission();
    setPermission(next);
    if (next.granted) {
      await reconcileNotifications();
      return;
    }
    if (!next.canAskAgain) {
      await openNotificationSystemSettings();
    }
  }, []);

  return {
    history,
    isLoading,
    permission,
    exactAlarm,
    requestPermission,
    openSettings: openNotificationSystemSettings,
  };
}
