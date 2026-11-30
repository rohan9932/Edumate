# FND-01: Scaffold, Tooling, Guard Scripts, Dependency Approval, Release-Build Baseline

- **Depends:** `DOC-00`
- **PD items to settle:** `PD-14`
- **Read first:** `AGENTS.md`, `docs/ARCHITECTURE.md`, `docs/PERFORMANCE.md`, `docs/DECISIONS.md`

## Goal
Scaffold the Expo SDK 58 TypeScript app without overwriting `docs/`, get batch approval for needed packages, configure NativeWind + Drizzle + Metro + Babel + ESLint/guard scripts, and measure the baseline release APK on the test phone.

## Overview for Learners
Think of this like `django-admin startproject` plus configuring your linter, test runner, and `settings.py`. We also build a custom `npm run check` gatekeeper so future chunks cannot accidentally break layering rules or leave docs out of sync.

## Files Owned
- `package.json`, `package-lock.json`, `tsconfig.json`, `app.json` (or `app.config.ts`)
- `babel.config.js`, `metro.config.js`, `tailwind.config.js`, `drizzle.config.ts`
- `eslint.config.*`, `jest.config.*`, `scripts/check-docs.*`
- `AGENTS.md` (merged with Expo template rules, staying < 12,000 chars)
- `docs/ARCHITECTURE.md` (approved dependency table), `docs/PERFORMANCE.md` (baseline row)

## Specification
1. **Safe scaffold:** Run `npx create-expo-app@latest` in a **temporary folder** and move the generated files into the repository so `docs/` and `MASTER_PROMPT.md` are **not overwritten**. The Expo template ships its own `AGENTS.md`: **merge its Expo-specific rules into our `AGENTS.md`** while keeping it under 12,000 characters.
2. **Batch dependency approval:** Present one approval table (name, purpose, size impact, dev-build requirement, alternative) for: `expo-notifications`, `expo-haptics`, `expo-file-system`, `expo-build-properties`, `@shopify/flash-list`, `@react-native-community/datetimepicker`, `react-native-pager-view`, `react-native-tab-view`, Geist font package, and Jest/testing tools. Install approved packages with `npx expo install` and verify with `npx expo-doctor`.
3. **Bundler & Drizzle config:** Apply exact `babel.config.js`, `metro.config.js`, and `nativewind/types` / `*.css` declarations from `docs/ARCHITECTURE.md`. Configure `drizzle.config.ts` (`dialect: 'sqlite'`, `driver: 'expo'`).
4. **Release build setup:** Configure per-ABI Android builds (`arm64-v8a`, `armeabi-v7a`), R8 minify, resource shrinking, and remove unused template packages/assets. Verify all approved packages support Android API 26+.
5. **Guard scripts (`npm run check`):**
   - `typecheck` (`tsc --noEmit`)
   - `lint` (300-line file limit, `src/app` import boundary, no `src/db/client` in components, no cross-feature imports)
   - `test` (Jest unit test runner)
   - `check:docs` (tracker/chunk sync, `[x]` chunks have ticked boxes + learning note + activity row, schema/docs sync, dependency table sync)

## Tasks
- [ ] Run `create-expo-app` in a temp directory, move into repo, and merge template `AGENTS.md`
- [ ] Request and record human approval for the batch dependency list in `docs/ARCHITECTURE.md`
- [ ] Configure NativeWind 4.2 + Tailwind 3.4, Babel, Metro, Drizzle config, and TypeScript strict mode
- [ ] Implement `npm run check` (`typecheck`, `lint`, `test`, `check:docs`) and pre-push/CI config
- [ ] Configure Android per-ABI + R8 release build and measure baseline on the test phone

## Acceptance Checks
- [ ] `npm run check` passes with 0 errors
- [ ] `npx expo-doctor` reports no blocking issues
- [ ] **Manual (test phone — 4 GB RAM, Android 8.0+):** Build release APK, install fresh, measure and log installed size (target ~50 MB, limit 70 MB) and cold start (`<= 2.5s`) in `docs/PERFORMANCE.md`

## Out of Scope
- Building UI screens, theme tokens, or database tables (`FND-02`, `FND-03`).
