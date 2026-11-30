import {
  computeRemainingMs,
  DEFAULT_POMODORO_DURATIONS,
  formatCountdown,
  getNextPhaseAndRound,
  getPhaseDurationMs,
} from '@/lib/pomodoro';

describe('pomodoro helpers', () => {
  it('computes remaining time from phaseEndAt across background/app kill', () => {
    const startMs = 1_000_000;
    const endMs = startMs + 25 * 60_000;

    expect(
      computeRemainingMs(
        {
          ...DEFAULT_POMODORO_DURATIONS,
          phase: 'focus',
          status: 'running',
          round: 1,
          phaseEndAt: endMs,
          remainingMs: null,
        },
        startMs + 30_000
      )
    ).toBe(25 * 60_000 - 30_000);

    expect(
      computeRemainingMs(
        {
          ...DEFAULT_POMODORO_DURATIONS,
          phase: 'focus',
          status: 'running',
          round: 1,
          phaseEndAt: endMs,
          remainingMs: null,
        },
        endMs + 5_000
      )
    ).toBe(0);
  });

  it('cycles rounds and resets to round 1 after long break (OQ-02)', () => {
    expect(getNextPhaseAndRound('focus', 1, 4)).toEqual({ phase: 'short_break', round: 1 });
    expect(getNextPhaseAndRound('short_break', 1, 4)).toEqual({ phase: 'focus', round: 2 });
    expect(getNextPhaseAndRound('focus', 4, 4)).toEqual({ phase: 'long_break', round: 4 });
    expect(getNextPhaseAndRound('long_break', 4, 4)).toEqual({ phase: 'focus', round: 1 });
  });

  it('formats countdown cleanly as MM:SS and computes phase durations', () => {
    expect(formatCountdown(25 * 60_000)).toBe('25:00');
    expect(formatCountdown(59_100)).toBe('01:00');
    expect(formatCountdown(59_000)).toBe('00:59');
    expect(formatCountdown(0)).toBe('00:00');
    expect(getPhaseDurationMs('long_break', DEFAULT_POMODORO_DURATIONS)).toBe(15 * 60_000);
  });
});
