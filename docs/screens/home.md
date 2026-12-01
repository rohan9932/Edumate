# Screen: Home Dashboard

**Route:** `/(tabs)/index` (Tab 1 of 5, swipeable)  
**Component:** `src/components/dashboard/HomeScreen.tsx`  
**Chunk:** `DSH-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar (no back button)
+---------------------------------------+
|  [ StatRing: Tasks ]  [ StatRing:     |
|        7 / 10           Habits 2/3 ]  |  <- 1. Stat rings
|                                       |
|  Today's Classes       [Open routine] |  <- 2. Routine entry point
|  8:00 AM CSE 2207 • R-302               |
|                                       |
|  Daily Tasks                          |  <- 3. Overdue + Today pending
|  [ ] Finish lab report (P1) Overdue   |
|                                       |
|  Topics to Finish This Week           |  <- 4. Open due this week (+ overdue)
|  [ ] AVL Trees (CSE 2207)             |
|                                       |
|  Upcoming Exams (This Week)           |  <- 5. Today .. Saturday only
|  CSE 2207 Quiz — in 2 days            |
+---------------------------------------+
| Home | Tasks | Pomodoro | Habits | Crs|  <- BottomNav
+---------------------------------------+
```

## Components Used
- `TopBar` (main variant), `ScreenShell`, `StatRing` (`chart-1`, `chart-2`), `Checkbox`, `Badge`, `Button`, `EmptyState`.
- Leave a clear vertical gap between dashboard sections so their headings and contents are easy to distinguish.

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
