import {
  AndroidAudioContentType,
  AndroidAudioUsage,
  AndroidImportance,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

export type NotificationChannelId =
  | 'pomodoro'
  | 'classes'
  | 'deadlines'
  | 'habits'
  | 'daily_summary';

const POMODORO_ANDROID_CHANNEL = 'pomodoro_alert_v6';
const POMODORO_SOUND = 'pomodoro.wav';

/** Maps the logical Pomodoro channel to a new Android channel with its bundled sound. */
export function getAndroidChannelId(id: NotificationChannelId): string {
  return id === 'pomodoro' ? POMODORO_ANDROID_CHANNEL : id;
}

interface ChannelConfig {
  id: NotificationChannelId;
  name: string;
  importance: AndroidImportance;
  enableVibrate: boolean;
}

const CHANNELS: ChannelConfig[] = [
  {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    importance: AndroidImportance.HIGH,
    enableVibrate: true,
  },
  {
    id: 'classes',
    name: 'Upcoming Classes',
    importance: AndroidImportance.HIGH,
    enableVibrate: true,
  },
  {
    id: 'deadlines',
    name: 'Exams & Assignments',
    importance: AndroidImportance.DEFAULT,
    enableVibrate: true,
  },
  {
    id: 'habits',
    name: 'Habit Reminders',
    importance: AndroidImportance.DEFAULT,
    enableVibrate: true,
  },
  {
    id: 'daily_summary',
    name: 'Daily Task Summary',
    importance: AndroidImportance.LOW,
    enableVibrate: false,
  },
];

let handlerConfigured = false;

/** Configures foreground notification display behavior once. */
export function configureForegroundNotificationHandler(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;

  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Registers Android 8.0+ (API 26+) notification channels; no-op on iOS/Web. */
export async function registerNotificationChannels(): Promise<void> {
  configureForegroundNotificationHandler();
  if (Platform.OS !== 'android') return;

  for (const channel of CHANNELS) {
    await setNotificationChannelAsync(getAndroidChannelId(channel.id), {
      name: channel.name,
      importance: channel.importance,
      ...(channel.id === 'pomodoro'
        ? {
            sound: POMODORO_SOUND,
            bypassDnd: true,
            audioAttributes: {
              usage: AndroidAudioUsage.ALARM,
              contentType: AndroidAudioContentType.SONIFICATION,
              flags: {
                enforceAudibility: true,
                requestHardwareAudioVideoSynchronization: false,
              },
            },
          }
        : {}),
      enableVibrate: channel.enableVibrate,
      ...(channel.enableVibrate
        ? {
            vibrationPattern:
              channel.id === 'pomodoro' ? [0, 400, 200, 400] : [0, 200, 150, 200],
          }
        : {}),
    });
  }
}
