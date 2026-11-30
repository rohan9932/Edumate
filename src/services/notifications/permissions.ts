import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

export interface NotificationPermissionResult {
  granted: boolean;
  canAskAgain: boolean;
}

export interface ExactAlarmStatus {
  mayUseApproximateTiming: boolean;
  explanation: string;
}

/** Checks current notification permission without prompting the user. */
export async function getNotificationPermissionStatus(): Promise<NotificationPermissionResult> {
  const status = await Notifications.getPermissionsAsync();
  return {
    granted: status.granted,
    canAskAgain: status.canAskAgain,
  };
}

/** Requests notification permission in-context (handles Android 13+ POST_NOTIFICATIONS). */
export async function ensureNotificationPermission(): Promise<NotificationPermissionResult> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return { granted: true, canAskAgain: current.canAskAgain };
  }
  if (!current.canAskAgain) {
    return { granted: false, canAskAgain: false };
  }

  const next = await Notifications.requestPermissionsAsync();
  return {
    granted: next.granted,
    canAskAgain: next.canAskAgain,
  };
}

/**
 * Checks whether Android 12+/14+ exact-alarm restrictions may apply.
 * On Android 14+ (API 34+), new installs default to approximate timing unless granted in Settings.
 */
export function checkExactAlarmPermission(): ExactAlarmStatus {
  const apiLevel = Platform.OS === 'android' ? Number(Platform.Version) : 0;
  const isRestricted = Platform.OS === 'android' && Number.isFinite(apiLevel) && apiLevel >= 34;

  return {
    mayUseApproximateTiming: isRestricted,
    explanation: isRestricted
      ? 'Android 14+ may deliver reminders a few minutes late unless Alarms & Reminders permission is enabled in system settings. Approximate timing still works automatically.'
      : 'Exact alarm timing is supported on this device.',
  };
}

/** Opens the OS app settings screen so the user can grant notification or exact-alarm access. */
export async function openNotificationSystemSettings(): Promise<void> {
  await Linking.openSettings();
}
