# Screen: Archived Semesters (List & Detail)

**Routes:** `/archived-semesters` (List) and `/archived-semesters/[id]` (Detail)  
**Components:** `src/components/courses/ArchivedSemestersScreen.tsx`, `src/components/courses/ArchivedSemesterDetailScreen.tsx`  
**Chunk:** `CRS-03`

## Layout Sketch

```text
List (/archived-semesters):
+---------------------------------------+
| [<] Archived Semesters                |  <- TopBar (secondary back button)
+---------------------------------------+
| +-----------------------------------+ |
| | Spring 2026                       | |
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
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Badge`, `RoutineGrid` (`readOnly={true}` from `src/components/common/`), `EmptyState`.

## States
- **Empty list:** `EmptyState` (`"No archived semesters"`).
- **Strictly read-only:** No edit, delete, add, or check controls anywhere on list or detail.

## Actions
- Tap archived semester card → `/archived-semesters/[id]`.
- Tap a course in detail → view its read-only details (topics, assignments, exams).
