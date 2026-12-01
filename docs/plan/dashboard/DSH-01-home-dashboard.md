# DSH-01: Home Dashboard

- **Depends:** `TSK-01`, `HAB-01`, `CRS-02`, `RTN-01`
- **PD items to settle:** `PD-06`, `PD-11`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.1), `docs/screens/home.md`

## Goal
Build the Home Dashboard combining all five required sections in exact order: Stat rings (Tasks & Habits), Today's classes (with Routine entry point), Daily tasks, Topics to finish this week, and Upcoming exams (this week).

## Overview for Learners
Home is a read-only/quick-action aggregator. All complex math—like the Task ring formula (`done / (done + openDueTodayOrEarlier)`) and Sunday–Saturday exam filtering—lives in `src/lib/dashboard.ts` with unit tests so the UI stays simple.

## Files Owned
- `src/lib/dashboard.ts`, `src/lib/__tests__/dashboard.test.ts`
- `src/hooks/dashboard/useDashboard.ts`
- `src/components/dashboard/HomeScreen.tsx`, `RingsSection.tsx`, `DailyTasksSection.tsx`, `UpcomingExamsSection.tsx`, `TodaysClassesSection.tsx`, `WeeklyTopicsSection.tsx`
- `src/app/(tabs)/index.tsx`

## Specification
Exact section order:
1. **Stat rings:** Tasks (`done / total`, preserving cleared today via `hiddenAt`) and Habits (`done / total due today`).
2. **Today's classes:** From active semester routine. No routine → **Add your routine** button; routine exists → **Open routine** button (and `"No classes today"` if empty today).
3. **Daily tasks:** Overdue + today's pending tasks, checkable in place.
4. **Topics to finish this week:** Open topics due this week (+ overdue open topics, excluding undated per `PD-06`).
5. **Upcoming exams:** Current week only (today to Saturday), showing `"Today"`, `"in 1 day"`, `"in 2 days"`, etc.

## Tasks
- [x] Implement `src/lib/dashboard.ts` (ring math, week exam filter, weekly topics filter) + unit tests
- [x] Implement `useDashboard` hook combining live queries
- [x] Build the 5 dashboard section components and `HomeScreen`
- [x] Wire `src/app/(tabs)/index.tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `dashboard.test.ts`)
- [x] **Manual (test phone):** Verify all 5 sections in order, check a task and watch Tasks ring update immediately, test **Add your routine** / **Open routine** transitions

## Out of Scope
- Routine editing on Home, Pomodoro stats on Home.
