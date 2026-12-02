import '../global.css';

import { Geist_400Regular } from '@expo-google-fonts/geist/400Regular';
import { Geist_500Medium } from '@expo-google-fonts/geist/500Medium';
import { Geist_600SemiBold } from '@expo-google-fonts/geist/600SemiBold';
import { Geist_700Bold } from '@expo-google-fonts/geist/700Bold';
import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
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
import { startNotificationReconciler } from '@/services/notifications';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { navTheme, resolvedTheme } = useThemePreference();
  const { isReady: dbReady, error: dbError } = useDbStatus();
  const [fontsLoaded, fontError] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
  });

  const fontsReady = fontsLoaded || Boolean(fontError);
  const bootReady = fontsReady && (dbReady || Boolean(dbError));

  React.useEffect(() => {
    SystemUI.setBackgroundColorAsync(resolvedTheme === 'dark' ? '#0a0a0a' : '#ffffff');
  }, [resolvedTheme]);

  React.useEffect(() => {
    if (bootReady) {
      SplashScreen.hideAsync();
    }
  }, [bootReady]);

  React.useEffect(() => {
    if (!dbReady || dbError) return;
    return startNotificationReconciler();
  }, [dbReady, dbError]);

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
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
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
          <ThemePreferenceProvider>
            <SwipeLockProvider>
              <RootNavigator />
            </SwipeLockProvider>
          </ThemePreferenceProvider>
        </DbProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
