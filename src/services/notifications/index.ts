export {
  configureForegroundNotificationHandler,
  registerNotificationChannels,
  type NotificationChannelId,
} from '@/services/notifications/channels';
export {
  checkExactAlarmPermission,
  ensureNotificationPermission,
  getNotificationPermissionStatus,
  openNotificationSystemSettings,
  type ExactAlarmStatus,
  type NotificationPermissionResult,
} from '@/services/notifications/permissions';
export {
  cancelAllLocalNotifications,
  cancelLocalNotification,
  getAllScheduledNotifications,
  scheduleLocalNotification,
  type ScheduleNotificationInput,
} from '@/services/notifications/scheduler';

/**
 * Schedules a debounced reconciliation of local OS notifications.
 * Implemented in NTF-02; feature hooks call this after relevant DB writes.
 */
export function requestReconcile(): void {
  // No-op stub until NTF-02 wires the 14-day / 60-pending reconcile engine.
}
