import { File } from 'expo-file-system';
import type * as React from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

export const FADE_DURATION_MS = 280;
export const HARD_TIMEOUT_MS = 1000;

export function deleteTempSnapshot(uri: string | null): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore temp file cleanup errors
  }
}

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function logThemeStage(
  runId: number,
  startMs: number,
  stage: string,
  extra?: string
): void {
  if (!__DEV__) return;
  const elapsed = Math.round(performance.now() - startMs);
  console.log(`[ThemeSwitch #${runId}] +${elapsed}ms ${stage}${extra ? ` (${extra})` : ''}`);
}

export async function captureThemeSnapshot(rootRef: React.RefObject<View | null>): Promise<string> {
  return captureRef(rootRef, {
    format: 'jpg',
    quality: 0.9,
    result: 'tmpfile',
  });
}
