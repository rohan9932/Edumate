import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  getSettings,
  settingsQuery,
  updateSettings,
  type SettingsUpdate,
} from '@/db/repositories/settings';
import { useThemePreference, type ThemeOrigin } from '@/hooks/useThemePreference';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export function useSettings() {
  const initial = React.useMemo(() => getSettings() ?? null, []);
  const { data, error } = useLiveQuery(settingsQuery());
  const { setPreference } = useThemePreference();

  const update = React.useCallback((values: SettingsUpdate, origin?: ThemeOrigin) => {
    if (values.theme) {
      setPreference(values.theme, origin);
      void triggerLightHaptic();
      return;
    }
    void Promise.resolve().then(() => {
      updateSettings(values);
      if (
        Object.keys(values).some(
          (key) => key !== 'theme' && key !== 'hapticsEnabled' && key !== 'dashboardRings'
        )
      ) {
        requestReconcile();
      }
    });
    void triggerLightHaptic();
  }, [setPreference]);

  return { settings: data[0] ?? initial, error, update };
}
