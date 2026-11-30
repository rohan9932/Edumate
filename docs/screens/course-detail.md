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
| [Mid] 2026-12-10 • 10:00              |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Badge`, `Checkbox`, `Select` (assignment status: `Not started`, `Working`, `Finished`), `Button`, `BottomSheet` / forms, `ConfirmModal`, `EmptyState`.

## States
- **Empty (per section):** Compact inline empty message (e.g., `"No topics yet"`).
- **Read-only mode:** Reused or mirrored in Archived Semester Detail where edit/delete/add/checkbox controls are disabled/hidden.

## Actions
- **Edit course:** Opens Course form.
- **Delete course:** `ConfirmModal` warning that topics, assignments, exams, and routine entries will be deleted → cascades and navigates back.
- **Topics:** Add/edit/delete; toggle `is_done`.
- **Assignments:** Add/edit/delete; change status (`Not started` → `Working` → `Finished`); `Finished` cancels reminders via `requestReconcile()`.
- **Exams:** Add/edit/delete (`Quiz` | `Mid` | `Final`, `date`, optional `startTime`, `notes`, `alertLeadDays` override per `PD-05`); calls `requestReconcile()`.
