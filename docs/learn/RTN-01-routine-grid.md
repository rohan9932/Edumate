# RTN-01: Routine Setup and Grid

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We implemented the weekly Routine feature end to end: pure slot-generation, overlap, max-2 stacking, and out-of-bounds pruning helpers in `src/lib/routine.ts` + Jest unit tests, Drizzle SQLite queries and transactional settings/pruning mutations in `src/db/repositories/routine.ts`, the reactive `useRoutine` hook, the shared horizontal-scrolling `RoutineGrid` in `src/components/common/RoutineGrid.tsx` (supporting both editable and `readOnly` modes), `RoutineSetupForm`, `RoutineEntryModal` + `RoutineEntryHelpers`, `RoutineScreen`, and the thin `src/app/routine.tsx` route.

## 2. Key Concepts (Plain Words)
- **Shared `RoutineGrid` in `src/components/common/`:** Placing `RoutineGrid` in `common/` lets both `RoutineScreen` (editable) and `ArchivedSemesterDetailScreen` (`CRS-03`, `readOnly={true}`) reuse the exact same timetable layout without cross-feature imports.
- **Span & Max-2 Stacking (`PD-04`):** A lab or class can span consecutive slots (`spanSlots`). Overlapping placement on the same day/slot is allowed up to 2 entries (`stackOrder` `0` and `1`) after `ConfirmModal` confirmation; tapping a stacked cell opens `StackedEntriesModal` to pick which entry to edit or delete.
- **Safe Grid Shrinking (`PD-04`):** Reducing `slotCount` or removing `activeDays` detects out-of-bounds entries via `findOutOfBoundsEntryIds` and prompts with `ConfirmModal` before pruning them in a transaction.

## 3. Data Flow
`RoutineRoute (/routine) -> RoutineScreen -> useRoutine (useLiveQuery on activeSemester, courses, routineSettings, routineEntries) -> routine repository + lib/routine pure helpers`

## 4. File Tour
- `src/lib/routine.ts` & `src/lib/__tests__/routine.test.ts` — `parseActiveDays`, `buildRoutineSlots`, `entriesOverlap`, `checkEntryPlacement`, `findOutOfBoundsEntryIds` + Jest tests.
- `src/db/repositories/routine.ts` — Live Drizzle queries and mutations for `routine_settings` and `routine_entries`.
- `src/hooks/routine/useRoutine.ts` — Reactive `useRoutine()` hook with haptics and `requestReconcile()`.
- `src/components/common/RoutineGrid.tsx` — Fixed day column + horizontal-scrolling time slots with stacked & multi-slot blocks.
- `src/components/routine/RoutineSetupForm.tsx`, `RoutineEntryModal.tsx`, `RoutineEntryHelpers.tsx`, `RoutineScreen.tsx` — Setup wizard, entry CRUD dialogs, and screen layout.
- `src/app/routine.tsx` — Thin secondary Expo Router route.

## 5. Try It Yourself (Small Exercise)
Set up a 12×50m grid starting at `08:00` (Sun–Thu), add a 3-slot Lab, stack a 2nd Lab overlapping one of its slots, scroll horizontally, and shrink the slot count to verify the out-of-bounds confirmation modal.
