# POM-01: Pomodoro Timer

- **Depends:** `NTF-01`
- **PD items to settle:** `PD-10`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.4), `docs/screens/pomodoro.md`

## Goal
Build the standalone Pomodoro timer that persists `phase_end_at` in SQLite so it stays accurate across backgrounding and app kills, schedules/cancels its end notification, and lets users edit durations on-screen.

## Overview for Learners
Never trust `setInterval` in JavaScript for a 25-minute timer—Android will pause JS when the screen locks. Instead, we store the exact end timestamp (`Date.now() + 25 * 60 * 1000`) in SQLite and compute `phase_end_at - Date.now()` whenever the UI renders or the app wakes up.

## Files Owned
- `src/lib/pomodoro.ts`, `src/lib/__tests__/pomodoro.test.ts`
- `src/db/repositories/pomodoro.ts`
- `src/hooks/pomodoro/usePomodoro.ts`
- `src/components/pomodoro/PomodoroScreen.tsx`
- `src/app/(tabs)/pomodoro.tsx`

## Specification
1. **Defaults & UI:** 25 min focus, 5 min short break, 15 min long break, long break after 4 rounds. All editable on-screen (`PD-10`). Circular SVG progress ring shrinks with remaining time around the centered `MM:SS` countdown, with `Focus` / `Short` / `Long` phase selector buttons.
2. **State machine (`src/lib/pomodoro.ts`):** `idle`, `running`, `paused`, `waiting_next`. When `phase_end_at <= Date.now()`, transition to `waiting_next` so the user taps to start the next phase (`PD-10`). After `rounds_before_long` focus rounds and 1 long break, reset `round` to `1` automatically.
3. **Notifications & Timer-End Alert:** On Start/Resume, schedule local notification for `phase_end_at` via `NTF-01` scheduler. On Pause/Reset, cancel it immediately. When a phase ends, vibrate the phone and ring its default alert/notification sound.

## Tasks
- [x] Implement `src/lib/pomodoro.ts` (phase transitions, restore math) + unit tests
- [x] Implement `src/db/repositories/pomodoro.ts` and `usePomodoro` hook (AppState listener + display tick)
- [x] Build `PomodoroScreen` and wire `src/app/(tabs)/pomodoro.tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `pomodoro.test.ts`)
- [ ] **Manual (test phone):** Start timer, kill app completely, wait 30s, reopen and verify remaining time is exact; verify notification fires on phase end and cancels on pause/reset

## Out of Scope
- Linking Pomodoro to tasks/courses, session history.
