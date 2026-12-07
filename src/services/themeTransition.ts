import { makeImageFromView, type SkImage } from '@shopify/react-native-skia';
import type * as React from 'react';
import type { View } from 'react-native';

import { updateSettings } from '@/db/repositories/settings';
import type { ThemePreference } from '@/lib/theme';

export const REVEAL_DURATION_MS = 380;
export const HALO_DURATION_MS = 320;
export const HARD_TIMEOUT_MS = 1200;

export interface ThemeOrigin {
  x: number;
  y: number;
}

export function computeRevealGeometry(width: number, height: number, origin?: ThemeOrigin) {
  const cx = origin ? origin.x : width / 2;
  const cy = origin ? origin.y : height / 2;
  const maxRadius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  return { cx, cy, maxRadius, width, height };
}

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

export function disposeSkImage(image: SkImage | null | undefined): void {
  if (!image) return;
  try {
    image.dispose();
  } catch {
    // Ignore already-disposed image
  }
}

export async function captureViewInMemory(
  rootRef: React.RefObject<React.ComponentRef<typeof View> | null>
): Promise<{ image: SkImage | null; captureMs: number }> {
  const captureStart = performance.now();
  if (!rootRef.current) {
    return { image: null, captureMs: 0 };
  }
  const image = await makeImageFromView(rootRef as unknown as React.RefObject<React.Component>);
  const captureMs = Math.round(performance.now() - captureStart);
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
