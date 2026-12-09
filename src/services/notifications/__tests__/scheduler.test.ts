import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { scheduleLocalNotification, triggerImmediateNotification } from '../scheduler';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4, DEFAULT: 3, LOW: 2 },
  SchedulableTriggerInputTypes: { DATE: 'date', TIME_INTERVAL: 'timeInterval' },
  setNotificationHandler: jest.fn(),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('notification-id'),
}));

afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

test('uses the custom channel for scheduled and immediate Android Pomodoro alerts', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  const input = { title: 'Focus Complete', body: 'Done', channelId: 'pomodoro' as const };
  await scheduleLocalNotification({ ...input, fireAtMs: Date.now() + 60_000 });
  await triggerImmediateNotification(input);
  const calls = jest.mocked(Notifications.scheduleNotificationAsync).mock.calls;
  expect(calls).toHaveLength(2);
  for (const [request] of calls) expect(request.trigger).toMatchObject({ channelId: 'pomodoro_alert_v5' });
  expect(calls[0]?.[0].trigger).toMatchObject({
    channelId: 'pomodoro_alert_v5',
    delivery: 'alarmClock',
  });
  expect(calls[1]?.[0].trigger).toEqual({ channelId: 'pomodoro_alert_v5' });
});

test('uses pomodoro.wav on iOS for Pomodoro alerts and default sound for other channels', async () => {
  jest.replaceProperty(Platform, 'OS', 'ios');
  await triggerImmediateNotification({ title: 'Focus Complete', body: 'Done', channelId: 'pomodoro' });
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({ content: expect.objectContaining({ sound: 'pomodoro.wav' }), trigger: null }));
  await triggerImmediateNotification({ title: 'Task Due', body: 'Soon', channelId: 'deadlines' });
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({ content: expect.objectContaining({ sound: 'default' }), trigger: null }));
});
