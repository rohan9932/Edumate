# Screen: Quick-Add Menu & Creation Forms

**Components:** `src/components/quick-add/QuickAddMenu.tsx`, full-screen forms for Task, Assignment, Topic, Exam  
**Chunk:** `QAD-01`

## Layout Sketch

```text
Quick-Add Menu (from FAB on Courses; the Tasks FAB opens New Task directly):
+---------------------------------------+
|                                       |
|                    [ + New Assignment ] |
|                    [ + New Topic  ]   |
|                    [ + New Exam   ]   |
|                              ( X )    |
+---------------------------------------+

Full-Screen Form (e.g., /quick-add/exam):
+---------------------------------------+
| [<] New Exam                          |  <- TopBar (secondary back button)
+---------------------------------------+
| Course *       [ Pick course v ]      |  <- Current semester courses only
| Title *        [ Midterm ]            |
| Date *         [ 2026-12-10 ]         |
|                                       |
| [ Save Exam ]                         |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button on full-screen forms), `ScreenShell`, `FormDialog` / overlay menu, `Input`, `Textarea`, `Select`, `DateTimePicker`, `Button`.

## States
- **No current-semester courses:** When choosing **Topic** or **Exam**, show prompt offering to create a course first.
- **Validation error:** Required fields (`Task.name`, `Topic.course` + `title`, `Exam.course` + `title` + `date`) show inline error text.

## Actions
- **Save:** Inserts into SQLite, triggers haptic, calls `requestReconcile()`, navigates back.
