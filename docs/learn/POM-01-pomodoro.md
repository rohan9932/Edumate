# POM-01: Pomodoro Timer

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the standalone Pomodoro timer end to end: pure phase-transition and timestamp-based restore math in `src/lib/pomodoro.ts` + Jest tests, SQLite persistence (`pomodoro_state` + active `pomodoro` notification tracking) in `src/db/repositories/pomodoro.ts`, the reactive `usePomodoro` hook with `250ms` UI tick and `AppState` wake sync, `PomodoroScreen` featuring a constantly shrinking circular SVG progress ring around the centered `MM:SS` countdown + on-screen editable durations, and the thin `src/app/(tabs)/pomodoro.tsx` route.

## 2. Key Concepts (Plain Words)
- **Timestamp Persistence (`phaseEndAt`):** Instead of relying on a JS timer in the background, `phase_end_at` is saved in SQLite on Start/Resume and `remaining = phaseEndAt - Date.now()` is recomputed on render and `AppState` `'active'`.
- **Shrinking Progress Ring:** `computeRingMetrics(remainingMs, totalPhaseMs)` drives the SVG `Circle` `strokeDashoffset` so the ring starts full and shrinks smoothly to empty as time counts down, framing the centered `MM:SS` clock.
- **Manual Next-Phase Tap (`PD-10`, `OQ-02`):** When `phaseEndAt` passes, the timer enters `waiting_next` until the user taps **Start Focus** / **Start Break**; after `roundsBeforeLong` focus rounds and 1 long break, `round` resets to `1`.

## 3. Data Flow
`PomodoroRoute -> PomodoroScreen -> usePomodoro (useLiveQuery + 250ms tick + AppState) -> pomodoro repository + lib/pomodoro + notifications scheduler`

## 4. File Tour
- `src/lib/pomodoro.ts` & `src/lib/__tests__/pomodoro.test.ts` — `getPhaseDurationMs`, `computeRemainingMs`, `getNextPhaseAndRound`, `formatCountdown` + Jest tests.
- `src/db/repositories/pomodoro.ts` — `pomodoroStateQuery`, `ensurePomodoroRow`, `savePomodoroState`, `updatePomodoroDurations`, and `pomodoro:active` notification row helpers.
- `src/hooks/pomodoro/usePomodoro.ts` — Live state, phase-end notification schedule/cancel, `startOrResume`, `pause`, `reset`, `startNextPhase`, `setDurations`.
- `src/components/pomodoro/PomodoroScreen.tsx` & `src/app/(tabs)/pomodoro.tsx` — Shrinking SVG ring with centered countdown, controls, editable durations card, and thin route.

## 5. Try It Yourself (Small Exercise)
Start a 25-minute Focus timer, watch the ring shrink smoothly around `25:00`, kill the app for 30 seconds, reopen it to verify the exact remaining time and ring progress, and pause/reset to confirm the scheduled phase-end notification cancels.
