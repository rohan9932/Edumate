# FND-03: Full Schema, First Migration, Repositories Base, Date Helpers, Service Stubs

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We defined all 14 Edumate SQLite tables in Drizzle ORM (`src/db/schema/*.ts`), generated the initial SQL migration (`0000_chemical_firelord.sql`), and created the SQLite client (`enableChangeListener: true`, `PRAGMA foreign_keys = ON`), `DbProvider` (migration runner + singleton `id = 1` seeding for `settings` and `pomodoro_state`), repository transaction helpers, pure local date/week helpers (`src/lib/dates.ts` + unit tests), and stubs for `requestReconcile()` and light haptics.

## 2. Key Concepts (Plain Words)
- **Drizzle Schema ≈ Django `models.py`:** Each `sqliteTable(...)` in `src/db/schema/` declares columns, defaults, foreign keys (`onDelete: 'cascade'`), and indexes in TypeScript, and `npx drizzle-kit generate` outputs the deterministic SQL migration file.
- **SQLite API 26 Boolean Defaults (`sql\`0\`` / `sql\`1\``):** Android 8.0 (API 26) ships SQLite 3.18, which predates SQLite 3.23's `TRUE`/`FALSE` literal keywords. Using `sql\`0\`` and `sql\`1\`` keeps Drizzle's TypeScript `boolean` mode while generating `DEFAULT 0` / `DEFAULT 1` SQL that works on every Android version.
- **Local `YYYY-MM-DD` Date Math:** JavaScript's `toISOString()` converts to UTC and can shift dates backward or forward near midnight. `src/lib/dates.ts` formats and parses dates using local calendar fields (`getFullYear`, `getMonth`, `getDate`) and UTC-normalized day diffs so Sunday–Saturday weeks and DST transitions stay exact.
- **Single-Owner Side Effects:** Feature code will call `requestReconcile()` and `triggerLightHaptic()` through `src/services/` instead of scattering OS notification or haptic calls inside UI components.

## 3. Data Flow
Schema definitions compile to SQL migrations and feed live reactive queries:
`src/db/schema/*.ts -> drizzle-kit generate -> src/db/migrations/*.sql -> DbProvider (useMigrations + singleton seed) -> repositories -> hooks -> components`

## 4. File Tour
- `src/db/schema/*.ts` — Drizzle table definitions for all 14 tables (`courses`, `routine`, `tasks`, `habits`, `pomodoro`, `notifications`, `settings`) and barrel `index.ts`.
- `src/db/migrations/**` — Initial generated SQL migration and Drizzle journal/manifest.
- `src/db/client.ts` — `openDatabaseSync('edumate.db', { enableChangeListener: true })` with foreign keys and WAL mode enabled.
- `src/db/DbProvider.tsx` — Runs `useMigrations`, seeds singleton rows (`settings`, `pomodoro_state`), and exposes `useDbStatus()`.
- `src/db/repositories/base.ts` — `nowMs()`, `runInTransaction()`, and `checkpointWal()` helpers.
- `src/lib/dates.ts` & `src/lib/__tests__/dates.test.ts` — Pure local date formatting, Sunday–Saturday week boundaries, days-left labels, `HH:MM` helpers, and Jest tests.
- `src/services/notifications.ts` & `src/services/haptics.ts` — `requestReconcile()` stub and Settings-aware `triggerLightHaptic()`.

## 5. Try It Yourself (Small Exercise)
Open `src/lib/__tests__/dates.test.ts` and add one more test case verifying `getCurrentWeekRange` for a Saturday date across a year boundary (for example, `'2027-01-02'`), then run `npm test` to confirm Sunday–Saturday week rollover works across New Year's Day.
