# CRS-01: Semesters, Course List and Form, Archive Flow

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented semester management and the active-semester Courses tab end to end: Drizzle SQLite queries and mutations in `src/db/repositories/courses.ts`, the reactive `useCourses` hook in `src/hooks/courses/useCourses.ts`, `CourseCard` with non-colour Theory/Lab distinction, `CourseFormModal` and `SemesterPromptModal` built on `FormDialog`, `CoursesScreen` with Theory/Lab sections and a compact low-emphasis semester archive footer below the course lists, and the thin `src/app/(tabs)/courses.tsx` route.

## 2. Key Concepts (Plain Words)
- **Active vs Archived Semesters:** Only one semester is active at a time (`is_archived = 0`). Archiving sets `is_archived = 1` and `archived_at = Date.now()`, clearing active views and cancelling scheduled reminders via `requestReconcile()` while preserving all data for `CRS-03`.
- **Non-Colour Theory vs Lab Distinction:** Theory and Lab are separate courses distinguished strictly without colour—using a solid thick left bar + `secondary` badge for **Theory** and a thinner muted left bar + dashed `outline` badge for **Lab**.
- **First-Course Semester Prompt (`PD-12`):** When no active semester exists, tapping Add Course prompts for the semester name first via `SemesterPromptModal`, then opens `CourseFormModal`.

## 3. Data Flow
`CoursesRoute -> CoursesScreen -> useCourses (useLiveQuery on activeSemester + courses) -> courses repository (Drizzle SQLite)`

## 4. File Tour
- `src/db/repositories/courses.ts` — Live Drizzle queries (`activeSemesterQuery`, `coursesBySemesterQuery`) and mutations (`createSemester`, `archiveSemester`, `createCourse`, `updateCourse`, `deleteCourse`).
- `src/hooks/courses/useCourses.ts` — Reactive `useCourses()` hook splitting courses into `theoryCourses` and `labCourses`, triggering haptics and `requestReconcile()` on destructive/archive actions.
- `src/components/courses/CourseCard.tsx` — Monochrome card showing `code • name`, `Theory`/`Lab` badge, teacher, decimal credit, tap-to-detail, and edit/delete actions.
- `src/components/courses/CourseFormModal.tsx` — `FormDialog` course form (`name`, optional `code`, decimal `credit`, `type`, `teacherName`, `overview`) and `SemesterPromptModal`.
- `src/components/courses/CoursesScreen.tsx` — Main screen with active semester header, `THEORY` / `LAB` sections, compact `Archive semester` / `Archived semesters` footer below the lists, `ConfirmModal` dialogs, and `FloatingAddButton`.
- `src/app/(tabs)/courses.tsx` — Thin Expo Router tab entry point.

## 5. Try It Yourself (Small Exercise)
Create a new semester (e.g., `Fall 2026`), add a `3.0` credit Theory course and a `1.5` credit Lab course, verify they appear in separate sections with distinct bar/badge styles, then archive the semester and confirm the active list resets to the empty state.
