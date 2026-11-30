# QAD-01: Quick Add

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-12-01

## 1. What Was Built
We implemented the Quick-Add floating menu and full-screen creation forms end to end: `useQuickAdd` in `src/hooks/quick-add/useQuickAdd.ts`, the shared `QuickAddMenu` in `src/components/common/QuickAddMenu.tsx` (wired into both `TasksScreen` and `CoursesScreen`), `QuickCoursePicker`, `QuickTaskForm`, `QuickTopicForm`, `QuickExamForm`, and the thin Expo Router routes in `src/app/quick-add/task.tsx`, `topic.tsx`, and `exam.tsx`.

## 2. Key Concepts (Plain Words)
- **Shared `QuickAddMenu` in `common/`:** Putting `QuickAddMenu` in `src/components/common/` lets both `TasksScreen` and `CoursesScreen` trigger the 3-action Quick-Add overlay (`New Task`, `New Topic`, `New Exam`) without violating the no-cross-feature-imports rule.
- **No-Course Fallback:** Choosing **New Topic** or **New Exam** when the current semester has no courses yet presents an inline course-creation card (and semester name prompt if needed) so the user isn't blocked.

## 3. Data Flow
`TasksScreen / CoursesScreen -> QuickAddMenu -> /quick-add/(task|topic|exam) -> Quick*Form -> useQuickAdd -> tasks / courseItems / courses repositories + requestReconcile()`

## 4. File Tour
- `src/hooks/quick-add/useQuickAdd.ts` — Live active semester/courses + `saveTask`, `saveTopic`, `saveExam`, and `createCourseForQuickAdd`.
- `src/components/common/QuickAddMenu.tsx` — FAB + backdrop + 3-option Quick-Add menu with Android back dismissal.
- `src/components/quick-add/QuickCoursePicker.tsx`, `QuickTaskForm.tsx`, `QuickTopicForm.tsx`, `QuickExamForm.tsx` — Full-screen forms with inline validation and `DateTimePicker` (`minimumDate={new Date()}`).
- `src/app/quick-add/task.tsx`, `topic.tsx`, `exam.tsx` — Thin Expo Router entry points.

## 5. Try It Yourself (Small Exercise)
Tap the `+` FAB on Tasks or Courses, open **New Task**, **New Topic**, and **New Exam**, and verify that saving triggers haptics, reconciles reminders, and returns to the previous screen.
