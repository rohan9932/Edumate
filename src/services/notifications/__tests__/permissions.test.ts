import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import {
  ensureNotificationPermission,
  getExactAlarmPermissionStatus,
  requestExactAlarmPermission,
} from '../permissions';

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