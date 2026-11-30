# HAB-01: Habits, Heatmap, Streaks

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the Habits tab end to end: pure versioned-schedule evaluation, current-month heatmap cells, and streak calculation in `src/lib/habits.ts` + Jest tests, Drizzle SQLite queries and transactional schedule-versioning mutations in `src/db/repositories/habits.ts`, the reactive `useHabits` hook, `CalendarHeatmap` (horizontal scroll-safe via `useSwipeLock`), `HabitCard`, `HabitFormModal`, `HabitsScreen`, and the thin `src/app/(tabs)/habits.tsx` route.

## 2. Key Concepts (Plain Words)
- **Versioned Schedules (`habit_schedules`):** Editing a habit's frequency `N` inserts a new schedule row with `effectiveFrom = today` instead of overwriting old rows, keeping past done/missed history accurate.
- **Today-Only Marking & Streak:** Only today's scheduled occurrence can be checked off; an unmarked `today` never breaks the current streak, while a missed past scheduled occurrence resets it.
- **Swipe-Safe Heatmap (`CalendarHeatmap`):** Acquires `useSwipeLock()` on horizontal drag/touch so scrolling through the current month's day cells never accidentally swipes to another tab.

## 3. Data Flow
`HabitsRoute -> HabitsScreen -> useHabits (useLiveQuery on habits, habit_schedules, habit_logs) -> habits repository + lib/habits pure helpers`

## 4. File Tour
- `src/lib/habits.ts` & `src/lib/__tests__/habits.test.ts` — `isHabitDueOnDate`, `getNextDueDate`, `buildCurrentMonthHeatmap`, `computeHabitStreak` + Jest tests.
- `src/db/repositories/habits.ts` — Transactional `createHabit`, `updateHabit` (versioned `habit_schedules`), `toggleHabitToday`, and `deleteHabit`.
- `src/hooks/habits/useHabits.ts` — Reactive `useHabits()` hook with foreground day rollover refresh, haptics, and `requestReconcile()`.
- `src/components/habits/CalendarHeatmap.tsx` & `HabitCard.tsx` — Current-month heatmap using `chart-2`/`muted` tokens and today-only habit card.
- `src/components/habits/HabitFormModal.tsx` & `HabitsScreen.tsx` — `FormDialog` habit form, `FlashList`, `ConfirmModal`, and `EmptyState`.
- `src/app/(tabs)/habits.tsx` — Thin Expo Router tab entry point.

## 5. Try It Yourself (Small Exercise)
Create a daily habit and an every-3-days habit, mark today done, scroll the current-month heatmap horizontally to verify tab swiping stays locked, and change `N` to verify past history remains intact.
