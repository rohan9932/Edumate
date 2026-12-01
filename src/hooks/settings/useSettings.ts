import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import { settingsQuery, updateSettings, type SettingsUpdate } from '@/db/repositories/settings';
import { useThemePreference } from '@/hooks/useThemePreference';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export function useSettings() {
  const { data, error } = useLiveQuery(settingsQuery());
  const { setPreference } = useThemePreference();

  const update = React.useCallback((values: SettingsUpdate) => {
    updateSettings(values);
    if (values.theme) setPreference(values.theme);
    if (Object.keys(values).some((key) => key !== 'theme' && key !== 'hapticsEnabled')) {
      requestReconcile();
    }
    void triggerLightHaptic();
  }, [setPreference]);

  return { settings: data[0] ?? null, error, update };
}
