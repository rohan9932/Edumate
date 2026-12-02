# REL-02: Post-Test Bug Fixes, Tweaks & Final Release APK

- **Depends:** `REL-01`
- **PD items to settle:** `PD-14`
- **Read first:** `docs/PERFORMANCE.md`, `docs/DESIGN_SYSTEM.md`

## Goal
Collect feedback from sharing and testing the `REL-01` test release APK, fix any remaining bugs or feature/UI tweaks, record final physical-phone measurements in `docs/PERFORMANCE.md`, and build the final release APKs (`arm64-v8a` and `armeabi-v7a`).

## Overview for Learners
After real-world testing of the `REL-01` APK, we address any discovered bugs or small adjustments, verify all performance and size budgets on the test phone (4 GB RAM, Android 8.0+), and produce the final release builds.

## Files Owned
- Bug fixes / tweaks across `src/**` (as needed)
- `docs/PERFORMANCE.md` (final `REL-02` measurement row)

## Tasks
- [ ] Triage and fix any bugs or UI/feature tweaks found during `REL-01` test-build testing
- [ ] Run final `npx expo-doctor` and `npm run check`
- [ ] Build final per-ABI release APKs (`arm64-v8a`, `armeabi-v7a`) and verify installed size ≤ 70 MB and cold start ≤ 2.5 s on test phone
- [ ] Log exact measurements in `docs/PERFORMANCE.md`

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** Installed size ≤ 70 MB, cold start ≤ 2.5 s, smooth 60fps swipe & scroll, Android 8 checks pass
