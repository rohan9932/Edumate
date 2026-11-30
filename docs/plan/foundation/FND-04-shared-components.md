# FND-04: Custom Shared Components

- **Depends:** `FND-02` (and wires `DbProvider` from `FND-03` into `_layout.tsx` once Wave 2 completes)
- **PD items to settle:** none
- **Read first:** `docs/DESIGN_SYSTEM.md`, `docs/PRODUCT_SPEC.md`

## Goal
Build all custom shared UI components that React Native Reusables does not provide (`StatRing`, `BottomSheet`, `DateTimePicker`, `FloatingAddButton`, `EmptyState`, `ConfirmModal`, `Toast`), and wire `DbProvider` into `src/app/_layout.tsx` so splash stays up until migrations finish.

## Overview for Learners
React Native Reusables gives us buttons, cards, and inputs, but Edumate also needs circular progress rings (`react-native-svg`), a bottom sheet that respects the Android back button, and a date/time picker. Building them once in `src/components/common/` keeps every feature screen clean and consistent.

## Files Owned
- `src/components/common/StatRing.tsx`
- `src/components/common/BottomSheet.tsx`
- `src/components/common/DateTimePicker.tsx`
- `src/components/common/FloatingAddButton.tsx`
- `src/components/common/EmptyState.tsx`
- `src/components/common/ConfirmModal.tsx`
- `src/components/common/Toast.tsx`
- `src/app/_layout.tsx` (wire `DbProvider` + splash gate)

## Specification
1. **StatRing:** Circular SVG ring using `chart-*` tokens; handles `0/0` cleanly without `NaN`.
2. **BottomSheet:** Closes on Android system back press before screen navigation; disables main-tab swipe while open.
3. **DateTimePicker:** Wraps `@react-native-community/datetimepicker` for `YYYY-MM-DD` date and `HH:MM` time selection using design tokens.
4. **FloatingAddButton, EmptyState, ConfirmModal, Toast:** Monochrome token-based components matching phone sizes.
5. **App Boot Gate:** Wire `DbProvider` into `src/app/_layout.tsx` so the themed splash screen stays visible until fonts, theme, and SQLite migrations are ready.

## Tasks
- [x] Build `StatRing` with `react-native-svg` and `0/0` edge case handling
- [x] Build `BottomSheet` (with back-button & swipe-lock integration) and `DateTimePicker`
- [x] Build `FloatingAddButton`, `EmptyState`, `ConfirmModal`, and `Toast`
- [x] Wire `DbProvider` into `src/app/_layout.tsx` behind the splash screen gate

## Acceptance Checks
- [x] `npm run check` passes
- [ ] **Manual (test phone):** Verify `BottomSheet` closes on Android back button, `DateTimePicker` works in Light & Dark mode, and splash hides cleanly after DB init

## Out of Scope
- `RoutineGrid` (`RTN-01`) and `CalendarHeatmap` (`HAB-01`).
