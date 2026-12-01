# DSH-01: Home Dashboard

**Builder / Agent:** Rohan / Codex  
**Date:** 2026-12-01

## 1. What Was Built
Home now brings tasks, habits, exams, routine entries and topics together in five sections. Task and topic checkboxes update the underlying records, and the routine button opens setup or the existing routine.

## 2. Key Concepts (Plain Words)
- Live queries watch SQLite changes and refresh the displayed data without a manual reload.
- Pure functions calculate ring counts and week boundaries separately from the interface, making edge cases easy to test.
- Local calendar dates define the Sunday-to-Saturday week without shifting dates through UTC.
- The active semester filters course items so archived work does not appear on Home.

## 3. Data Flow
`Home section -> useDashboard -> repository -> SQLite`; live queries then return the updated records to the hook and the screen. The hook also requests notification reconciliation after changes.

## 4. File Tour
- `src/lib/dashboard.ts` — ring and weekly filtering helpers.
- `src/lib/__tests__/dashboard.test.ts` — examples of ring and date-boundary behavior.
- `src/hooks/dashboard/useDashboard.ts` — combines data and actions for Home.
- `src/components/dashboard/` — dashboard sections and screen layout.
- `src/app/(tabs)/index.tsx` — thin Home route.

## 5. Try It Yourself
Add a test for an exam on the Sunday after a Saturday and check that it does not appear in the current week.
