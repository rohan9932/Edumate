# CRS-01: Semesters, Course List and Form, Archive Flow

- **Depends:** `FND-03`, `FND-04`
- **PD items to settle:** `PD-03`, `PD-12`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.6), `docs/screens/courses.md`, `docs/DB_SCHEMA.md`

## Goal
Implement semester management, the current-semester Courses screen (split into Theory and Lab without colour), Course create/edit/delete forms, and the Archive Semester flow.

## Overview for Learners
Here we connect our first real domain feature end-to-end: SQLite repository → Drizzle live query hook → React Native screen. You will see how `useLiveQuery` automatically re-renders the course list whenever you insert or archive a semester, much like a reactive Django queryset.

## Files Owned
- `src/db/repositories/courses.ts` (semester + course queries/mutations)
- `src/hooks/courses/useCourses.ts`
- `src/components/courses/CoursesScreen.tsx`, `CourseFormModal.tsx`, `CourseCard.tsx`
- `src/app/(tabs)/courses.tsx`

## Specification
1. **Semester creation:** If no active semester exists on first course creation, prompt for the semester name (`PD-12`).
2. **Courses list:** Show active semester courses only, grouped into **Theory** and **Lab**. Distinguish Theory vs Lab without colour (text badge + bar style).
3. **Course form:** Fields `name` (required), `code` (optional, `PD-03`), `teacherName`, `overview`, `credit` (decimals allowed), `type` (`theory` | `lab`).
4. **Delete course:** `ConfirmModal` warning that topics, assignments, exams, and routine entries will be deleted; cascades on confirm and calls `requestReconcile()`.
5. **Archive semester:** Button on Courses screen (`PD-12`) opens `ConfirmModal`; on confirm sets `is_archived = 1`, `archived_at = Date.now()`, and calls `requestReconcile()`.

## Tasks
- [x] Implement `src/db/repositories/courses.ts` for semesters and courses
- [x] Implement `useCourses` hook with Drizzle live queries
- [x] Build `CoursesScreen`, `CourseCard` (non-colour Theory/Lab distinction), and `CourseFormModal`
- [x] Implement semester creation prompt (`PD-12`) and Archive Semester `ConfirmModal` flow
- [x] Wire `src/app/(tabs)/courses.tsx`

## Acceptance Checks
- [x] `npm run check` passes
- [ ] **Manual (test phone):** Create semester + theory/lab courses (decimal credits), delete a course with warning, archive semester and verify list clears in Light & Dark modes

## Out of Scope
- Course detail (`CRS-02`), Archived semesters screen (`CRS-03`).
