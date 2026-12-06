import { router } from 'expo-router';
import * as React from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { DashboardRingsSettings } from '@/components/settings/DashboardRingsSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { SettingsHeading, SwitchRow } from '@/components/settings/SettingsRows';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { SettingsUpdate } from '@/db/repositories/settings';
import { useSettings } from '@/hooks/settings/useSettings';
import type { ThemePreference } from '@/lib/theme';
import { ensureNotificationPermission, getNotificationPermissionStatus, requestReconcile } from '@/services/notifications';

function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function SettingsScreen() {
  const { settings, update, error } = useSettings();
  const [permissionDenied, setPermissionDenied] = React.useState(false);
  const [pendingTheme, setPendingTheme] = React.useState<ThemePreference | null>(null);
  const contentOpacity = useSharedValue(1);

  const animatedThemeStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  React.useEffect(() => {
    if (!pendingTheme || settings?.theme === pendingTheme) return;
    contentOpacity.set(withTiming(0.85, { duration: 80, easing: Easing.out(Easing.quad) }));
    const frame = requestAnimationFrame(() => {
      React.startTransition(() => {
        update({ theme: pendingTheme });
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingTheme, settings?.theme, contentOpacity, update]);

  React.useEffect(() => {
    if (pendingTheme && settings?.theme !== pendingTheme) return;
    contentOpacity.set(withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) }));
  }, [settings?.theme, pendingTheme, contentOpacity]);

  const handleThemeChange = (theme: ThemePreference) => {
    if ((pendingTheme ?? settings?.theme) === theme) return;
    setPendingTheme(theme);
  };
  React.useEffect(() => {
    let active = true;
    void getNotificationPermissionStatus().then((result) => {
      if (active) setPermissionDenied(!result.granted);
    }).catch(() => {});
    return () => { active = false; };
  }, []);
  const toggleNotification = (values: SettingsUpdate, enabled: boolean) => {
    update(values);
    if (enabled) {
      void ensureNotificationPermission().then((result) => {
        setPermissionDenied(!result.granted);
        if (result.granted) requestReconcile();
      }).catch(() => setPermissionDenied(true));
    }
  };
  return (
    <ScreenShell edges={['top', 'bottom']} padded={false}>
      <TopBar variant="secondary" title="Settings" onBack={goBackSafe} className="px-6" />
      <Animated.View style={animatedThemeStyle} className="flex-1">
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 }}
        keyboardShouldPersistTaps="handled">
        {error ? <Text className="text-destructive">Unable to load settings.</Text> : null}
        {settings ? <View className="gap-8">
          <View className="gap-3">
            <SettingsHeading>APPEARANCE</SettingsHeading>
            <Text className="text-sm">Theme</Text>
            <View className="flex-row gap-2">
              {(['system', 'light', 'dark'] as ThemePreference[]).map((theme) => {
                const isSelected = (pendingTheme ?? settings.theme) === theme;
                return (
                  <Button
                    key={theme}
                    variant={isSelected ? 'default' : 'outline'}
                    className="flex-1"
                    onPress={() => handleThemeChange(theme)}
                    accessibilityState={{ selected: isSelected }}>
                    <Text>{theme.charAt(0).toUpperCase() + theme.slice(1)}</Text>
                  </Button>
                );
              })}
            </View>
          </View>
          <View className="gap-2">
            <SettingsHeading>FEEDBACK</SettingsHeading>
            <SwitchRow label="Vibration (Haptics)" checked={settings.hapticsEnabled} onChange={(value) => update({ hapticsEnabled: value })} />
          </View>
          <DashboardRingsSettings
            value={settings.dashboardRings}
            onChange={(dashboardRings) => update({ dashboardRings })}
          />
          <NotificationSettings settings={settings} update={update} onToggle={toggleNotification} />
          {permissionDenied ? <Text className="text-sm text-destructive">Notification permission has not been granted.</Text> : null}
          <View className="gap-3">
            <SettingsHeading>DATA</SettingsHeading>
            <Button variant="outline" onPress={() => router.push('/backup')}><Text>Backup</Text></Button>
          </View>
        </View> : null}
      </ScrollView>
      </Animated.View>
    </ScreenShell>
  );
}
