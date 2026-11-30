# Screen: Courses

**Route:** `/(tabs)/courses` (Tab 5 of 5, swipeable)  
**Component:** `src/components/courses/CoursesScreen.tsx`  
**Chunk:** `CRS-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar
+---------------------------------------+
| Fall 2026          [+ Add Course]     |  <- Active semester header
|                                       |
| THEORY                                |
| +-----------------------------------+ |
| | CSE 2207 • Data Structures [Theory| |
| | Prof. Rahman • 3.0 cr             | |
| +-----------------------------------+ |
|                                       |
| LAB                                   |
| +-----------------------------------+ |
| | CSE 2208 • DS Lab          [Lab]  | |  <- Monochrome badge + bar style
| | Prof. Karim • 1.5 cr              | |
| +-----------------------------------+ |
|                                       |
| [Archive semester] [Archived sem. ->] |  <- PD-12
+---------------------------------------+
|                              ( + )    |  <- FloatingAddButton (PD-11)
| Home | Tasks | Pomodoro | Habits | Crs|
+---------------------------------------+
```

## Components Used
- `TopBar`, `ScreenShell`, `Card`, `Badge` (non-colour Theory vs Lab distinction), `Button`, `FormDialog` (course/semester forms), `ConfirmModal`, `EmptyState`, `FloatingAddButton`.

## States
- **No active semester / no courses:** `EmptyState` with **Add course** CTA (asks for semester name first if no active semester exists, per `PD-12`).
- **Archive warning:** Tapping **Archive semester** opens `ConfirmModal` explaining that courses and routine will leave active views and reminders will be cancelled.

## Actions
- Tap course card → `/courses/[id]` (Course Detail).
- Tap **Add Course** → Course creation form (`name`, optional `code`, `teacherName`, `overview`, `credit`, `type`: theory/lab).
- Tap **Archive semester** → `ConfirmModal` → marks semester archived, calls `requestReconcile()`.
- Tap **Archived semesters** → `/archived-semesters`.
- Tap FAB (`+`) → Quick-Add menu (Task, Topic, Exam).
