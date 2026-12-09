import * as Notifications from 'expo-notifications';

import { ensureNotificationPermission } from '../permissions';

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test('requests permission when undetermined and askable', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
    granted: false,
    canAskAgain: true,
    status: 'undetermined' as Notifications.PermissionStatus,
    expires: 'never',
  });
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({
    granted: true,
    canAskAgain: true,
    status: 'granted' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const result = await ensureNotificationPermission();
  expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(result).toEqual({ granted: true, canAskAgain: true });
});

test('returns granted without prompting when already granted', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
    granted: true,
    canAskAgain: true,
    status: 'granted' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const result = await ensureNotificationPermission();
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(result).toEqual({ granted: true, canAskAgain: true });
});

test('returns denied without prompting when canAskAgain is false', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({
    granted: false,
    canAskAgain: false,
    status: 'denied' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const result = await ensureNotificationPermission();
  expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  expect(result).toEqual({ granted: false, canAskAgain: false });
});
