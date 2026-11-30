# Screen: Quick-Add Menu & Creation Forms

**Components:** `src/components/quick-add/QuickAddMenu.tsx`, full-screen forms for Task, Topic, Exam  
**Chunk:** `QAD-01`

## Layout Sketch

```text
Quick-Add Menu (from FAB on Home, Tasks, Courses):
+---------------------------------------+
|                                       |
|                    [ + New Task   ]   |
|                    [ + New Topic  ]   |
|                    [ + New Exam   ]   |
|                              ( X )    |
+---------------------------------------+

Full-Screen Form (e.g., /quick-add/exam):
+---------------------------------------+
| [<] New Exam                          |  <- TopBar (secondary back button)
+---------------------------------------+
| Course *       [ Pick course v ]      |  <- Current semester courses only
| Type *         [ Quiz | Mid | Final ] |
| Date *         [ 2026-12-10 ]         |
| Start time     [ 10:00 (optional) ]   |
| Alert lead     [ Default (2 days) ]   |
| Notes          [ ... ]                |
|                                       |
| [ Save Exam ]                         |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button on full-screen forms), `ScreenShell`, `BottomSheet` or overlay menu, `Input`, `Textarea`, `Select`, `DateTimePicker`, `Button`, `Toast`.

## States
- **No current-semester courses:** When choosing **Topic** or **Exam**, show prompt offering to create a course first.
- **Validation error:** Required fields (`Task.name`, `Topic.course` + `title`, `Exam.course` + `type` + `date`) show inline error text.

## Actions
- **Save:** Inserts into SQLite, triggers haptic, calls `requestReconcile()`, shows `Toast`, navigates back.
