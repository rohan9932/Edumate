# HAB-01: Habits, Heatmap, Streaks

- **Depends:** `FND-03`, `FND-04`
- **PD items to settle:** `PD-07`, `PD-08`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.5), `docs/screens/habits.md`

## Goal
Implement Habits CRUD, every-`N`-days scheduling with versioned `habit_schedules`, today-only marking, streak calculation, and a horizontal-scrolling calendar heatmap.

## Overview for Learners
If a user changes a habit from "every 2 days" to "every 3 days", overwriting the old `N` would corrupt past missed/done days. Instead, we store `habit_schedules` rows with an `effective_from` date—just like an immutable audit log in Django—and compute streaks purely in `src/lib/habits.ts`.

## Files Owned
- `src/lib/habits.ts`, `src/lib/__tests__/habits.test.ts`
- `src/db/repositories/habits.ts`
- `src/hooks/habits/useHabits.ts`
- `src/components/habits/HabitsScreen.tsx`, `HabitCard.tsx`, `CalendarHeatmap.tsx`, `HabitFormModal.tsx`
- `src/app/(tabs)/habits.tsx`

## Specification
1. **Create/Edit:** `name`, `question`, `frequency` (`N >= 1`), optional `reminderTime`, optional `notes`. Changing `N` inserts a new `habit_schedules` row with `effectiveFrom = today` (never rewrites past history).
2. **Today-only marking:** Only today's due occurrence can be toggled. Past days are **never** editable.
3. **Streak & Heatmap:** Pure functions in `src/lib/habits.ts` compute due dates from creation date (`PD-08`) + schedule versions, day states (`done`, `missed`, `not_scheduled`), and streak (unmarked today does not break streak). `CalendarHeatmap` defaults to the **current month**, uses `chart-*` tokens, and captures horizontal scroll without triggering tab swipes.

## Tasks
- [x] Implement `src/lib/habits.ts` (due-date evaluation, heatmap cells, streak math) + unit tests
- [x] Implement `src/db/repositories/habits.ts` and `useHabits` hook
- [x] Build `CalendarHeatmap` (horizontal scroll-safe) and `HabitCard`
- [x] Build `HabitsScreen` and `HabitFormModal`; wire `src/app/(tabs)/habits.tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `habits.test.ts`)
- [ ] **Manual (test phone):** Create daily and every-3-days habits, mark today, verify heatmap horizontal scroll does not swipe tabs, change `N` and verify past history is unchanged

## Out of Scope
- Editing past habit logs, full notification scheduling (`NTF-02`).
