# CRS-02: Course Detail (Topics, Assignments, Exams)

- **Depends:** `CRS-01`
- **PD items to settle:** `PD-05`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.6), `docs/screens/course-detail.md`

## Goal
Build the Course Detail screen with CRUD for Due Topics, Assignments (with 3-state status), and Exams (Quiz/Mid/Final + optional time/notes/alert lead override).

## Overview for Learners
This chunk adds the three child tables belonging to each `Course` (similar to Django `ForeignKey` inline models). Toggling a topic or finishing an assignment updates SQLite and calls `requestReconcile()` so reminders stay accurate.

## Files Owned
- `src/db/repositories/courseItems.ts` (topics, assignments, exams)
- `src/hooks/courses/useCourseDetail.ts`
- `src/components/courses/CourseDetailScreen.tsx`, `TopicFormModal.tsx`, `AssignmentFormModal.tsx`, `ExamFormModal.tsx`
- `src/app/courses/[id].tsx`

## Specification
1. **Due Topics:** `title` (required), optional `dueDate`, `isDone` checkbox.
2. **Assignments:** `title` (required), `status` (`Not started` default, `Working`, `Finished`), optional `description` & `dueDate` (`PD-05`). Changing status to `Finished` calls `requestReconcile()`.
3. **Exams:** `type` (`Quiz` | `Mid` | `Final`), `date` (required), optional `startTime`, `notes`, `alertLeadDays` override (`PD-05`).
4. **Course Actions:** Edit course and Delete course (cascades with `ConfirmModal`).

## Tasks
- [ ] Implement `src/db/repositories/courseItems.ts` and `useCourseDetail` hook
- [ ] Build `CourseDetailScreen` with Topics, Assignments, and Exams sections
- [ ] Build `TopicFormModal`, `AssignmentFormModal`, and `ExamFormModal`
- [ ] Wire `src/app/courses/[id].tsx`

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** Add/edit/delete topics, assignments (cycle all 3 statuses), and exams; verify Light & Dark modes

## Out of Scope
- Marks or grade tracking, read-only Archived Semester Detail (`CRS-03`).
