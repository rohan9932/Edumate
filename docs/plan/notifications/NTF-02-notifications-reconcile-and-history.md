# NTF-02: All Reminders, Reconcile Engine, and History Screen

- **Depends:** `NTF-01`, `TSK-01`, `HAB-01`, `CRS-02`, `RTN-01`
- **PD items to settle:** `PD-05`, `PD-07`
- **Read first:** `docs/NOTIFICATIONS.md`, `docs/screens/notifications.md`

## Goal
Implement the full 14-day / 60-pending notification reconcile engine across all domain types (daily task summary, habits, exams, assignments, classes), wire `requestReconcile()` on start/foreground/writes, and build the Notifications History screen.

## Overview for Learners
Instead of scattering "schedule notification" and "cancel notification" calls across 10 different screens (which easily gets out of sync), Edumate uses a single **reconcile** loop—similar to React's virtual DOM diffing. Whenever data changes, `reconcile()` computes the desired next 14 days of alerts and syncs the OS schedule to match.

## Files Owned
- `src/lib/notifications.ts`, `src/lib/__tests__/notifications.test.ts` (pure 14-day window + 60-cap planner)
- `src/db/repositories/notifications.ts`
- `src/services/notifications/reconcile.ts`, `index.ts`
- `src/hooks/notifications/useNotifications.ts`
- `src/components/notifications/NotificationsScreen.tsx`
- `src/app/notifications.tsx`

## Specification
1. **Pure planner (`src/lib/notifications.ts`):** Given tasks, habits, active semester courses/exams/assignments/routine, settings, and `now`:
   - Generate eligible alerts for the next 14 days (`fireAt > now`).
   - Exclude completed tasks, finished assignments, and archived semesters.
   - Sort chronologically and cap at 60 items.
2. **Reconcile:** Diff desired `dedupe_key` list against `notifications` table + OS scheduled list; cancel removed/stale OS notifications, schedule new ones, and update DB. Run on app start, `AppState` active, and debounced `requestReconcile()`.
3. **History screen:** Reads `notifications` where `fire_at <= Date.now()` and `is_cancelled = 0`, newest first. Shows permission banner if denied.

## Tasks
- [ ] Implement `src/lib/notifications.ts` (14-day planner + 60-cap + exclusions) + unit tests
- [ ] Implement `src/db/repositories/notifications.ts` and `reconcile.ts`
- [ ] Wire `reconcile()` on app start / foreground (`AppState`)
- [ ] Build `NotificationsScreen` and wire `src/app/notifications.tsx`

## Acceptance Checks
- [ ] `npm run check` passes (including `notifications.test.ts`)
- [ ] **Manual (test phone):** Verify alerts schedule for tasks/habits/exams/assignments/classes, cancel when completed/finished/archived, and appear in History after fire time

## Out of Scope
- Settings UI for notification preferences (`SET-01`).
