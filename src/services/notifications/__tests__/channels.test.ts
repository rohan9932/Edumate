import { setNotificationChannelAsync } from 'expo-notifications';
import { Platform } from 'react-native';

import { registerNotificationChannels } from '../channels';

jest.mock('expo-notifications', () => ({
  AndroidAudioContentType: { SONIFICATION: 4 },
  AndroidAudioUsage: { ALARM: 4 },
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
      if (id === 'pomodoro_alert_v6') {
        expect(options.sound).toBe('pomodoro.wav');
        expect(options.bypassDnd).toBe(true);
        expect(options.audioAttributes).toEqual({
          usage: 4,
          contentType: 4,
          flags: {
            enforceAudibility: true,
            requestHardwareAudioVideoSynchronization: false,
          },
        });
      } else {
        expect(options).not.toHaveProperty('sound');
        expect(options).not.toHaveProperty('audioAttributes');
      }
      if (id === 'daily_summary') {
        expect(options).not.toHaveProperty('vibrationPattern');
      }
    }
    expect(calls.some(([id]) => id === 'pomodoro_alert_v6')).toBe(true);
  } finally {
    jest.restoreAllMocks();
  }
});
