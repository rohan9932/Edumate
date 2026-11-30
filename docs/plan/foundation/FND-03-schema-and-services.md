# FND-03: Full Schema, First Migration, Repositories Base, Date Helpers, Service Stubs

- **Depends:** `FND-01`
- **PD items to settle:** `PD-03`, `PD-05`, `PD-07`, `PD-08`
- **Read first:** `docs/DB_SCHEMA.md`, `docs/ARCHITECTURE.md`

## Goal
Define all 14 SQLite tables in Drizzle ORM, generate the initial migration, create the database client (`enableChangeListener: true`) and repository base, implement pure date/week helpers with unit tests, and create `requestReconcile()` and `haptics` service stubs.

## Overview for Learners
In Django, you define `models.py` and run `makemigrations`. Here, `src/db/schema/*.ts` is your `models.py`, and `drizzle-kit generate` creates the SQL migration files. Keeping date math in `src/lib/dates.ts` lets us unit-test Sunday–Saturday week logic without needing a phone.

## Files Owned
- `src/db/client.ts`, `src/db/DbProvider.tsx` (runs `useMigrations` + seeds singleton `settings` and `pomodoro_state` rows)
- `src/db/schema/courses.ts`, `routine.ts`, `tasks.ts`, `habits.ts`, `pomodoro.ts`, `notifications.ts`, `settings.ts`, `index.ts`
- `src/db/migrations/**`
- `src/db/repositories/base.ts`
- `src/lib/dates.ts`, `src/lib/__tests__/dates.test.ts`
- `src/services/notifications.ts` (stub exporting `requestReconcile()`), `src/services/haptics.ts`

## Specification
1. **Schema:** Implement every table, column, default, foreign key (`ON DELETE CASCADE`), and index from `docs/DB_SCHEMA.md`.
2. **Migration & Client:** Open `expo-sqlite` with `enableChangeListener: true`. Generate initial migration with `drizzle-kit generate`. Create `DbProvider` that runs `useMigrations` and ensures singleton `id = 1` rows exist in `settings` and `pomodoro_state`.
3. **Date helpers (`src/lib/dates.ts`):** Pure functions for local `YYYY-MM-DD` formatting/parsing, Sunday–Saturday week boundaries, days-left calculations, and epoch-ms helpers, with full Jest unit tests.
4. **Service stubs:** `requestReconcile()` no-op stub (implemented in `NTF-02`) and `haptics.ts` light feedback wrapper checking `settings.haptics_enabled`.

## Tasks
- [x] Claim Schema Lock in `docs/IMPLEMENTATION_PLAN.md` and write all Drizzle schema files
- [x] Generate initial SQLite migration and verify `DbProvider` + singleton seeding
- [x] Implement `src/lib/dates.ts` and unit tests (`dates.test.ts`)
- [x] Implement `src/services/haptics.ts` and `requestReconcile()` stub; release Schema Lock

## Acceptance Checks
- [x] `npm run check` passes (including `dates.test.ts`)
- [x] `DB_SCHEMA.md` matches generated schema 1:1

## Out of Scope
- UI components or editing `src/app/_layout.tsx` (`FND-02` owns `_layout.tsx`; `FND-04` wires `DbProvider` into `_layout.tsx` to avoid Wave 2 conflicts).
