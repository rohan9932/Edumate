import * as React from 'react';

import {
  settingsQuery,
  updateSettings,
  type SettingsRecord,
  type SettingsUpdate,
} from '@/db/repositories/settings';
import { useCachedLiveQuery } from '@/hooks/useCachedLiveQuery';
import { useThemePreference, type ThemeOrigin } from '@/hooks/useThemePreference';
import { triggerLightHaptic } from '@/services/haptics';
import { requestReconcile } from '@/services/notifications';

export function useSettings() {
  const { data, error, isLoading } = useCachedLiveQuery<SettingsRecord[]>(
    'settings:singleton',
    settingsQuery()
  );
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

  return { settings: data[0] ?? null, isLoading, error, update };
}
