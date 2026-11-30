# BKP-02: Android Auto Backup Setup, Restore Tests, Final Release Build

- **Depends:** `BKP-01`
- **PD items to settle:** none
- **Read first:** `docs/BACKUP.md` (Section 1 & 3), `docs/PERFORMANCE.md`

## Goal
Configure `android.allowBackup: true` and WAL checkpointing on background, test Android Auto Backup & restore on a physical phone using `adb shell bmgr`, document exact results, and run the final release APK size and cold-start check.

## Overview for Learners
Android Auto Backup is handled by the OS, not our JS code, so the only way to know it works is to test it on a real device with `adb shell bmgr`. We also checkpoint SQLite's Write-Ahead Log (`PRAGMA wal_checkpoint(TRUNCATE)`) when backgrounding so the `.db` file is always self-contained.

## Files Owned
- `app.json` / `app.config.ts` (`android.allowBackup: true`)
- `src/db/client.ts` (WAL checkpoint on `AppState` background)
- `docs/BACKUP.md` (recorded `bmgr` test commands & sideloaded APK result)
- `docs/PERFORMANCE.md` (final `BKP-02` measurement row)

## Specification
1. **Auto Backup config:** Set `android.allowBackup: true`. Add `AppState` listener to run `PRAGMA wal_checkpoint(TRUNCATE)` when backgrounding.
2. **Physical phone `bmgr` test:** Follow `https://developer.android.com/guide/topics/data/testingbackup.html`, run backup & restore, verify SQLite data + post-restore migrations/reconcile/Pomodoro, and record sideloaded APK behaviour in `docs/BACKUP.md`.
3. **Final release check:** Measure final installed APK size (≤ 70 MB) and cold start (≤ 2.5 s) on the test phone and log in `docs/PERFORMANCE.md`.

## Tasks
- [ ] Enable `android.allowBackup: true` and add background WAL checkpointing
- [ ] Test Auto Backup & restore on physical phone with `adb shell bmgr` and record results in `docs/BACKUP.md`
- [ ] Build final release APK, verify size & cold start on test phone, and log in `docs/PERFORMANCE.md`

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** `bmgr` backup + uninstall + reinstall restores SQLite data completely; final release APK ≤ 70 MB and cold start ≤ 2.5 s

## Out of Scope
- Any new product features.
