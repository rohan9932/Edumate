# Screen: Tasks

**Route:** `/(tabs)/tasks` (Tab 2 of 5, swipeable)  
**Component:** `src/components/tasks/TasksScreen.tsx`  
**Chunk:** `TSK-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar
+---------------------------------------+
| OVERDUE                               |
| [ ] Submit assignment   [P1] 2026-11-28|
|                                       |
| TODAY                                 |
| [ ] Review notes        [P2]          |
|                                       |
| FUTURE                                |
| [ ] Prepare slides      [P3] 2026-12-03|
|                                       |
| UNDATED                               |
| [ ] Organize desk       [P4]          |
|                                       |
| COMPLETED TASKS          [Delete all] |
| [x] ~~Buy notebook~~    [P4]          |  <- Strikethrough; auto-purged 24h
+---------------------------------------+
|                              ( + )    |  <- FloatingAddButton
| Home | Tasks | Pomodoro | Habits | Crs|
+---------------------------------------+
```

## Components Used
- `TopBar`, `ScreenShell`, `FlashList`, `FormDialog` (`TaskFormModal`), `ConfirmModal` (delete all completed), `Checkbox`, `Badge` (priority `P1`–`P4` with label + `PD-15` colour), `Button`, `FloatingAddButton`, `EmptyState`.

## States
- **Empty:** `EmptyState` (`"No tasks yet"`, CTA `"Add a task"`).
- **Completed:** Completed tasks move into **COMPLETED TASKS** with strikethrough text and remain visible for 24h unless deleted.

## Actions
- Tap checkbox → toggles `completed_at`, triggers light haptic, calls `requestReconcile()`.
- Tap task row → `/tasks/[id]` (Task Detail).
- Tap **Delete all** (right side of **COMPLETED TASKS** header) → opens `ConfirmModal`, deletes all completed tasks on confirm, calls `requestReconcile()`.
- Tap FAB (`+`) → opens `TaskFormModal` (`FormDialog` overlayed dialog) or Quick-Add menu (`QAD-01`).
- **Due date picker**: Only today and future dates are selectable (`minimumDate={new Date()}`). Past dates are disabled and cannot be tapped.
