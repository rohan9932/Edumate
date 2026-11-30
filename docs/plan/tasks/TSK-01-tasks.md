# TSK-01: Tasks

- **Depends:** `FND-03`, `FND-04`
- **PD items to settle:** `PD-15`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.3), `docs/screens/tasks.md`, `docs/screens/task-detail.md`

## Goal
Implement full Task CRUD, priority-sorted date grouping (Overdue, Today, Future, Undated), strikethrough completion, 24-hour auto-purge with `hiddenAt` ring preservation, and the Task Detail screen.

## Overview for Learners
Notice how we separate **pure sorting/cleanup logic** (`src/lib/tasks.ts`) from **SQLite storage** (`src/db/repositories/tasks.ts`). That lets us unit-test edge cases—like "clearing a completed task hides it without lowering today's ring"—in milliseconds with Jest.

## Files Owned
- `src/lib/tasks.ts`, `src/lib/__tests__/tasks.test.ts`
- `src/db/repositories/tasks.ts`
- `src/hooks/tasks/useTasks.ts`
- `src/components/tasks/TasksScreen.tsx`, `TaskDetailScreen.tsx`, `TaskRow.tsx`, `TaskFormModal.tsx`
- `src/app/(tabs)/tasks.tsx`, `src/app/tasks/[id].tsx`

## Specification
1. **Fields:** `name` (required), `priority` (`P1`–`P4`, default `P4`), `description` (optional), `dueDate` (optional `YYYY-MM-DD`).
2. **Grouping & sorting:** Overdue pending (show due date), Today, Future, Undated (sorted `P1` → `P4`), followed by Completed Tasks (`COMPLETED TASKS` section with a right-side `Delete all` button). Priority always displays text label + `PD-15` colour.
3. **Completion & 24h cleanup:** Checking sets `completedAt = Date.now()`, moves the row to **Completed Tasks** with strikethrough. **Delete all** opens `ConfirmModal` and deletes all completed tasks on confirmation. Purge rows where `completedAt < Date.now() - 24h` on load/app active.
4. **Task Detail:** Displays name, priority, date, description, toggle, edit, and delete (`ConfirmModal`).

## Tasks
- [x] Implement `src/lib/tasks.ts` (grouping, priority sort, ring math, 24h purge predicate) + unit tests
- [x] Implement `src/db/repositories/tasks.ts` and `useTasks` hook
- [x] Build `TasksScreen` (`FlashList`) and `TaskFormModal`
- [x] Build `TaskDetailScreen` and wire `src/app/(tabs)/tasks.tsx` and `src/app/tasks/[id].tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `tasks.test.ts`)
- [ ] **Manual (test phone):** Create tasks across all 4 groups, check/uncheck, open Task Detail, edit and delete

## Out of Scope
- Due times, per-task reminders, subtasks, recurrence, course links.
