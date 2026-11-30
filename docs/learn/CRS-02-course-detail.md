# CRS-02: Course Detail (Topics, Assignments, Exams)

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the Course Detail feature end to end: Drizzle SQLite queries and mutations for topics, assignments, and exams in `src/db/repositories/courseItems.ts`, the reactive `useCourseDetail` hook in `src/hooks/courses/useCourseDetail.ts`, `TopicFormModal`, `AssignmentFormModal`, and `ExamFormModal` built on `FormDialog` (with `minimumDate={new Date()}` on all date pickers), `CourseDetailSections` + `CourseDetailScreen`, and the thin `src/app/courses/[id].tsx` route.

## 2. Key Concepts (Plain Words)
- **Course Child Models:** `topics`, `assignments`, and `exams` each reference `courses.id` with `ON DELETE CASCADE`, so deleting a course cleanly removes its child items and routine entries.
- **3-State Assignment Status:** Assignments support `Not started`, `Working`, and `Finished` (editable in `AssignmentFormModal` or by tapping the status badge directly in the list); marking an assignment `Finished` calls `requestReconcile()` so its reminders are cancelled.
- **Simplified Exam Model (`PD-05`):** Exams store only `title`, `date`, and the preselected `courseId`—no optional start time, notes, or per-exam alert override.

## 3. Data Flow
`CourseDetailRoute (/courses/[id]) -> CourseDetailScreen -> useCourseDetail (useLiveQuery on course, topics, assignments, exams) -> courseItems & courses repositories (Drizzle SQLite)`

## 4. File Tour
- `src/db/repositories/courseItems.ts` — Live queries (`courseByIdQuery`, `topicsByCourseQuery`, `assignmentsByCourseQuery`, `examsByCourseQuery`) and CRUD mutations for topics, assignments, and exams.
- `src/hooks/courses/useCourseDetail.ts` — Reactive `useCourseDetail(courseId)` hook with haptics and `requestReconcile()` calls.
- `src/components/courses/TopicFormModal.tsx` — `FormDialog` for `title` and optional `dueDate`.
- `src/components/courses/AssignmentFormModal.tsx` — `FormDialog` for `title`, 3-state `status`, optional `dueDate`, and optional `description`.
- `src/components/courses/ExamFormModal.tsx` — `FormDialog` for `title` and required `date` with course name context.
- `src/components/courses/CourseDetailSections.tsx` & `CourseDetailScreen.tsx` — Course metadata card, Due Topics / Assignments / Exams sections, course edit/delete actions, and `ConfirmModal` delete confirmations.
- `src/app/courses/[id].tsx` — Thin secondary Expo Router route.

## 5. Try It Yourself (Small Exercise)
Open a course from the Courses tab, add a Due Topic, an Assignment, and an Exam, cycle the assignment badge through `Not started -> Working -> Finished`, toggle the topic checkbox, and verify edits/deletes update immediately.
