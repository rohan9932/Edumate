# NTF-01: Notification Base (Permissions, Channels, Scheduling Wrapper)

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We replaced the `FND-03` stub (`src/services/notifications.ts`) with the `src/services/notifications/` module wrapping `expo-notifications` for SDK 58: Android 8.0+ notification channels and foreground handler in `channels.ts`, in-context `POST_NOTIFICATIONS` and Android 14+ exact-alarm status helpers in `permissions.ts`, local schedule/cancel wrappers in `scheduler.ts`, and the barrel exports (plus safe `requestReconcile()` stub for `NTF-02`) in `index.ts`.

## 2. Key Concepts (Plain Words)
- **Android 8.0+ Channels:** All five channels (`pomodoro`, `classes`, `deadlines`, `habits`, `daily_summary`) are registered with explicit `AndroidImportance` and vibration settings so users can customize them in Android system settings.
- **In-Context Permissions & Exact-Alarm Fallback:** `ensureNotificationPermission()` requests `POST_NOTIFICATIONS` only when called in context, and `checkExactAlarmPermission()` detects Android 14+ approximate-timing restrictions and provides an explanation + system settings link without blocking app usage.
- **OS Isolation:** Keeping all `expo-notifications` calls inside `src/services/notifications/` ensures feature code never schedules OS alerts directly.

## 3. Data Flow
`Feature hooks / Pomodoro -> src/services/notifications/index.ts -> channels.ts / permissions.ts / scheduler.ts -> expo-notifications`

## 4. File Tour
- `src/services/notifications/channels.ts` — Registers the 5 Android channels (`pomodoro`, `classes`, `deadlines`, `habits`, `daily_summary`) and configures `setNotificationHandler`.
- `src/services/notifications/permissions.ts` — `getNotificationPermissionStatus`, `ensureNotificationPermission`, `checkExactAlarmPermission`, and `openNotificationSystemSettings`.
- `src/services/notifications/scheduler.ts` — `scheduleLocalNotification`, `cancelLocalNotification`, `cancelAllLocalNotifications`, and `getAllScheduledNotifications`.
- `src/services/notifications/index.ts` — Public exports and safe `requestReconcile()` stub until `NTF-02`.

## 5. Try It Yourself (Small Exercise)
Call `registerNotificationChannels()` and `ensureNotificationPermission()` on an Android 8+ / 13+ dev build, schedule a test alert 10 seconds in the future via `scheduleLocalNotification(...)`, and inspect it with `getAllScheduledNotifications()`.
