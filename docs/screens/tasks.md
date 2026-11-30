# Screen: Tasks

**Route:** `/(tabs)/tasks` (Tab 2 of 5, swipeable)  
**Component:** `src/components/tasks/TasksScreen.tsx`  
**Chunk:** `TSK-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar
+---------------------------------------+
| [Clear completed] (when any completed)|
|                                       |
| OVERDUE                               |
| [ ] Submit assignment   [P1] 2026-11-28|
|                                       |
| TODAY                                 |
| [ ] Review notes        [P2]          |
| [x] ~~Buy notebook~~    [P4]          |  <- Strikethrough; auto-purged 24h
|                                       |
| FUTURE                                |
| [ ] Prepare slides      [P3] 2026-12-03|
|                                       |
| UNDATED                               |
| [ ] Organize desk       [P4]          |
+---------------------------------------+
|                              ( + )    |  <- FloatingAddButton
| Home | Tasks | Pomodoro | Habits | Crs|
+---------------------------------------+
```

## Components Used
- `TopBar`, `ScreenShell`, `FlashList`, `FormDialog` (`TaskFormModal`), `Checkbox`, `Badge` (priority `P1`–`P4` with label + `PD-15` colour), `Button` (`Clear completed`), `FloatingAddButton`, `EmptyState`.

## States
- **Empty:** `EmptyState` (`"No tasks yet"`, CTA `"Add a task"`).
- **Completed:** Row shows strikethrough text; remains visible for 24h unless user taps **Clear completed** (which sets `hidden_at` so today's Home ring count is preserved).

## Actions
- Tap checkbox → toggles `completed_at`, triggers light haptic, calls `requestReconcile()`.
- Tap task row → `/tasks/[id]` (Task Detail).
- Tap **Clear completed** → sets `hidden_at = Date.now()` on all visible completed tasks.
- Tap FAB (`+`) → opens `TaskFormModal` (`FormDialog` overlayed dialog) or Quick-Add menu (`QAD-01`).
