import '../global.css';

import { PortalHost } from '@rn-primitives/portal';
import * as Notifications from 'expo-notifications';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import * as React from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { DbProvider, useDbStatus } from '@/db/DbProvider';
import { SwipeLockProvider } from '@/hooks/useSwipeLock';
import { ThemePreferenceProvider, useThemePreference } from '@/hooks/useThemePreference';
import { requestCalendarSync } from '@/services/googleCalendar';
import {
  ensureNotificationPermission,
  registerNotificationChannels,
  requestReconcile,
  startNotificationReconciler,
} from '@/services/notifications';
import { stopPomodoroCompletionSound } from '@/services/pomodoroSound';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { navTheme, resolvedTheme, themeLoaded } = useThemePreference();
  const { isReady: dbReady, error: dbError } = useDbStatus();

  const bootReady = (dbReady && themeLoaded) || Boolean(dbError);
  const permissionsRequestedRef = React.useRef(false);

  React.useEffect(() => {
    if (!themeLoaded) return;
    void SystemUI.setBackgroundColorAsync(resolvedTheme === 'dark' ? '#09090B' : '#FAFAFA');
  }, [themeLoaded, resolvedTheme]);

  React.useEffect(() => {
    if (!bootReady) return;
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    void Promise.resolve(SplashScreen.hideAsync())
      .catch(() => {})
      .then(() => {
        if (cancelled || !dbReady || dbError || permissionsRequestedRef.current) return;
        rafId = requestAnimationFrame(() => {
          timerId = setTimeout(() => {
            if (cancelled || permissionsRequestedRef.current) return;
            permissionsRequestedRef.current = true;
            void ensureNotificationPermission()
              .catch((err) => {
                console.warn('[Notifications] Permission prompt failed:', err);
                return { granted: false, canAskAgain: true };
              })
              .then(async (result) => {
                await registerNotificationChannels();
                if (result.granted) {
                  requestReconcile();
                }
              })
              .catch((err) => {
                console.warn('[Notifications] Channel setup failed:', err);
              });
          }, 150);
        });
      });

    return () => {
      cancelled = true;
      if (timerId !== null) clearTimeout(timerId);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [bootReady, dbReady, dbError]);

  React.useEffect(() => {
    if (!dbReady || dbError) return;
    requestCalendarSync();
    return startNotificationReconciler();
  }, [dbReady, dbError]);

  React.useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.notification.request.content.data?.type === 'pomodoro') {
        void stopPomodoroCompletionSound();
      }
    });
    return () => sub.remove();
  }, []);

  if (!bootReady) {
    return null;
  }

  if (dbError) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text className="font-semibold text-base text-destructive">Database Initialization Failed</Text>
        <Text variant="muted" className="mt-2 text-center text-xs">
          {dbError.message}
        </Text>
      </View>
    );
  }

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', freezeOnBlur: true }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
      <PortalHost />
    </ThemeProvider>
  );
}

/** Root layout gating splash screen on fonts, theme, and SQLite migrations. */
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <DbProvider>
          <SwipeLockProvider>
            <ThemePreferenceProvider>
              <RootNavigator />
            </ThemePreferenceProvider>
          </SwipeLockProvider>
        </DbProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
