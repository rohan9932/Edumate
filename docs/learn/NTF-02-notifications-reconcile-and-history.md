# NTF-02: All Reminders, Reconcile Engine, and History Screen

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the full local notification reconcile engine and Notifications History screen: the pure 14-day / 60-pending planner in `src/lib/notifications.ts` + Jest tests, SQLite snapshot & `notifications` table upsert/cancel queries in `src/db/repositories/notifications.ts`, the serialized debounced `reconcileNotifications` / `requestReconcile` / `startNotificationReconciler` engine in `src/services/notifications/reconcile.ts` (wired into `src/app/_layout.tsx` on boot and `AppState` `'active'`), `useNotifications` hook, `NotificationsScreen`, and `src/app/notifications.tsx`.

## 2. Key Concepts (Plain Words)
- **Single Reconcile Loop:** Feature hooks never schedule/cancel OS notifications directly; they only call `requestReconcile()`, which debounces and diffs the next 14 days (capped at 60 items) against the `notifications` table and OS queue.
- **Global Exclusions:** Completed tasks, finished assignments, habits already done today, and archived semesters are excluded from planning so stale alerts are automatically cancelled.
- **History Source of Truth:** `NotificationsScreen` queries `notifications` where `fire_at <= Date.now()` and `is_cancelled = 0`, newest first, and surfaces an inline permission banner if OS permission is denied.

## 3. Data Flow
`DB writes / Boot / AppState active -> requestReconcile() -> loadPlannerSnapshot() -> planNotifications() (14d, max 60) -> diff & sync OS + notifications table -> useNotifications -> NotificationsScreen`

## 4. File Tour
- `src/lib/notifications.ts` & `src/lib/__tests__/notifications.test.ts` — Pure 14-day / 60-cap planner across all 5 reminder types + Jest tests.
- `src/db/repositories/notifications.ts` — `loadPlannerSnapshot`, `activeNotificationsQuery`, `getFuturePlannedRows`, `upsertPlannedNotification`, `markNotificationCancelled`.
- `src/services/notifications/reconcile.ts` & `index.ts` — Serialized reconcile loop, 350ms debounced `requestReconcile()`, and `startNotificationReconciler()`.
- `src/app/_layout.tsx` — Starts `startNotificationReconciler()` once `dbReady`.
- `src/hooks/notifications/useNotifications.ts`, `src/components/notifications/NotificationsScreen.tsx`, & `src/app/notifications.tsx` — History list, permission/exact-alarm banner, and thin route.

## 5. Try It Yourself (Small Exercise)
Create a task due tomorrow, a habit with a reminder time, an exam, an assignment, and a class entry; mark the task completed or archive the semester and verify `reconcileNotifications()` cancels the corresponding OS alerts.
