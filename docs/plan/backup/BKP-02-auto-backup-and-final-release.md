# BKP-02: Android Auto Backup Setup and Restore Tests

- **Depends:** `BKP-01`
- **PD items to settle:** none
- **Read first:** `docs/BACKUP.md` (Section 1 & 3), `docs/PERFORMANCE.md`

## Goal
Configure `android.allowBackup: true` and WAL checkpointing on background, test Android Auto Backup & restore on a physical phone using `adb shell bmgr`, and document exact results. The final release build and performance checks follow in `REL-01`.

## Overview for Learners
Android Auto Backup is handled by the OS, not our JS code, so the only way to know it works is to test it on a real device with `adb shell bmgr`. We also checkpoint SQLite's Write-Ahead Log (`PRAGMA wal_checkpoint(TRUNCATE)`) when backgrounding so the `.db` file is always self-contained.

## Files Owned
- `app.json` / `app.config.ts` (`android.allowBackup: true`)
- `src/db/client.ts` (WAL checkpoint on `AppState` background)
- `docs/BACKUP.md` (recorded `bmgr` test commands & sideloaded APK result)

## Specification
1. **Auto Backup config:** Set `android.allowBackup: true`. Add `AppState` listener to run `PRAGMA wal_checkpoint(TRUNCATE)` when backgrounding.
2. **Physical phone `bmgr` test:** Follow `https://developer.android.com/guide/topics/data/testingbackup.html`, run backup & restore, verify SQLite data + post-restore migrations/reconcile/Pomodoro, and record sideloaded APK behaviour in `docs/BACKUP.md`.

## Tasks
- [ ] Enable `android.allowBackup: true` and add background WAL checkpointing
- [ ] Test Auto Backup & restore on physical phone with `adb shell bmgr` and record results in `docs/BACKUP.md`

## Acceptance Checks
- [ ] `npm run check` passes
- [ ] **Manual (test phone):** `bmgr` backup + uninstall + reinstall restores SQLite data completely

## Out of Scope
- Any new product features.
