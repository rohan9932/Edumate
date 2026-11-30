# CRS-03: Archived Semesters Screen (Read-Only)

- **Depends:** `CRS-02`, `RTN-01`
- **PD items to settle:** `PD-12`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.6), `docs/screens/archived-semesters.md`

## Goal
Build the read-only Archived Semesters list screen and Archived Semester Detail screen (showing Theory/Lab courses, topics, assignments, exams, and `RoutineGrid` in `readOnly` mode).

## Overview for Learners
This chunk reuses `RoutineGrid` (`readOnly={true}`) from `src/components/common/` and queries archived semesters (`is_archived = 1`). Keeping it strictly read-only guarantees historical data can never be accidentally modified.

## Files Owned
- `src/hooks/courses/useArchivedSemesters.ts`
- `src/components/courses/ArchivedSemestersScreen.tsx`, `ArchivedSemesterDetailScreen.tsx`
- `src/app/archived-semesters/index.tsx`, `src/app/archived-semesters/[id].tsx`

## Specification
1. **List screen:** Lists all archived semesters (`is_archived = 1`) ordered newest first, with `EmptyState` if none. Includes a **Revive** button per semester (with `ConfirmModal` warning when an active semester already exists, archiving the current one on confirm) and a **Delete all** button (`ConfirmModal`) to permanently delete all archived semesters.
2. **Detail screen:** Shows Theory & Lab courses (tapping a course expands/views its topics, assignments, and exams) plus the semester's `RoutineGrid` with `readOnly={true}`.
3. **Read-only items:** Zero edit, delete, add, or check controls on course items or routine cells while archived.

## Tasks
- [x] Implement `useArchivedSemesters` hook
- [x] Build `ArchivedSemestersScreen` (with `EmptyState`) and `ArchivedSemesterDetailScreen`
- [x] Wire `src/app/archived-semesters/index.tsx` and `src/app/archived-semesters/[id].tsx`

## Acceptance Checks
- [x] `npm run check` passes
- [ ] **Manual (test phone):** Archive a semester with courses and a routine, open Archived Semesters, verify all data renders read-only in Light & Dark modes

## Out of Scope
- Editing archived course items or routine in-place while archived.
