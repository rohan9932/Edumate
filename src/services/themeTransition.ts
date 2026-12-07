import { File } from 'expo-file-system';
import type * as React from 'react';
import { Image, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { updateSettings } from '@/db/repositories/settings';
import type { ThemePreference } from '@/lib/theme';

export const FADE_DURATION_MS = 220;
export const HARD_TIMEOUT_MS = 1000;

const DIAG_ENABLED = process.env.EXPO_PUBLIC_THEME_DIAG === '1';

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

export function logThemeDiag(
  runId: number,
  startMs: number,
  stage: string,
  extra?: string
): void {
  if (!DIAG_ENABLED) return;
  const elapsed = Math.round(performance.now() - startMs);
  console.log(`[ThemeDiag #${runId}] +${elapsed}ms ${stage}${extra ? ` (${extra})` : ''}`);
}

export async function captureAndPrefetchSnapshot(
  rootRef: React.RefObject<React.ComponentRef<typeof View> | null>,
  runId: number,
  startMs: number
): Promise<string> {
  logThemeDiag(runId, startMs, 'snapshot start');
  const uri = await captureRef(rootRef as Parameters<typeof captureRef>[0], {
    format: 'jpg',
    quality: 0.85,
    result: 'tmpfile',
  });
  logThemeDiag(runId, startMs, 'snapshot ready');
  await Image.prefetch(uri);
  logThemeDiag(runId, startMs, 'prefetch done');
  return uri;
}

export function persistThemeLater(next: ThemePreference, runId: number, t0: number): void {
  setTimeout(() => {
    logThemeDiag(runId, t0, 'SQLite write start');
    const writeStart = performance.now();
    try {
      updateSettings({ theme: next });
      logThemeDiag(runId, t0, 'SQLite write end', `${Math.round(performance.now() - writeStart)}ms`);
    } catch {
      setTimeout(() => {
        try { updateSettings({ theme: next }); } catch (err) { console.warn('[ThemeDiag] SQLite retry failed:', err); }
      }, 150);
    }
  }, 0);
}
