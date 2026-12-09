import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { getExactAlarmPermissionStatus, requestExactAlarmPermission } from '../permissions';

jest.mock('expo-notifications', () => ({
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getExactAlarmPermissionsAsync: jest.fn(),
  requestExactAlarmPermissionsAsync: jest.fn(),
}));

afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

test('getExactAlarmPermissionStatus reflects OS exact alarm permission on Android', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(Notifications.getExactAlarmPermissionsAsync).mockResolvedValueOnce({
    granted: false,
    canAskAgain: true,
    status: 'denied' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const denied = await getExactAlarmPermissionStatus();
  expect(denied.mayUseApproximateTiming).toBe(true);

  jest.mocked(Notifications.getExactAlarmPermissionsAsync).mockResolvedValueOnce({
    granted: true,
    canAskAgain: true,
    status: 'granted' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const granted = await getExactAlarmPermissionStatus();
  expect(granted.mayUseApproximateTiming).toBe(false);
});

test('requestExactAlarmPermission prompts OS exact alarm settings on Android', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(Notifications.requestExactAlarmPermissionsAsync).mockResolvedValueOnce({
    granted: true,
    canAskAgain: true,
    status: 'granted' as Notifications.PermissionStatus,
    expires: 'never',
  });

  const result = await requestExactAlarmPermission();
  expect(Notifications.requestExactAlarmPermissionsAsync).toHaveBeenCalledTimes(1);
  expect(result.mayUseApproximateTiming).toBe(false);
});
