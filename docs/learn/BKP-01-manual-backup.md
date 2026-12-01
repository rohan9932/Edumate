# BKP-01: Manual Export and Import

**Builder / Agent:** Rohan / Codex & Antigravity  
**Date:** 2026-12-01

## 1. What Was Built
We implemented manual versioned JSON backup export and atomic import: schema/validation/migration helpers in `src/lib/backupSchema.ts`, `src/lib/backupValidation.ts`, and `src/lib/backup.ts` + Jest tests (`backup.test.ts`, `backupDatabase.test.ts`), file I/O and transactional SQLite restore in `src/services/backupFiles.ts`, `src/services/backupData.ts`, and `src/services/backup.ts`, post-restore tab refresh via `DbProvider` (`refreshDb()` / `dbRevision`), `useBackup` hook, `BackupScreen` + `ImportProgressOverlay`, and `src/app/backup.tsx`.

## 2. Key Concepts (Plain Words)
- **Versioned JSON Envelope (`PD-13`):** Export packages all 14 SQLite tables with `formatVersion`, `schemaVersion`, `appVersion`, and `exportedAt` and shares the file via `expo-sharing`. Newer `schemaVersion` backups are rejected cleanly without touching local data.
- **Safety Copy + Atomic Restore:** Before replacing data, `restoreBackup` saves a local safety copy on the device, then wipes and re-inserts all 14 tables inside one exclusive SQLite transaction with `PRAGMA foreign_key_check`—if anything fails, nothing is lost.
- **Post-Restore Refresh:** After restore, migrations run, expired running Pomodoro phases close to `waiting_next`, notifications reconcile, and `refreshDb()` remounts the main tab screens so live queries reflect the restored database immediately.

## 3. Data Flow
`BackupRoute -> BackupScreen -> useBackup -> backup service (exportBackup / restoreBackup) -> backupData & backupFiles + DbProvider.refreshDb() + reconcileNotifications()`

## 4. File Tour
- `src/lib/backupSchema.ts`, `backupValidation.ts`, `backup.ts` & tests — Table order, JSON envelope validation, schema version checks, and SQLite round-trip tests.
- `src/services/backupFiles.ts`, `backupData.ts`, `backup.ts` — `expo-sharing`, `expo-document-picker`, local safety copy, transactional restore, and post-restore notification/Pomodoro sync.
- `src/db/DbProvider.tsx` & `src/app/(tabs)/_layout.tsx` — `dbRevision` / `refreshDb()` to refresh mounted tab screens after restore.
- `src/hooks/backup/useBackup.ts`, `src/components/backup/BackupScreen.tsx`, `ImportProgressOverlay.tsx`, `src/app/backup.tsx` — Backup UI, confirmation modal, progress overlay, and thin route.

## 5. Try It Yourself (Small Exercise)
Export a JSON backup, modify or delete some tasks/courses, import the JSON file, verify the progress overlay blocks input, and confirm all 14 tables, theme, Pomodoro state, and notifications restore cleanly.
