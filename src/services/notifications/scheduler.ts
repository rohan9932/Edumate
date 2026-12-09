import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import {
  configureForegroundNotificationHandler,
  getAndroidChannelId,
  type NotificationChannelId,
} from '@/services/notifications/channels';

export interface ScheduleNotificationInput {
  title: string;
  body: string;
  fireAtMs: number;
  channelId: NotificationChannelId;
  data?: Record<string, unknown>;
}

/** Schedules a one-shot local notification at fireAtMs; returns OS notification ID or null. */
export async function scheduleLocalNotification(
  input: ScheduleNotificationInput
): Promise<string | null> {
  if (input.fireAtMs <= Date.now()) {
    return null;
  }

  configureForegroundNotificationHandler();

  const osId = await Notifications.scheduleNotificationAsync({
    content: {
      title: input.title,
      body: input.body,
      data: input.data,
      sound: input.channelId === 'pomodoro' ? 'pomodoro.wav' : 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(input.fireAtMs),
      ...(Platform.OS === 'android'
        ? {
            channelId: getAndroidChannelId(input.channelId),
            delivery: 'alarmClock' as const,
          }
        : {}),
    },
  });

  return osId;
}

/** Requests immediate delivery on the selected Android channel or the platform default. */
export async function triggerImmediateNotification(
  input: Omit<ScheduleNotificationInput, 'fireAtMs'>
): Promise<void> {
  configureForegroundNotificationHandler();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: input.title,
      body: input.body,
      data: input.data,
      sound: input.channelId === 'pomodoro' ? 'pomodoro.wav' : 'default',
    },
    trigger:
      Platform.OS === 'android'
        ? { channelId: getAndroidChannelId(input.channelId) }
        : null,
  });
}

/** Cancels a pending OS notification safely (ignores already-fired/missing IDs). */
export async function cancelLocalNotification(osId: string | null | undefined): Promise<void> {
  if (!osId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(osId);
  } catch {
    // Ignore if already dismissed or absent from OS queue.
  }
}

/** Cancels all pending OS notifications scheduled by this app. */
export async function cancelAllLocalNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/** Returns all currently scheduled OS notification requests. */
export async function getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  return Notifications.getAllScheduledNotificationsAsync();
}
