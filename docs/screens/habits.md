# Screen: Habits

**Route:** `/(tabs)/habits` (Tab 4 of 5, swipeable)  
**Component:** `src/components/habits/HabitsScreen.tsx`  
**Chunk:** `HAB-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar (Add Habit in body)
+---------------------------------------+
|  +---------------------------------+  |
|  | Read 20 pages        Streak: 5  |  |
|  | "Did you read 20 pages today?"  |  |
|  | Every 1 day • Reminder 21:00    |  |
|  | [x] Done today                  |  |  <- Only today's due occurrence
|  | [][][][][][][][][][][][][][][]  |  <- CalendarHeatmap (horizontal)
|  +---------------------------------+  |
+---------------------------------------+
| Home | Tasks | Pomodoro | Habits | Crs|
+---------------------------------------+
```

## Components Used
- `TopBar`, `ScreenShell`, `FlashList`, `Card`, `Checkbox`, `Button`, `CalendarHeatmap` (horizontal scroll inside card; captures horizontal swipe), `BottomSheet` / form for create/edit, `ConfirmModal`, `EmptyState`.

## States
- **Empty:** `EmptyState` (`"No habits yet"`, CTA `"Create habit"`).
- **Today not due** (when `N > 1` and today is not scheduled): Checkbox disabled/labeled `"Next due on <date>"`.
- **Past days:** Rendered in `CalendarHeatmap` (defaults to the **current month**) as done / missed / not-scheduled; **never editable**.

## Actions
- Toggle today's checkbox → upserts/deletes `habit_logs` for today, updates streak, calls `requestReconcile()`.
- Tap `+ New` or Edit → opens Habit form (`name`, `question`, `frequency N >= 1`, optional `reminder_time`, optional `notes`). Changing `N` inserts a new `habit_schedules` row effective today without altering past history.
- Delete habit → `ConfirmModal` → deletes habit and cascades schedules/logs, calls `requestReconcile()`.
