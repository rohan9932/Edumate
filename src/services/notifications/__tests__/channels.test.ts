import { setNotificationChannelAsync } from 'expo-notifications';
import { Platform } from 'react-native';

import { registerNotificationChannels } from '../channels';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4, DEFAULT: 3, LOW: 2 },
  setNotificationChannelAsync: jest.fn().mockResolvedValue(undefined),
  setNotificationHandler: jest.fn(),
}));

test('registers Android channels without treating the default sound as a custom file', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  try {
    await registerNotificationChannels();
    const calls = jest.mocked(setNotificationChannelAsync).mock.calls;
    expect(calls).toHaveLength(5);
    for (const [, options] of calls) {
      expect(options).not.toHaveProperty('sound');
    }
  } finally {
    jest.restoreAllMocks();
  }
});
