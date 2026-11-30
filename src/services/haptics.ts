import { eq } from 'drizzle-orm';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { db } from '@/db/client';
import { settings } from '@/db/schema';

function isHapticsEnabled(): boolean {
  try {
    const row = db
      .select({ hapticsEnabled: settings.hapticsEnabled })
      .from(settings)
      .where(eq(settings.id, 1))
      .get();
    return row ? row.hapticsEnabled : true;
  } catch {
    return true;
  }
}

/** Triggers subtle tactile feedback when enabled in Settings. */
export async function triggerLightHaptic(): Promise<void> {
  if (!isHapticsEnabled()) return;

  try {
    if (Platform.OS === 'android') {
      await Haptics.performAndroidHapticsAsync(Haptics.AndroidHaptics.Context_Click);
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Ignore on devices/simulators without a haptic motor.
  }
}
