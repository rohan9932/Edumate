# REL-01: Polish, Performance and Size Pass, Release APK

- **Depends:** All above (`DOC-00` through `SET-01`)
- **PD items to settle:** `PD-14`
- **Read first:** `docs/PERFORMANCE.md`, `docs/DESIGN_SYSTEM.md`

## Goal
Perform a full Light/Dark visual polish pass, verify list virtualization and query indexes, build the release APK (per ABI, R8 enabled), and verify all performance and size budgets on the test phone (4 GB RAM, Android 8.0+).

## Overview for Learners
Before adding backup (`BKP-01`/`BKP-02`), we lock down app quality: checking that FlashList keys are stable, no unnecessary re-renders occur during tab swipes, and the release APK stays under 70 MB and boots in ≤ 2.5 seconds on the test phone.

## Files Owned
- Performance/polish fixes across `src/components/**` and `src/db/**` (as needed and documented)
- `docs/PERFORMANCE.md` (Wave 8 / `REL-01` measurement row)

## Specification
1. **Visual & UX pass:** Check every screen in Light and Dark themes against `docs/reference/`. Verify back button behaviour, Android system back, empty states, and monochrome discipline.
2. **Performance pass:** Verify `FlashList` usage, memoized rows, stable keys, indexed queries, and zero blank flash on swipe or boot.
3. **Release APK & Budgets:** Build per-ABI release APKs with R8 minify + resource shrinking. Measure installed size (target ~50 MB, hard limit **70 MB**) and cold start (**≤ 2.5 s**) on the test phone. Test Android 8.0 behaviour (channels, haptics, theme, splash).

## Tasks
- [ ] Audit all screens in Light and Dark themes and fix any visual or back-navigation issues
- [ ] Audit list virtualization, memoization, and SQLite query performance
- [ ] Build release APK and measure size, cold start, and scroll/swipe smoothness on test phone
- [ ] Log exact measurements in `docs/PERFORMANCE.md`

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** Installed size ≤ 70 MB, cold start ≤ 2.5 s, smooth 60fps swipe & scroll, Android 8 checks pass

## Out of Scope
- Manual backup (`BKP-01`) and Android Auto Backup (`BKP-02`).
