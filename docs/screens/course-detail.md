# Screen: Course Detail

**Route:** `/courses/[id]` (Secondary screen)  
**Component:** `src/components/courses/CourseDetailScreen.tsx`  
**Chunk:** `CRS-02`

## Layout Sketch

```text
+---------------------------------------+
| [<] CSE 2207          [Edit] [Delete] |  <- TopBar (secondary back button)
+---------------------------------------+
| Data Structures • Prof. Rahman • 3.0cr|
| [Theory]  Overview text...            |
|                                       |
| DUE TOPICS                    [+ Add] |
| [ ] AVL Trees • Due 2026-12-02        |
|                                       |
| ASSIGNMENTS                   [+ Add] |
| Lab Report 1       [Working v]        |
|   Due 2026-12-04                      |
|                                       |
| EXAMS                         [+ Add] |
| Midterm • 2026-12-10                    |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Badge`, `Checkbox`, `Select` (assignment status: `Not started`, `Working`, `Finished`), `Button`, `FormDialog` for create/edit forms, `ConfirmModal`, `EmptyState`.
- Leave a clear vertical gap before each section heading to distinguish topics, assignments, and exams.

## States
- **Loading:** Read the local course and its sections before the first render, then update them through live queries. Avoid a brief loading skeleton or false not-found state when the course exists.
- **Empty (per section):** Compact inline empty message (e.g., `"No topics yet"`).
- **Read-only mode:** Reused or mirrored in Archived Semester Detail where edit/delete/add/checkbox controls are disabled/hidden.

## Actions
- **Edit course:** Opens Course form.
- **Delete course:** `ConfirmModal` warning that topics, assignments, exams, and routine entries will be deleted → cascades and navigates back.
- **Topics:** Add/edit/delete; toggle `is_done`.
- **Assignments:** Add/edit/delete; change status (`Not started` → `Working` → `Finished`); `Finished` cancels reminders via `requestReconcile()`.
- **Exams:** Add/edit/delete (`title`, `date` only; course auto-selected per `PD-05`); calls `requestReconcile()`.
