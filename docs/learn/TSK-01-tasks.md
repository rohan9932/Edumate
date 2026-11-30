# TSK-01: Tasks Tab (CRUD, Grouping, 24h Cleanup, Detail)

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the full Tasks feature end to end: pure grouping/priority-sorting/cleanup rules in `src/lib/tasks.ts` with unit tests, Drizzle SQLite CRUD queries in `src/db/repositories/tasks.ts`, the reactive `useTasks` and `useTaskDetail` hooks in `src/hooks/tasks/useTasks.ts`, the main `TasksScreen` (`FlashList` + Clear completed + `FloatingAddButton`), `TaskFormModal` (centered overlayed `FormDialog`), `TaskRow`, secondary `TaskDetailScreen`, and thin routes (`src/app/(tabs)/tasks.tsx`, `src/app/tasks/[id].tsx`).

## 2. Key Concepts (Plain Words)
- **Soft-Hide vs. 24-Hour Auto-Purge (`hiddenAt`):** Tapping **Clear completed** sets `hiddenAt` on visible completed tasks instead of deleting them immediately. That hides them from the Tasks list while keeping their `completedAt` intact for Today's Tasks summary ring math. Any completed task older than 24 hours is permanently deleted on screen mount and when the app returns to foreground (`AppState` `'active'`).
- **Four Fixed Groups Sorted by Priority (`P1..P4`):** Visible tasks are classified relative to today's local `YYYY-MM-DD` date (`Overdue` -> `Today` -> `Future` -> `Undated`), with uncompleted tasks ordered before completed tasks, then `P1..P4` priority (`PRIORITY_COLORS` per `PD-15`), then due date/creation order.
- **Unidirectional Layering:** Route files only render top-level screen components; screens call `useTasks`/`useTaskDetail` hooks; hooks talk to `tasks.ts` repository functions and trigger `triggerLightHaptic()` + `requestReconcile()`.

## 3. Data Flow
`TasksRoute / TaskDetailRoute -> TasksScreen / TaskDetailScreen -> useTasks / useTaskDetail (useLiveQuery + AppState purge) -> tasks repository (Drizzle SQLite) + lib/tasks pure helpers`

## 4. File Tour
- `src/lib/tasks.ts` & `src/lib/__tests__/tasks.test.ts` — Pure grouping, sorting, ring counting (`computeTasksRingStats`), `hiddenAt` preservation, and 24-hour purge predicates + Jest tests.
- `src/db/repositories/tasks.ts` — Live Drizzle queries (`allTasksQuery`, `taskByIdQuery`) and mutations (`createTask`, `updateTask`, `toggleTaskCompletion`, `clearCompletedTasks`, `deleteTask`, `purgeExpiredCompletedTasks`).
- `src/hooks/tasks/useTasks.ts` — Live `useTasks()` and `useTaskDetail()` hooks with mount/foreground 24h cleanup, haptics, and notification reconcile trigger.
- `src/components/tasks/TaskRow.tsx` — Memoized task row with `Checkbox`, strikethrough title, Overdue/Future due date display, and `PD-15` priority `Badge`.
- `src/components/tasks/TaskFormModal.tsx` — Overlayed `FormDialog` Add/Edit form with name validation, `P1..P4` priority selector, `DateTimePicker` due date, and notes.
- `src/components/tasks/TasksScreen.tsx` — Main Tasks screen with `FlashList` section headers, conditional **Clear completed** action, empty state, and Quick-Add FAB.
- `src/components/tasks/TaskDetailScreen.tsx` — Secondary detail screen with completion toggle + timestamp, metadata card, Edit modal, Delete confirmation modal, and missing-task fallback.
- `src/app/(tabs)/tasks.tsx` & `src/app/tasks/[id].tsx` — Thin Expo Router entry points.

## 5. Try It Yourself (Small Exercise)
Create four tasks—one due yesterday (`P2`), one due today (`P1`), one due next week (`P3`), and one undated (`P4`)—verify they appear in `Overdue -> Today -> Future -> Undated` order, complete two of them, tap **Clear completed**, and confirm `computeTasksRingStats` still counts today's cleared completed task for `HME-01`.
