# BKP-02 — Android Auto Backup & WAL Checkpointing

## What Was Built
- Verified `android.allowBackup: true` in `app.json` under `expo.android`.
- Added `checkpointWalOnBackground` in `src/db/client.ts` subscribed via `AppState?.addEventListener?.('change', checkpointWalOnBackground)` to run `PRAGMA wal_checkpoint(TRUNCATE);` whenever the app moves to `'background'`, ensuring SQLite WAL changes are flushed to the main database file before Android Auto Backup snapshots it.
- Documented the `adb shell bmgr` verification procedure (`bmgr enabled`, `bmgr backupnow com.edumate.app`, uninstall/reinstall or `bmgr restore com.edumate.app`) in `docs/BACKUP.md`.

## Notes & Untested Scope
- Guarded `AppState?.addEventListener?.(...)` and wrapped `PRAGMA wal_checkpoint(TRUNCATE);` in `try/catch` so importing `src/db/client.ts` in non-native or teardown contexts never throws.
- Physical-device `adb shell bmgr` backup/restore and sideloaded APK verification could not be executed because `adb devices` reported no connected Android device.
