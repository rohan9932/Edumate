import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import * as React from 'react';

import {
  getSettings,
  settingsQuery,
  updateSettings,
  type SettingsUpdate,
} from '@/db/repositories/settings';
import { useThemePreference } from '@/hooks/useThemePreference';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export function useSettings() {
  const initial = React.useMemo(() => getSettings() ?? null, []);
  const { data, error } = useLiveQuery(settingsQuery());
  const { setPreference } = useThemePreference();

  const update = React.useCallback((values: SettingsUpdate) => {
    if (values.theme) setPreference(values.theme);
    const persist = () => {
      updateSettings(values);
      if (
        Object.keys(values).some(
          (key) => key !== 'theme' && key !== 'hapticsEnabled' && key !== 'dashboardRings'
        )
      ) {
        requestReconcile();
      }
    };
    if (values.theme) {
      setTimeout(persist, 220);
    } else {
      void Promise.resolve().then(persist);
    }
    void triggerLightHaptic();
  }, [setPreference]);

  return { settings: data[0] ?? initial, error, update };
}
