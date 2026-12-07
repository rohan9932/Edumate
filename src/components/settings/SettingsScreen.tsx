import { router, useNavigation } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { vars } from 'nativewind';
import * as React from 'react';
import { ScrollView, View } from 'react-native';

import { PageSkeleton } from '@/components/common/PageSkeleton';
import { ScreenShell } from '@/components/layout/ScreenShell';
import { TopBar } from '@/components/layout/TopBar';
import { DashboardRingsSettings } from '@/components/settings/DashboardRingsSettings';
import { GoogleCalendarSettings } from '@/components/settings/GoogleCalendarSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { SettingsHeading, SwitchRow } from '@/components/settings/SettingsRows';
import { ThemeSelector } from '@/components/settings/ThemeSelector';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import type { SettingsUpdate } from '@/db/repositories/settings';
import { useSettings } from '@/hooks/settings/useSettings';
import { type ThemeOrigin, useSettingsTheme } from '@/hooks/useThemePreference';
import { THEME_CSS_VARS, type ThemePreference } from '@/lib/theme';
import { ensureNotificationPermission, getNotificationPermissionStatus, requestReconcile } from '@/services/notifications';

function goBackSafe() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function SettingsScreen() {
  const { settings, isLoading, update, error } = useSettings();
  const { selectedPreference, localResolvedTheme, prepareRevealSnapshot, flushPendingTheme } = useSettingsTheme();
  const navigation = useNavigation();
  const [contentReady, setContentReady] = React.useState(false);

  const localThemeVars = React.useMemo(
    () => vars(THEME_CSS_VARS[localResolvedTheme]),
    [localResolvedTheme]
  );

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
    const timer = setTimeout(() => prepareRevealSnapshot(true), 250);
    return () => clearTimeout(timer);
  }, [contentReady, prepareRevealSnapshot]);

  React.useEffect(() => () => flushPendingTheme(), [flushPendingTheme]);

  const [permissionDenied, setPermissionDenied] = React.useState(false);
  React.useEffect(() => {
    if (!contentReady) return;
    let active = true;
    void getNotificationPermissionStatus().then((result) => {
      if (active) setPermissionDenied(!result.granted);
    }).catch(() => {});
    return () => { active = false; };
  }, [contentReady]);

  const handleThemeSelect = React.useCallback(
    (theme: ThemePreference, origin: ThemeOrigin) => update({ theme }, origin),
    [update]
  );

  const handleHapticsChange = React.useCallback(
    (hapticsEnabled: boolean) => update({ hapticsEnabled }),
    [update]
  );

  const handleRingsChange = React.useCallback(
    (dashboardRings: string) => update({ dashboardRings }),
    [update]
  );

  const handleBackupPress = React.useCallback(() => router.push('/backup'), []);

  const toggleNotification = React.useCallback((values: SettingsUpdate, enabled: boolean) => {
    update(values);
    if (enabled) {
      void ensureNotificationPermission().then((result) => {
        setPermissionDenied(!result.granted);
        if (result.granted) requestReconcile();
      }).catch(() => setPermissionDenied(true));
    }
  }, [update]);

  return (
    <View style={[{ flex: 1 }, localThemeVars]}>
      <StatusBar style={localResolvedTheme === 'dark' ? 'light' : 'dark'} />
      <ScreenShell edges={['top', 'bottom']} padded={false}>
        <TopBar variant="secondary" title="Settings" onBack={goBackSafe} className="px-6" />
        {!contentReady || (isLoading && !settings) ? (
          <PageSkeleton variant="settings" />
        ) : (
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled">
            {error ? <Text className="text-destructive">Unable to load settings.</Text> : null}
            {settings ? (
              <View className="gap-8">
                <ThemeSelector selectedPreference={selectedPreference} onSelect={handleThemeSelect} />
                <View className="gap-2">
                  <SettingsHeading>FEEDBACK</SettingsHeading>
                  <SwitchRow
                    label="Vibration (Haptics)"
                    checked={settings.hapticsEnabled}
                    onChange={handleHapticsChange}
                  />
                </View>
                <DashboardRingsSettings value={settings.dashboardRings} onChange={handleRingsChange} />
                <NotificationSettings settings={settings} update={update} onToggle={toggleNotification} />
                {permissionDenied ? (
                  <Text className="text-sm text-destructive">Notification permission has not been granted.</Text>
                ) : null}
                <View className="gap-3">
                  <SettingsHeading>DATA</SettingsHeading>
                  <Button variant="outline" onPress={handleBackupPress}><Text>Backup</Text></Button>
                </View>
                <GoogleCalendarSettings settings={settings} />
              </View>
            ) : null}
          </ScrollView>
        )}
      </ScreenShell>
    </View>
  );
}
