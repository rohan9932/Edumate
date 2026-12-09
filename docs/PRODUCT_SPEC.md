# Product Specification — Edumate

Edumate is a minimal, offline-first study and productivity app.
- **Week:** Sunday to Saturday.
- **Data:** 100% local; SQLite is the single source of truth. No network, no user account.
- **Language:** English only.

---

## 1. Navigation & App Shell

### 1.1 Five Main Screens (Bottom Nav & Swipe)
The bottom navigation bar has exactly five items in this order:
1. **Home**
2. **Tasks**
3. **Pomodoro**
4. **Habits**
5. **Courses**

**Top bar on main screens:** Fixed above the swipeable pages (does not slide horizontally during tab swipes). Shows the app name (**Edumate**) in bold on the left, and Notifications icon and Settings icon on the right across all 5 main screens. No back button on main screens.

**Swipe behaviour:**
- Users can swipe horizontally between the five main screens in bottom-nav order.
- Swiping right-to-left (`←`) opens the screen to the right (e.g., Home → Tasks); swiping left-to-right (`→`) opens the screen to the left (e.g., Tasks → Home).
- No wrap-around at either end (Home does not wrap to Courses; Courses does not wrap to Home).
- The page follows the finger smoothly (native pager; no JS-driven page position).
- Active bottom-nav item highlights optimistically as soon as the user swipes toward the target tab (even before the page settles or finishes loading); tapping a nav item directly switches and highlights only the tapped tab immediately without flashing intermediate tabs along the way.
- Each main screen preserves its scroll position and local state across swipes.
- Swiping is disabled when a modal or bottom sheet is open, and on any screen opened on top of a main screen.
- Horizontally scrolling content inside a screen (e.g., a wide habit heatmap) captures horizontal gestures inside its own area; slightly diagonal vertical scrolling must not trigger a page swipe.
- Android system edge-back gesture keeps working.
- Lazy loading without heavy work on every swipe and no blank flash on first visit.

### 1.2 Secondary Screens & Back Button
Screens opened on top of a main screen:
- Routine
- Notifications (history)
- Settings
- Backup
- Archived semesters (list) and Archived semester detail
- Course detail
- Task detail
- Full-screen creation/edit forms (Task, Topic, Exam, Course, Habit, Routine entry)

**Back button rule:**
- Every secondary screen has a back button at the top-left of its top bar, followed by the title.
- Appearance: plain thin chevron pointing left (`lucide-react-native` `ChevronLeft`) in foreground colour, no label, no border, no filled background. Built using React Native Reusables ghost icon button at phone size (`h-10 w-10`) for a comfortable touch target.
- Built once in `src/components/layout/` and reused everywhere; no screen draws its own.
- Android system back button / gesture performs the same action as the top-left back button.
- If there is no screen to go back to (e.g., app launched from a notification), back navigates to **Home**.
- Modals and bottom sheets close on system back first before navigating back.

### 1.3 Quick-Add Floating Action Button
- The Tasks floating add button opens the full-screen Task creation form directly. The Courses floating quick-add button opens a menu with three creation actions:
  - **Task** → opens Task creation form
  - **Topic** → opens Topic creation form (requires picking a current-semester course)
  - **Exam** → opens Exam creation form (requires picking a current-semester course)
- If no current-semester course exists when choosing Topic or Exam, prompt/offer to create a course first.

---

## 2. Features

### Clock time display
- Display and select clock times throughout the app in 12-hour format with AM/PM (for example, `8:00 AM`). Store and schedule times as 24-hour `HH:MM`; countdown durations are unchanged.

### 2.1 Home Dashboard
Displays five sections in this exact order:
1. **Stat rings (1–4 user-selected in Settings; default Tasks, Habits, Classes, Exams):**
   - **Tasks ring:** `done / total` (e.g., `7/10`).
     - `done` = tasks completed today (including ones already cleared from the list via `hiddenAt`).
     - `total` = `done` + open tasks whose due date is today or earlier.
   - **Habits ring:** `done / total due today`.
   - **Classes ring:** `completed / total` classes scheduled today (based on class end time vs. current time).
   - **Exams ring:** `completed / total` active-semester exams in the current week (Sunday–Saturday).
   - **Pomodoro cycle ring:** completed focus rounds / `rounds_before_long` in the current cycle.
   - **Topics ring:** completed / total active-semester topics due this week (including overdue open topics).
   - **Assignments ring:** finished / total active-semester assignments.
2. **Today's classes:** Classes from the current semester's routine for today's weekday. This section is the entry point to the Routine screen:
   - No routine yet: empty area shows an **Add your routine** button that starts routine setup.
   - Routine exists: an **Open routine** button opens the Routine screen. If there are no classes today, display `"No classes today"`.
3. **Daily tasks:** Overdue and today's pending tasks, checkable in place.
4. **Topics to finish this week:** Open topics due this week (and overdue open topics per `PD-06`; undated topics excluded per `PD-06`).
5. **Upcoming exams:** Exams in the **current week only** (today through Saturday), each showing days left (`"Today"`, `"in 1 day"`, `"in 2 days"`, etc.).

**Acceptance criteria & edge cases:**
- If `total === 0` for either ring, render `0/0` cleanly with an empty ring track (no `NaN` or division by zero).
- Checking a task on Home immediately updates the Tasks ring and crosses out/updates the item consistently with the Tasks screen.

### 2.2 Routine
- **Visual model:** University routine grid (`docs/reference/routine-sample.pdf`) with days as rows and equal time slots as columns (e.g., Sunday–Thursday, 12 slots of 50 minutes from 08:00 to 18:00).
- **First visit:** Fixed 08:00–18:00 (8:00 AM–6:00 PM) schedule window. Ask for class slot duration in minutes (slot count is computed automatically), usual lab duration in theory-equivalent slots (default `3`), active days (preselected Sun–Thu per `PD-02`), and semester name if none exists yet (`PD-12`).
- **Adding/editing entries:**
  - Pick from existing current-semester courses. If none exist, offer to add a course.
  - Theory courses automatically take `1` slot; lab courses automatically take up to the configured lab slot count (e.g., `3` slots of 50 minutes).
  - Cell shows course (or short `code` per `PD-03`), room, and teacher (no section label field needed).
  - One slot may hold up to **two stacked entries** (overlapping placement asks before stacking per `PD-04`; tapping a stacked cell opens a sheet listing both entries for edit/delete).
- **Grid scrolling:** Scrolls horizontally with the day column and time header fixed.
- **Settings update:** Changing slot settings warns the user; entries that no longer fit are removed after confirmation (`PD-04`).
- **Out of scope:** Attendance tracking, class cancellation.

### 2.3 Tasks
- **CRUD:** Create, read, update, delete.
- **Fields:** `name` (required), `priority` (`P1`–`P4`, default `P4`), `description` (optional), `dueDate` (optional, `YYYY-MM-DD`).
- **Grouping & sorting:**
  1. Overdue pending (each showing its due date)
  2. Today
  3. Future
  4. Undated
  5. Completed tasks (when any exist)
  - Inside pending groups, sort by priority (`P1` first, `P4` last).
- **Detail view:** Tapping a task opens Task detail showing name, priority (with label + colour), date, and description, with edit/delete actions.
- **Forms:** Create and edit tasks on a full-screen form, prefilled when editing.
- **Completion & cleanup:**
  - Completing a task moves it into the **Completed tasks** section with a strikethrough line.
  - A compact **Delete all** button on the right side of the **Completed tasks** section header opens a confirmation dialog (`ConfirmModal`) to permanently delete all completed tasks at once.
  - Completed tasks are also removed automatically **24 hours** after completion.
  - **Ring preservation:** Completed tasks completed today continue counting toward today's Tasks ring count until deleted or permanently purged from SQLite once `completedAt` is older than 24 hours.
- **Out of scope:** Due time, per-task reminder, course link, recurrence, subtasks.

### 2.4 Pomodoro
- Standalone timer; not linked to tasks or courses.
- **Display & Phase selection:** Shrinking circular SVG progress ring around the centered `MM:SS` countdown; compact `Focus` / `Short` / `Long` phase selector buttons switch phases immediately when not running.
- **Defaults:** 25 min focus, 5 min short break, 15 min long break, long break after 4 rounds. All editable on the Pomodoro screen (`PD-10`).
- **Background & kill resilience:** Persist `phaseEndTimestamp` (epoch ms) in SQLite. Never rely on a running JS `setInterval` to track elapsed time. Compute remaining time from `phaseEndTimestamp - Date.now()`.
- **Notifications & Alert:** Schedule a local notification for `phaseEndTimestamp` when starting/resuming; cancel it on pause or reset. When a phase ends, vibrate the phone and play the bundled Pomodoro alert on Android; other platforms use their default notification sound.
- **Phase transition:** When a phase ends, the next phase waits for a user tap (`PD-10`). After `rounds_before_long` (default 4) focus rounds and 1 long break, the round counter resets to `1` automatically. No session history is stored.

### 2.5 Habits
- **Create/edit fields:** `name` (required), `question` (yes/no prompt, required), `frequency` (`every N days`, `N >= 1`, where `1` = daily), `reminder` (optional time of day, `PD-07`), `notes` (optional).
- **Forms:** Create a habit on a full-screen form; editing an existing habit uses the edit dialog.
- **Marking:** Only **today's due occurrence** can be marked done/undone. **Past days are never editable.**
- **Heatmap & streak:**
  - Each habit has a calendar heatmap defaulting to the **current month**, showing **done**, **missed**, and **not-scheduled** days.
  - **Streak:** Consecutive due occurrences marked done. An unmarked **today** does not break the streak until today ends.
- **Schedule history:** Changing `N` applies from today onward and must **not** rewrite past history (stored in `habit_schedules` versioned by `effectiveFrom` date).

### 2.6 Courses and Semesters
- **Courses list:** Shows **current semester courses only**, split into **Theory** and **Lab** sections. A lab is a separate course from its theory course, distinguished without colour (text badge and bar style).
- **Course fields:** `name` (required), `code` (optional, `PD-03`), `teacherName`, `overview`, `credit` (decimals allowed, e.g., `1.5`, `3.0`), `type` (`theory` | `lab`).
- **Deleting a course:** Shows a confirmation warning modal, then cascades deletion to its topics, assignments, exams, and routine entries.
- **Course detail** has three sections:
  - **Due topics:** `title`, optional `dueDate`, `isDone` state.
  - **Assignments:** `title`, `status` (`Not started` default, `Working`, `Finished`), optional `description` & `dueDate` (`PD-05`).
  - **Exams:** `title` (required), `date` (required), linked to a course (`PD-05`).
- **No marks or grade/CGPA tracking.**
- **Archive semester:**
  - "Archive semester" button (`PD-12`: on Courses screen) opens a warning modal.
  - On confirm: current semester is marked archived (data kept), its courses and routine disappear from active views, its scheduled reminders are cancelled, and a new semester can be started.
- **Archived semesters screen (read-only):**
  - Lists all archived semesters (with an empty state if none).
  - Each archived semester can be **Revived** (restored as the active semester; if an active semester already exists, a warning modal confirms archiving the current semester before reviving), and a **Delete all** button permanently deletes all archived semesters after confirmation.
  - Opening one shows its Theory and Lab courses, each course's details, topics, assignments, exams, and that semester's routine grid.
  - Items inside an archived semester cannot be edited or marked while archived, and never appear on Home or in notifications.

### 2.7 Notifications
See [NOTIFICATIONS.md](file:///home/rohan/Documents/Edumate/docs/NOTIFICATIONS.md) for exact rules. Summary:
- Local notifications only: daily task summary, per-habit reminders, one exam alert `N` days before (default `2`, user adjustable), class reminders, assignment reminders.
- Top bar Notifications icon opens an in-app **history** list.
- Finished assignments, completed tasks, and archived semesters must never notify.

### 2.8 Settings
- Theme switcher (`Light`, `Dark`, `System`; default `System`, `PD-09`).
- Vibration (haptic) toggle.
- Notification preferences (enable/disable types, default times/lead days).
- **"Backup"** row that opens the Backup screen.

### 2.9 Backup
See [BACKUP.md](file:///home/rohan/Documents/Edumate/docs/BACKUP.md) for full details.
- **Android Auto Backup** (`android.allowBackup: true`): OS-managed backup of SQLite up to 25 MB; Backup screen explains how it works and where the phone setting lives (no in-app toggle, no invented timestamp).
- **Manual export and import:** Versioned JSON export via `expo-sharing`, import via `expo-document-picker` with animated loading screen showing real progress, warning modal, and local safety copy before replacing data.

---

## 3. Explicitly Out of Scope (v1)

Attendance, class cancellation, marks or CGPA, Pomodoro linked to courses or tasks, extra languages, user accounts or sign-in, Google Drive API or other in-app cloud backup, servers, analytics, ads, editing archived semesters, due times or subtasks on tasks.
