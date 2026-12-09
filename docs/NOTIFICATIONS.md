# Notifications Specification — Edumate

All notifications are **100% local** (`expo-notifications`). No push server, no background fetch.

---

## 1. Architecture & Reconcile Rules

1. **Single owner:** `src/services/notifications/` owns all OS scheduling and cancellation. Feature code **never** schedules notifications directly—it only calls `requestReconcile()` after relevant DB writes.
2. **When `reconcile()` runs:**
   - On app start (after migrations complete)
   - On app return to foreground (`AppState` → `'active'`)
   - Debounced after `requestReconcile()` from any feature write (tasks, habits, courses, exams, assignments, routine, archive, settings)
3. **Rolling 14-day window & 60-pending cap:**
   - Compute all eligible future alerts in the next **14 days** (excluding any whose `fire_at <= Date.now()`).
   - Cap at **60 pending OS notifications** (keeps future iOS support within Apple's 64-notification limit).
   - Compare desired alerts (by `dedupe_key`) against the `notifications` table and currently scheduled OS notifications (`getAllScheduledNotificationsAsync()`): cancel stale/removed ones, schedule missing ones, and update `os_notification_id`.
   - **Limitation (documented in UI/docs):** Reminders lapse if the app remains unopened for more than 14 days.
4. **History source of truth:**
   - The in-app Notifications screen reads from the `notifications` table where `fire_at <= Date.now()` and `is_cancelled = 0`, ordered newest first.
   - We do **not** rely on OS delivery callbacks while the app is killed.
5. **Global exclusions:**
   - Completed tasks, finished assignments, and **archived semesters** (all their courses, exams, assignments, routine entries) must **never** notify.

---

## 2. Permissions & Android Channels

- **First-launch permission prompt:** Request notification permission once on first app entry (after boot/migrations complete in `src/app/_layout.tsx`), and re-check in-context when enabling reminders in Settings/Notifications.
- **Android 13+ (`POST_NOTIFICATIONS`):** Handle denial gracefully (app remains fully usable; show an inline banner in Notifications/Settings if denied).
- **Android 12+ / 14+ (`SCHEDULE_EXACT_ALARM`):** Denied by default for new installs on Android 14+. Check exact-alarm status, explain why exact timing helps (Pomodoro & class alerts), and **degrade cleanly to approximate timing** if refused. Test on a physical phone.
- **Android 8.0+ (API 26) Notification Channels:**
  - `pomodoro_alert_v6` — Pomodoro phase end (high importance, bundled sound, `AndroidAudioUsage.ALARM` with `enforceAudibility` and `bypassDnd`, vibration)
  - `classes` — Upcoming class reminders (default/high)
  - `deadlines` — Exams & assignments (default)
  - `habits` — Habit reminders (default)
  - `daily_summary` — Daily task summary (low/default)
- For the system default sound, omit the Android channel `sound` option or pass `'default'` on notification content. Expo treats a supplied string as a bundled custom-sound filename; `null` makes the channel silent. On Android, the Pomodoro channel uses `assets/sounds/pomodoro.wav` (both on `pomodoro_alert_v6` with `AndroidAudioUsage.ALARM`, `enforceAudibility: true`, `bypassDnd: true` and notification content `sound: 'pomodoro.wav'`) so Pomodoro timeout audio follows the system Alarm volume and plays even when muted/DND; `src/services/pomodoroSound.ts` skips `expo-audio` playback on Android so Media volume does not override Alarm volume, while other platforms keep the looping `expo-audio` chime and `'pomodoro.wav'` notification sound. A new native build is required after changing bundled sounds or channel audio attributes. Android preserves existing channel settings, so `pomodoro_alert_v6` is a new channel with its own system settings. Other channels use the system default sound.

---

## 3. Notification Types

| Type | Trigger & Timing | Title / Body | Cancel Rule |
| --- | --- | --- | --- |
| **Daily task summary** | Daily at `settings.daily_summary_time` (default `08:00` per `PD-07`) when `daily_summary_enabled = 1` and there is at least 1 overdue or today task. | Title: `"Today's Tasks"` / Body: `"You have X tasks due today (Y overdue)."` | Cancelled if `daily_summary_enabled = 0` or 0 pending tasks for that day. |
| **Habit reminder** | On each **due day** (per `habit_schedules`) at `habit.reminder_time` (`PD-07`) when `habit_reminders_enabled = 1`. | Title: `habit.name` / Body: `habit.question` | Cancelled if habit deleted, reminder cleared, or habit already marked done for today. |
| **Exam alert** | **One** alert `N` days before `exam.date` (default `settings.exam_alert_lead_days = 2`) at `settings.exam_alert_time` (`08:00`). | Title: `"Upcoming Exam: <Course>"` / Body: `"<exam.title> on <date>"` | Cancelled if exam deleted, course deleted, or semester archived. |
| **Assignment reminder** | `settings.assignment_alert_lead_days` (default `1` day before per `PD-07`) at `settings.assignment_alert_time` (`08:00`) when `due_date` is set. | Title: `"Assignment Due: <Course>"` / Body: `"<title> is due tomorrow"` | Cancelled if `status === 'finished'`, `due_date` cleared, deleted, or semester archived. |
| **Class reminder** | `settings.class_alert_lead_min` (default `10` min per `PD-07`) before `routine_entry` start time on active days of the **active** semester. | Title: `"Class in 10 min: <Course>"` / Body: `"Room <room>"` | Cancelled if entry/course deleted, routine changed, or semester archived. |
| **Pomodoro phase end** | Scheduled immediately on Start/Resume for `phase_end_at` (bypasses 14-day batch). | Title: `"Focus Complete"` / `"Break Complete"` / Body: `"Tap to start next phase."` | Cancelled immediately on Pause, Reset, or after restore if `phase_end_at` already passed. |

When an active timer reaches zero in the foreground, request an immediate channel-aware notification without adding a one-second interval. Background delivery remains scheduled for the actual end time and can be delayed by Android's alarm permissions or battery management.
