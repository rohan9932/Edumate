import { setNotificationChannelAsync } from 'expo-notifications';
import { Platform } from 'react-native';

import { registerNotificationChannels } from '../channels';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4, DEFAULT: 3, LOW: 2 },
  setNotificationChannelAsync: jest.fn().mockResolvedValue(undefined),
  setNotificationHandler: jest.fn(),
}));

test('registers a custom Pomodoro channel and leaves other channels on the default sound', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  try {
    await registerNotificationChannels();
    const calls = jest.mocked(setNotificationChannelAsync).mock.calls;
    expect(calls).toHaveLength(5);
    for (const [id, options] of calls) {
      if (id === 'pomodoro_alert_v3') expect(options.sound).toBe('pomodoro.wav');
      else expect(options).not.toHaveProperty('sound');
    }
    expect(calls.some(([id]) => id === 'pomodoro_alert_v3')).toBe(true);
  } finally {
    jest.restoreAllMocks();
  }
});
