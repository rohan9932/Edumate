# QAD-01: Quick Add

- **Depends:** `TSK-01`, `CRS-02`
- **PD items to settle:** `PD-11`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 1.3), `docs/screens/quick-add.md`

## Goal
Implement the Quick-Add menu triggered by `FloatingAddButton` on Home, Tasks, and Courses, along with full-screen creation forms for Task, Topic, and Exam.

## Overview for Learners
Quick Add lets the user capture a Task, Topic, or Exam from anywhere in 2 taps. Notice we keep Quick Add in `src/components/quick-add/` and import repositories/hooks rather than importing from `tasks/` or `courses/` feature folders.

## Files Owned
- `src/hooks/quick-add/useQuickAdd.ts`
- `src/components/quick-add/QuickAddMenu.tsx`, `QuickTaskForm.tsx`, `QuickTopicForm.tsx`, `QuickExamForm.tsx`
- `src/app/quick-add/task.tsx`, `src/app/quick-add/topic.tsx`, `src/app/quick-add/exam.tsx`

## Specification
1. **Menu:** `FloatingAddButton` on Home, Tasks, and Courses (`PD-11`) opens menu with **Task**, **Topic**, **Exam**.
2. **Forms:** Full-screen forms with `TopBar` secondary back button. Topic and Exam require picking a current-semester course (if none exist, offer to create a course first).
3. **Save:** Writes to SQLite via repositories, triggers haptic, calls `requestReconcile()`, shows `Toast`, and navigates back.

## Tasks
- [ ] Implement `useQuickAdd` hook
- [ ] Build `QuickAddMenu` and full-screen forms (`QuickTaskForm`, `QuickTopicForm`, `QuickExamForm`)
- [ ] Wire routes in `src/app/quick-add/` and connect `FloatingAddButton` on Home, Tasks, Courses

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** Open Quick-Add from Home, Tasks, and Courses; create a Task, Topic, and Exam; verify no-course prompt when semester has no courses

## Out of Scope
- Quick-adding habits or routine entries.
