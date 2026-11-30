# SET-01: Settings

- **Depends:** `NTF-02`
- **PD items to settle:** `PD-07`, `PD-09`
- **Read first:** `docs/PRODUCT_SPEC.md` (Section 2.8), `docs/screens/settings.md`

## Goal
Build the Settings screen for Theme switching (Light / Dark / System), Vibration (haptics) toggle, Notification preferences (toggles, times, lead days), and the Backup navigation row.

## Overview for Learners
Settings reads and writes the singleton `settings` row (`id = 1`) in SQLite. Updating theme applies NativeWind's `colorScheme` immediately; updating any notification preference triggers `requestReconcile()` so upcoming alerts reflect the new times or lead days.

## Files Owned
- `src/db/repositories/settings.ts`
- `src/hooks/settings/useSettings.ts`
- `src/components/settings/SettingsScreen.tsx`
- `src/app/settings.tsx`

## Specification
1. **Theme:** `Light`, `Dark`, `System` (default `System`, `PD-09`). Falls back cleanly on Android 8 without system dark mode.
2. **Vibration:** Haptic feedback toggle (`haptics_enabled`).
3. **Notification preferences:** Enable/disable toggles, daily summary time, exam lead days + time, assignment lead days + time, class lead minutes (`PD-07`). Calls `requestReconcile()` on change.
4. **Backup row:** Navigates to `/backup` (stubbed until `BKP-01` or enabled in `BKP-01`).

## Tasks
- [ ] Implement `src/db/repositories/settings.ts` and `useSettings` hook
- [ ] Build `SettingsScreen` with Theme, Haptics, Notification preferences, and Backup row
- [ ] Wire `src/app/settings.tsx` and theme sync in root layout/provider

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone + Android 8 check):** Switch Light/Dark/System, toggle haptics, edit notification lead days and verify reconcile updates scheduled alerts

## Out of Scope
- Backup export/import implementation (`BKP-01`).
