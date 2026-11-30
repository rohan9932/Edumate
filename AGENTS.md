# AGENTS.md — Edumate Agent Rules

Edumate is a minimal, offline-first study and productivity app (React Native / Expo / TypeScript / SQLite).
**Docs are the source of truth.** Never invent features, drop requirements, or silently deviate from `docs/`.

---

## 1. Read Order (Before Any Code)

1. `AGENTS.md` (this file)
2. `docs/IMPLEMENTATION_PLAN.md` (find your chunk, check dependencies and schema lock)
3. `docs/ARCHITECTURE.md` (stack, folder rules, dependency policy)
4. `docs/DECISIONS.md` (accepted decisions, PD items, open questions)
5. Relevant spec & screen docs (`docs/PRODUCT_SPEC.md`, `docs/DESIGN_SYSTEM.md`, `docs/DB_SCHEMA.md`, `docs/NOTIFICATIONS.md`, `docs/PERFORMANCE.md`, `docs/BACKUP.md`, `docs/screens/<screen>.md`)
6. Your chunk file: `docs/plan/<group>/<ID>-<slug>.md`

---

## 2. Standard Work Loop (One Chunk Per Session)

1. **Pull & Check**: `git pull`. Confirm all `Depends` for your chunk are `[x]` in `docs/IMPLEMENTATION_PLAN.md`. Confirm every `PD-*` item your chunk depends on is `Accepted` in `docs/DECISIONS.md` (if `Proposed`, ask the human first).
2. **Claim**: Mark your chunk `[~]` in `docs/IMPLEMENTATION_PLAN.md` with your `builder / agent` owner and start date. Commit `chore(plan): claim <ID>` on `main` and push.
3. **Branch**: Create `feat/<ID>-<slug>` (use a separate `git worktree` per agent when sharing a machine).
4. **Plan & Approve**: Present a short plain-language overview of your plan and the exact files you will touch. **Wait for human approval** before writing code.
5. **Execute Subtasks**: For each subtask in your chunk file:
   - Update any affected docs first (if behaviour or schema changes, get approval first).
   - Write code following `docs/ARCHITECTURE.md` and `docs/DESIGN_SYSTEM.md`.
   - Verify (tests, lint, typecheck).
   - Tick the checkbox `- [x]` in the chunk file and commit.
6. **Finish**:
   - Write `docs/learn/<ID>-<slug>.md` (see `docs/learn/README.md`).
   - Mark your chunk `[x]` in `docs/IMPLEMENTATION_PLAN.md` and append a row to the **Activity log**.
   - Run `npm run check` and perform any manual device checks.
   - **Stop** and report using the format in `docs/CONTRIBUTOR_PROMPT.md`. Do not start the next chunk.

---

## 3. Scope & File Ownership

- **One agent, one chunk.** Touch only the files listed in your chunk's `Files owned`, your own row in `docs/IMPLEMENTATION_PLAN.md`, and appended log lines.
- **Shared files** (`package.json`, lockfile, `src/app/_layout.tsx`, navigation, `src/global.css`, `src/db/schema/*`, `src/db/migrations/*`) may be edited **only** if your chunk explicitly owns them or a human approves.
- **Schema lock**: Check the Schema Lock table in `docs/IMPLEMENTATION_PLAN.md`. Never run two schema changes at once; only the lock holder may edit `src/db/schema/` or generate migrations.
- **No cross-feature imports**: Feature folders under `src/components/` never import from each other. Move shared code to `src/components/common/`, `src/hooks/`, or `src/lib/`.
- **Layering**: `src/app/` routes render one top-level screen component with no logic or DB access. Flow is `component -> hook -> repository -> db`.

---

## 4. Ask First Before

- Adding, removing, or upgrading any npm/Expo package (state name, purpose, size impact, dev-build requirement, and alternative).
- Changing database schema or migrations after `FND-03`.
- Deleting files or user data.
- Changing architecture rules, folder structure, or design tokens in `src/global.css` / `src/lib/theme.ts`.
- Implementing anything not in `docs/PRODUCT_SPEC.md`, or settling any `Proposed` PD item.
- Weakening any lint rule, typecheck, test assertion, or performance budget.

---

## 5. Honesty, Quality & Verification

- Never mark a task or check done without running it after your final edit.
- Report exact commands run and exact observed output.
- Explicitly state what was **not** tested, especially anything requiring a physical test phone (4 GB RAM, Android 8.0+).
- Never report a performance or APK size number you did not measure on a release build on a real device.
- Keep functions small, TypeScript `strict` (no `any`, no unexplained `@ts-ignore`), and files under 200 lines (hard limit 300, excluding library/generated/migration files).
- Run `npm run check` (`typecheck`, `lint`, `unit tests`, `check:docs`) before finishing.

---

## 6. Git Rules

- Agents may commit and push claims (`main`) and feature work (`feat/<ID>-<slug>`).
- **Humans merge** feature branches into `main`.
- Never force push, rewrite history, or commit secrets, API keys, or Android keystores.

---

## 7. Expo & Continuous Native Generation (CNG) Rules

- **Verify SDK 58 APIs:** Read the `expo` version in `package.json` (`~58.1.0`) and consult `https://docs.expo.dev/versions/v58.0.0/` or `https://docs.expo.dev/llms.txt` before using Expo/React Native APIs; never rely on stale training memory.
- **Expo CLI:** Always install approved Expo packages with `npx expo install <pkg>` (not bare `npm install`), and diagnose issues with `npx expo-doctor` / `npx expo install --fix`.
- **CNG (`android/` & `ios/`):** Generated native directories are gitignored—never edit them by hand. Configure native behavior in `app.json` / `app.config.ts` and config plugins.
- **Dev builds:** Libraries with custom native code (`expo-notifications`, etc.) require a development/release build (`npx expo run:android`), not Expo Go.
- **Expo Router:** Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`. Keep all non-route logic outside `src/app/`.
