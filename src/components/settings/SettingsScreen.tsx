import { router, useNavigation } from 'expo-router';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { DashboardRingsSettings } from '@/components/settings/DashboardRingsSettings';
import { GoogleCalendarSettings } from '@/components/settings/GoogleCalendarSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { SettingsHeading, SwitchRow } from '@/components/settings/SettingsRows';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { SettingsUpdate } from '@/db/repositories/settings';
import { useSettings } from '@/hooks/settings/useSettings';
import type { ThemePreference } from '@/lib/theme';
import { useThemePreference } from '@/hooks/useThemePreference';
import { ensureNotificationPermission, getNotificationPermissionStatus, requestReconcile } from '@/services/notifications';

function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function SettingsScreen() {
  const { settings, isLoading, update, error } = useSettings();
  const { selectedPreference, prepareRevealSnapshot } = useThemePreference();
  const navigation = useNavigation();
  const [contentReady, setContentReady] = React.useState(false);

  React.useEffect(() => {
    let done = false;
    const markReady = () => {
      if (done) return;
      done = true;
      React.startTransition(() => setContentReady(true));
    };
    const unsub = (navigation as { addListener?: (e: string, cb: () => void) => () => void })
      .addListener?.('transitionEnd', markReady);
    const fallback = setTimeout(markReady, 280);
    return () => {
      done = true;
      clearTimeout(fallback);
      unsub?.();
    };
  }, [navigation]);

  React.useEffect(() => {
    if (!contentReady) return;
    const timer = setTimeout(() => prepareRevealSnapshot(), 1000);
    return () => clearTimeout(timer);
  }, [contentReady, prepareRevealSnapshot]);
  const [permissionDenied, setPermissionDenied] = React.useState(false);
  React.useEffect(() => {
    if (!contentReady) return;
    let active = true;
    void getNotificationPermissionStatus().then((result) => {
      if (active) setPermissionDenied(!result.granted);
    }).catch(() => {});
    return () => { active = false; };
  }, [contentReady]);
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
      {!contentReady || (isLoading && !settings) ? (
        <PageSkeleton variant="settings" />
      ) : (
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
                const isSelected = selectedPreference === theme;
                return (
                  <Button
                    key={theme}
                    variant={isSelected ? 'default' : 'outline'}
                    className="flex-1"
                    onPress={(e) =>
                      update({ theme }, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })
                    }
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
          <GoogleCalendarSettings settings={settings} />
        </View> : null}
        </ScrollView>
      )}
    </ScreenShell>
  );
}
