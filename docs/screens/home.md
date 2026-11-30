# Screen: Home Dashboard

**Route:** `/(tabs)/index` (Tab 1 of 5, swipeable)  
**Component:** `src/components/dashboard/HomeScreen.tsx`  
**Chunk:** `DSH-01`

## Layout Sketch

```text
+---------------------------------------+
| Home                  [Bell] [Gear]   |  <- TopBar (no back button)
+---------------------------------------+
|  [ StatRing: Tasks ]  [ StatRing:     |
|        7 / 10           Habits 2/3 ]  |  <- 1. Stat rings
|                                       |
|  Daily Tasks                          |  <- 2. Overdue + Today pending
|  [ ] Finish lab report (P1) Overdue   |
|  [ ] Read Ch. 4 (P3)                  |
|                                       |
|  Upcoming Exams (This Week)           |  <- 3. Today .. Saturday only
|  CSE 2207 Quiz — in 2 days            |
|                                       |
|  Today's Classes       [Open routine] |  <- 4. Routine entry point
|  08:00 CSE 2207 • R-302               |
|  (or "Add your routine" if none)      |
|                                       |
|  Topics to Finish This Week           |  <- 5. Open due this week (+ overdue)
|  [ ] AVL Trees (CSE 2207)             |
+---------------------------------------+
|                              ( + )    |  <- FloatingAddButton (PD-11)
| Home | Tasks | Pomodoro | Habits | Crs|  <- BottomNav
+---------------------------------------+
```

## Components Used
- `TopBar` (main variant), `ScreenShell`, `StatRing` (`chart-1`, `chart-2`), `Checkbox`, `Badge`, `Button`, `FloatingAddButton`, `EmptyState`.

## States
- **Loading:** Splash handles initial boot; live queries update reactively.
- **Empty (per section):**
  - Daily tasks empty: `"All caught up for today."`
  - Upcoming exams empty: `"No exams this week."`
  - Today's classes: If no routine configured → prominent **Add your routine** button; if routine exists but no classes today → `"No classes today"` + **Open routine** button.
  - Topics empty: `"No topics due this week."`
- **Error:** Inline retry banner if query fails.

## Actions
- Tap Bell → `/notifications`; Tap Gear → `/settings`.
- Check/uncheck a daily task → updates `completed_at`, triggers haptic, immediately updates Tasks `StatRing`.
- Tap a daily task → `/tasks/[id]`.
- Tap **Add your routine** or **Open routine** → `/routine`.
- Check/uncheck a topic → updates `topics.is_done`.
- Tap FAB (`+`) → opens Quick-Add menu (Task, Topic, Exam).
