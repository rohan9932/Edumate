# NTF-01: Notification Base (Permissions, Channels, Scheduling Wrapper)

- **Depends:** `FND-03`, `FND-04`
- **PD items to settle:** none
- **Read first:** `docs/NOTIFICATIONS.md`

## Goal
Implement the `expo-notifications` wrapper: Android 8.0+ channels, in-context `POST_NOTIFICATIONS` permission request, Android 12+/14+ `SCHEDULE_EXACT_ALARM` check with graceful approximate fallback, and low-level schedule/cancel helpers.

## Overview for Learners
Android handles notifications differently across versions: Android 8 requires Notification Channels, Android 13 requires runtime permission, and Android 14 restricts exact alarms. Isolating all OS details inside `src/services/notifications/` keeps the rest of the app clean and cross-platform ready.

## Files Owned
- `src/services/notifications/channels.ts`
- `src/services/notifications/permissions.ts`
- `src/services/notifications/scheduler.ts`
- `src/services/notifications/index.ts` (replaces stub from `FND-03`, still keeping `requestReconcile()` safe until `NTF-02`)

## Specification
1. **Channels (Android 8.0+):** Create `pomodoro`, `classes`, `deadlines`, `habits`, `daily_summary`.
2. **Permissions:** Provide `ensureNotificationPermission()` (in-context) and `checkExactAlarmPermission()` (with explanation helper and approximate fallback).
3. **Scheduler wrapper:** `scheduleLocalNotification(...)`, `cancelLocalNotification(osId)`, `getAllScheduledNotifications()`.

## Tasks
- [ ] Create Android notification channels in `channels.ts`
- [ ] Implement permission & exact-alarm helpers in `permissions.ts`
- [ ] Implement `scheduler.ts` wrapper around `expo-notifications`
- [ ] Update `src/services/notifications/index.ts` exports

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone + Android 8 check):** Verify channels register on API 26+, permission prompt works on Android 13+, and exact-alarm check degrades cleanly on Android 14+

## Out of Scope
- Domain reminder rules, 14-day reconcile loop, and Notification History screen (`NTF-02`).
