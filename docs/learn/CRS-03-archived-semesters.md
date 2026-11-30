# CRS-03: Archived Semesters Screen (Read-Only)

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the read-only Archived Semesters list and detail screens: `useArchivedSemesters` and `useArchivedSemesterDetail` in `src/hooks/courses/useArchivedSemesters.ts`, `ArchivedSemestersScreen` (with `EmptyState`, per-semester **Revive** button with active-semester override warning, and **Delete all** button with `ConfirmModal`), `ArchivedSemesterDetailScreen` (expandable read-only Theory/Lab course cards showing topics, assignments, and exams + `<RoutineGrid readOnly />`), and thin routes in `src/app/archived-semesters/index.tsx` and `src/app/archived-semesters/[id].tsx`.

## 2. Key Concepts (Plain Words)
- **Strict Read-Only Guarantees:** Historical semester data is never mutated—no checkboxes, add/edit/delete buttons, or editable routine cells exist on either screen.
- **Reusing `RoutineGrid` (`readOnly={true}`):** `ArchivedSemesterDetailScreen` passes `readOnly` to `src/components/common/RoutineGrid.tsx` so the exact same horizontal-scroll timetable renders without any interactive handlers.

## 3. Data Flow
`ArchivedSemestersRoute / ArchivedSemesterDetailRoute -> ArchivedSemestersScreen / ArchivedSemesterDetailScreen -> useArchivedSemesters / useArchivedSemesterDetail -> courses, courseItems, routine repositories`

## 4. File Tour
- `src/hooks/courses/useArchivedSemesters.ts` — Live read-only queries for archived semesters, course counts, course child items, and routine settings/entries.
- `src/components/courses/ArchivedSemestersScreen.tsx` — List of archived semesters sorted newest first with `EmptyState`.
- `src/components/courses/ArchivedSemesterDetailScreen.tsx` — Expandable Theory/Lab course cards and `<RoutineGrid readOnly />` with a `[Read-only]` TopBar badge.
- `src/app/archived-semesters/index.tsx` & `src/app/archived-semesters/[id].tsx` — Thin Expo Router routes.

## 5. Try It Yourself (Small Exercise)
Archive a semester that has Theory/Lab courses, topics, assignments, exams, and a weekly routine, open **Archived semesters** from the Courses screen, and verify all data renders read-only.
