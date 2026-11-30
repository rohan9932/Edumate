export type PomodoroPhase = 'focus' | 'short_break' | 'long_break';
export type PomodoroStatus = 'idle' | 'running' | 'paused' | 'waiting_next';

export interface PomodoroDurations {
  focusMin: number;
  shortBreakMin: number;
  longBreakMin: number;
  roundsBeforeLong: number;
}

export interface PomodoroSnapshot extends PomodoroDurations {
  phase: PomodoroPhase;
  status: PomodoroStatus;
  round: number;
  phaseEndAt: number | null;
  remainingMs: number | null;
}

export const DEFAULT_POMODORO_DURATIONS: PomodoroDurations = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  roundsBeforeLong: 4,
};

export function getPhaseDurationMs(phase: PomodoroPhase, durations: PomodoroDurations): number {
  if (phase === 'short_break') return Math.max(1, durations.shortBreakMin) * 60_000;
  if (phase === 'long_break') return Math.max(1, durations.longBreakMin) * 60_000;
  return Math.max(1, durations.focusMin) * 60_000;
}

export function computeRemainingMs(snapshot: PomodoroSnapshot, nowMs: number): number {
  if (snapshot.status === 'running' && snapshot.phaseEndAt !== null) {
    return Math.max(0, snapshot.phaseEndAt - nowMs);
  }
  if (snapshot.status === 'paused' && snapshot.remainingMs !== null) {
    return Math.max(0, snapshot.remainingMs);
  }
  if (snapshot.status === 'waiting_next') {
    return 0;
  }
  return getPhaseDurationMs(snapshot.phase, snapshot);
}

/** Computes next phase and round after completing currentPhase (OQ-02: resets to 1 after long break). */
export function getNextPhaseAndRound(
  currentPhase: PomodoroPhase,
  currentRound: number,
  roundsBeforeLong: number
): { phase: PomodoroPhase; round: number } {
  if (currentPhase === 'focus') {
    if (currentRound >= Math.max(1, roundsBeforeLong)) {
      return { phase: 'long_break', round: currentRound };
    }
    return { phase: 'short_break', round: currentRound };
  }
  if (currentPhase === 'short_break') {
    return { phase: 'focus', round: currentRound + 1 };
  }
  return { phase: 'focus', round: 1 };
}

/** Formats remaining milliseconds as MM:SS (ceiling seconds so 00:00 only shows at 0ms). */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getPhaseLabel(phase: PomodoroPhase): string {
  if (phase === 'short_break') return 'Short Break';
  if (phase === 'long_break') return 'Long Break';
  return 'Focus';
}
