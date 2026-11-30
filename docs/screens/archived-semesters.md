# Screen: Archived Semesters (List & Detail)

**Routes:** `/archived-semesters` (List) and `/archived-semesters/[id]` (Detail)  
**Components:** `src/components/courses/ArchivedSemestersScreen.tsx`, `src/components/courses/ArchivedSemesterDetailScreen.tsx`  
**Chunk:** `CRS-03`

## Layout Sketch

```text
List (/archived-semesters):
+---------------------------------------+
| [<] Archived Semesters   [Delete all] |  <- TopBar (secondary back + delete all)
+---------------------------------------+
| +-----------------------------------+ |
| | Spring 2026              [Revive] | |
| | Archived 2026-06-15 • 5 courses   | |
| +-----------------------------------+ |
+---------------------------------------+

Detail (/archived-semesters/[id]):
+---------------------------------------+
| [<] Spring 2026          [Read-only]  |  <- TopBar (secondary back button)
+---------------------------------------+
| THEORY                                |
|   CSE 2101 • Algorithms (3.0 cr)      |  <- Tapping expands/views topics,
| LAB                                   |     assignments, exams (read-only)
|   CSE 2102 • Algo Lab (1.5 cr)        |
|                                       |
| ROUTINE                               |
| [ RoutineGrid (readOnly = true) ]     |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Badge`, `Button`, `ConfirmModal`, `RoutineGrid` (`readOnly={true}` from `src/components/common/`), `EmptyState`.

## States
- **Empty list:** `EmptyState` (`"No archived semesters"`).
- **Read-only items:** Course items and routine inside an archived semester cannot be edited or marked while archived.

## Actions
- Tap archived semester card → `/archived-semesters/[id]`.
- Tap **Revive** → `ConfirmModal` (warns if an active semester currently exists, as reviving archives the current active semester and restores the selected one) → calls `requestReconcile()`.
- Tap **Delete all** → `ConfirmModal` → permanently deletes all archived semesters and their courses/items/routines.
- Tap a course in detail → view its read-only details (topics, assignments, exams).
