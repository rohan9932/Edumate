import { makeImageFromView, type SkImage } from '@shopify/react-native-skia';
import type * as React from 'react';
import type { View } from 'react-native';

import { updateSettings } from '@/db/repositories/settings';
import type { ThemePreference } from '@/lib/theme';

export const REVEAL_DURATION_MS = 250;
export const CAPTURE_BUDGET_MS = 80;
export const HARD_TIMEOUT_MS = 1000;

const DIAG_ENABLED = process.env.EXPO_PUBLIC_THEME_DIAG === '1';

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

export function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

export function disposeSkImage(image: SkImage | null | undefined): void {
  if (!image) return;
  try {
    image.dispose();
  } catch {
    // Ignore already-disposed image
  }
}

export async function captureViewInMemory(
  rootRef: React.RefObject<React.ComponentRef<typeof View> | null>,
  runId: number,
  startMs: number
): Promise<{ image: SkImage | null; captureMs: number }> {
  const captureStart = performance.now();
  logThemeDiag(runId, startMs, 'capture start');
  const view = rootRef.current;
  if (!view) {
    return { image: null, captureMs: 0 };
  }
  const image = await makeImageFromView(view as unknown as React.RefObject<React.Component>);
  const captureMs = Math.round(performance.now() - captureStart);
  logThemeDiag(runId, startMs, 'capture end', `${captureMs}ms`);
  return { image, captureMs };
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
        try {
          updateSettings({ theme: next });
        } catch (err) {
          console.warn('[ThemeDiag] SQLite retry failed:', err);
        }
      }, 150);
    }
  }, 0);
}
