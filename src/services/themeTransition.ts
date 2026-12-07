import { updateSettings } from '@/db/repositories/settings';
import type { ThemePreference } from '@/lib/theme';

export const FADE_DURATION_MS = 200;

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
