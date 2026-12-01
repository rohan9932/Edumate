# BKP-01: Manual Export and Import

- **Depends:** `SET-01`
- **PD items to settle:** `PD-13`
- **Read first:** `docs/BACKUP.md`, `docs/screens/backup.md`, `docs/DB_SCHEMA.md`

## Goal
Implement versioned JSON manual backup export (`expo-sharing`), validated all-or-nothing import (`expo-document-picker`) with a local safety copy and animated real-progress loading screen, and the Backup screen.

## Overview for Learners
Manual export serializes all 14 SQLite tables into one versioned JSON file. Import wraps the wipe-and-insert in a SQLite transaction (`transaction.atomic()` in Django) so if anything fails—or the user cancels—zero data is lost.

## Files Owned
- `src/lib/backup.ts`, `src/lib/__tests__/backup.test.ts` (JSON schema validation & version migration)
- `src/services/backup.ts` (file I/O, safety copy, atomic SQLite restore, post-restore steps)
- `src/hooks/backup/useBackup.ts`
- `src/components/backup/BackupScreen.tsx`, `ImportProgressOverlay.tsx`
- `src/app/backup.tsx`

## Specification
1. **Export:** Versioned JSON (`formatVersion`, `schemaVersion`, `appVersion`, `exportedAt`, `data`), shared via `expo-sharing`. Updates `settings.last_manual_export_at`.
2. **Import:** Pick file via `expo-document-picker`; validate structure and `schemaVersion` (migrate older, refuse newer with clear message). Show `ConfirmModal` ("Replaces all local data"). Save local safety copy first. Run atomic transaction while displaying `ImportProgressOverlay` with real progress and blocked input.
3. **Post-restore:** Run migrations, call `reconcile()`, and close any expired running Pomodoro phase.

## Tasks
- [x] Implement `src/lib/backup.ts` (validation, older-version migration) + unit tests
- [x] Implement `src/services/backup.ts` (export, safety copy, atomic restore, post-restore)
- [x] Build `BackupScreen` and `ImportProgressOverlay`
- [x] Wire `src/app/backup.tsx`

## Acceptance Checks
- [x] `npm run check` passes (including `backup.test.ts`)
- [ ] **Manual (test phone):** Export JSON, wipe/modify data, import JSON and verify all 14 tables + notifications + Pomodoro restore cleanly; test invalid/newer-version file rejection

## Out of Scope
- Android Auto Backup verification (`BKP-02`), Google Drive API / OAuth (permanently dropped).
