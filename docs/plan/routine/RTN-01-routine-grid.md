# RTN-01: Routine Setup and Grid

- **Depends:** `CRS-01`
- **PD items to settle:** `PD-02`, `PD-03`, `PD-04`, `PD-12`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.2), `docs/screens/routine.md`, `docs/reference/README.md`

## Goal
Build the Routine setup wizard, the horizontal-scrolling `RoutineGrid` in `src/components/common/` (supporting both editable and `readOnly` modes), and entry CRUD with multi-slot spans and up-to-2 stacked entries.

## Overview for Learners
The routine grid is placed in `src/components/common/RoutineGrid.tsx` so both the active Routine screen and the read-only Archived Semesters screen (`CRS-03`) can reuse it without violating the "no cross-feature imports" rule. Span and overlap math live in `src/lib/routine.ts` for easy unit testing.

## Files Owned
- `src/lib/routine.ts`, `src/lib/__tests__/routine.test.ts`
- `src/db/repositories/routine.ts`
- `src/hooks/routine/useRoutine.ts`
- `src/components/common/RoutineGrid.tsx` (editable + `readOnly` mode)
- `src/components/routine/RoutineScreen.tsx`, `RoutineSetupForm.tsx`, `RoutineEntryModal.tsx`
- `src/app/routine.tsx`

## Specification
1. **First visit setup:** Ask semester name (if none yet, `PD-12`), slot count, slot duration (min), first slot start time (`PD-02`), and active days (`PD-02`, Sun–Thu preselected).
2. **Grid (`RoutineGrid.tsx`):** Days as rows (fixed left column), time slots as columns (fixed top header), horizontal scroll for slot columns. Supports `readOnly` prop for `CRS-03`.
3. **Entries:** Pick from current-semester courses (offer to add a course if none). Choose consecutive `spanSlots` and `room` (no section label needed).
4. **Stacking & Settings change (`PD-04`):** Max 2 stacked entries per slot; overlapping placement asks before stacking, and tapping a stacked cell opens an overlayed dialog (`FormDialog`) listing both entries for edit/delete. Reducing slot count or active days warns and removes out-of-bounds entries on confirmation.

## Tasks
- [x] Implement `src/lib/routine.ts` (slot time labels, span collision, max-2 stack validation, out-of-bounds pruning) + unit tests
- [x] Implement `src/db/repositories/routine.ts` and `useRoutine` hook
- [x] Build `src/components/common/RoutineGrid.tsx` (fixed day/time headers, horizontal scroll, `readOnly` mode)
- [x] Build `RoutineSetupForm`, `RoutineEntryModal`, and `RoutineScreen`; wire `src/app/routine.tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `routine.test.ts`)
- [ ] **Manual (test phone):** Set up 12×50m grid, add a 3-slot lab, stack 2 labs in the same time, scroll horizontally, shrink slots with warning

## Out of Scope
- Attendance or class cancellation.
