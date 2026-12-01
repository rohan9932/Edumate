# Screen: Backup

**Route:** `/backup` (Secondary screen)  
**Component:** `src/components/backup/BackupScreen.tsx`  
**Chunk:** `BKP-01` (Auto Backup docs/tests verified in `BKP-02`)

## Layout Sketch

```text
+---------------------------------------+
| [<] Backup                            |  <- TopBar (secondary back button)
+---------------------------------------+
| MANUAL BACKUP (Recommended for moving |
| phones)                               |
| Last manual export: 2026-11-30        |
| [ Export Backup ]   [ Import Backup ] |
|                                       |
| ANDROID AUTO BACKUP                   |
| Managed by Android (up to 25 MB on    |
| Wi-Fi when idle). No in-app toggle.   |
| Check: Phone Settings > Google >      |
| Backup.                               |
+---------------------------------------+

Import Loading Overlay (blocks input):
+---------------------------------------+
|        ( Animated Spinner )           |
|     Restoring backup... 65%           |
|     Validating -> Saving safety copy  |
|     -> Writing tables -> Migrating    |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Button`, `ConfirmModal` (warning before replace), `Progress` / animated loading overlay.

## States
- **Never exported:** `"Last manual export: Never"`.
- **Importing:** Full-screen or modal animated loading view with real step progress (`0%`–`100%`), blocking all other input and hardware back.
- **Invalid / newer schema file:** Clear error message (`"Update Edumate to import this backup"`); existing data untouched.
- **Restored:** Refresh mounted screens from the restored data and show a result, including any reminder-reconciliation warning.

## Actions
- **Export Backup:** Builds versioned JSON, opens `expo-sharing`, updates `last_manual_export_at`.
- **Import Backup:** Opens `expo-document-picker` → validates → shows `ConfirmModal` ("Replaces all local data") → saves local safety copy → atomic SQLite restore + migrations + `reconcile()` + Pomodoro check.
