# Backup & Restore Design — Edumate

Edumate supports two backup paths with **no server, no sign-in, and no OAuth**:
1. **Android Auto Backup** (OS-managed)
2. **Manual Export & Import** (user-triggered versioned JSON)

> **Dropped approach:** Google Drive API `appDataFolder` with OAuth and a 24h in-app schedule is **permanently dropped** due to Google Workspace API policy. Do not reintroduce it.

---

## 1. Android Auto Backup

Reference: `https://developer.android.com/identity/data/autobackup`

- **Configuration:** Set `android.allowBackup: true` in `app.json` / `app.config.ts`. The `expo-sqlite` default database directory lives inside the app's files directory, which Auto Backup includes by default.
- **OS-controlled schedule:** Android decides when Auto Backup runs (device backup enabled, ≥ 24h since last backup, device idle, typically on Wi-Fi). It keeps only the latest copy and stops uploading above **25 MB**.
- **No in-app toggle or fake timestamp:** The app cannot trigger or query Auto Backup status. The Backup screen explains how Auto Backup works and where the phone's system setting lives, and **never** shows an invented "last backup" time.
- **Restore timing:** Occurs at install time (device setup, Play Store, or `adb install`) before first launch. A new phone that skipped restore during setup can only restore its own backups. Behaviour for sideloaded APKs is **unverified** until tested in `BKP-02`.
- **WAL checkpointing:** Because SQLite uses Write-Ahead Logging (WAL), `src/db/client.ts` listens to `AppState` and runs `PRAGMA wal_checkpoint(TRUNCATE);` whenever the app transitions to `'background'`, so Auto Backup captures a complete single-file state.
- **Verification (`BKP-02`):** Follow `https://developer.android.com/guide/topics/data/testingbackup.html` on a physical Android device with USB debugging enabled:
  1. Confirm Auto Backup is enabled on the device: `adb shell bmgr enabled`
  2. Trigger an immediate backup after creating sample data: `adb shell bmgr backupnow com.edumate.app`
  3. Uninstall and reinstall the app (or run `adb shell bmgr restore com.edumate.app`) and launch to verify SQLite data is intact.
  4. **Status:** Not yet run on a physical device (`adb devices` returned no connected devices during `BKP-02` implementation); sideloaded APK restore behaviour remains **unverified**.

---

## 2. Manual Export & Import (`BKP-01`)

Manual export and import is the **dependable way to move phones**, and the Backup UI states this clearly.

### Export
- Triggered by the **Export** button on the Backup screen.
- Serializes all 14 SQLite tables into **one versioned JSON file** (`PD-13`, not a raw `.db` copy), including:
  - `formatVersion` (e.g., `1`)
  - `schemaVersion` (Drizzle migration version)
  - `appVersion`
  - `exportedAt` (epoch ms)
  - `data`: all table rows
- Shares/saves the file using `expo-sharing`.
- Updates `settings.last_manual_export_at` and displays the last manual export date on the Backup screen.

### Import
- Triggered by the **Import** button on the Backup screen using `expo-document-picker`.
- **Validation:** Verifies JSON structure, `formatVersion`, and `schemaVersion`.
  - Older `schemaVersion`: runs forward migration/transform cleanly.
  - Newer `schemaVersion` than the installed app: **refuses** with a clear `"Update Edumate to import this backup"` message.
- **Warning modal:** Explains that importing **replaces all local data** (no merge; `PD-13`).
- **Safety copy:** Before wiping/replacing, saves a local safety copy of the current database/snapshot on the device.
- **Atomic restore & loading screen:** Runs inside a SQLite transaction (all-or-nothing) while showing an **interactive animated loading screen with real progress** that blocks user input. Cancelled or failed imports leave existing data untouched.

---

## 3. Post-Restore Steps (Both Paths)

After any restore (Auto Backup or Manual Import):
1. Run pending Drizzle migrations before rendering data.
2. Reconcile notifications: stored `os_notification_id` values are stale—compare with OS scheduled list and call `reconcile()`.
3. Check `pomodoro_state`: if `status === 'running'` and `phase_end_at <= Date.now()`, close the phase cleanly (`status = 'waiting_next'`).
4. After manual restore, refresh mounted screens from the restored database so they do not retain pre-import live-query results. Show the restore result, including any reminder-reconciliation warning.
