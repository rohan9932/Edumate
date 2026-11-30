# FND-01: Scaffold, Tooling, Guard Scripts, Dependency Approval, Release-Build Baseline

**Builder / Agent:** Rohan / Antigravity  
**Date:** 2026-11-30

## 1. What Was Built
We scaffolded Edumate on Expo SDK 58 (`React 19.3.0`, `React Native 0.88.1`, `TypeScript ~6.0.3`), removed unused template demo packages and assets, and installed the approved foundation libraries via `npx expo install`. We configured NativeWind 4.2 + Tailwind CSS 3.4, Metro `.sql` / CSS bundling, Babel `inline-import`, `drizzle.config.ts`, Android API 26+ per-ABI + R8 release settings, and the `npm run check` gatekeeper (`typecheck`, `lint`, `test`, `check:docs`) with a pre-push git hook and GitHub Actions workflow.

## 2. Key Concepts (Plain Words)
- **Continuous Native Generation (CNG):** Instead of committing and hand-editing `android/` and `ios/` folders (like editing compiled build artifacts), Expo generates them on demand from `app.json` and config plugins (`expo-build-properties`, `expo-splash-screen`, `expo-sqlite`). Think of `app.json` as your declarative build recipe.
- **Metro + Babel Pipeline:** Babel transforms JSX and `.sql` migration imports (`babel-plugin-inline-import`) into JavaScript, while Metro resolves modules and compiles `src/global.css` via `withNativeWind` so Tailwind classes work in React Native.
- **Architectural Guard Rules (`eslint.config.mjs`):** Custom ESLint rules act like automated code review—stopping `src/app/` routes from importing hooks/DB directly, stopping components from bypassing hooks to touch SQLite, keeping feature folders isolated, and capping files at 300 lines.
- **R8 & Per-ABI Splits:** Enabling `enableMinifyInReleaseBuilds` and `enableShrinkResourcesInReleaseBuilds` strips unused Java/Kotlin code and resources, while `buildArchs: ["arm64-v8a", "armeabi-v7a"]` excludes emulator-only `x86` native binaries to keep the APK compact on 4 GB RAM phones.

## 3. Data Flow
In `FND-01`, the main flow is the **build & verification pipeline** rather than runtime database queries:
`Code / Docs Edit -> npm run check (tsc -> eslint + custom guards -> jest -> check:docs) -> pre-push / CI pass`
At runtime, the minimal route flows cleanly through the thin-route boundary:
`src/app/index.tsx -> src/components/common/PlaceholderHome.tsx`

## 4. File Tour
- `package.json` — Scripts (`check`, `typecheck`, `lint`, `test`, `check:docs`, Android release helpers) and SDK 58 pinned dependencies.
- `app.json` — App metadata, `android.allowBackup: true`, `minSdkVersion: 26`, per-ABI `buildArchs`, R8 minification, and resource shrinking.
- `babel.config.js` / `metro.config.js` / `tailwind.config.js` — NativeWind 4.2 + Tailwind 3.4 + Drizzle `.sql` inline-import bundler wiring.
- `drizzle.config.ts` — Drizzle Kit config (`dialect: 'sqlite'`, `driver: 'expo'`).
- `tsconfig.json` / `nativewind-env.d.ts` / `global.d.ts` — Strict TypeScript 6.0 setup with `*.css`, `*.sql`, `nativewind/types`, and `@types/jest`.
- `eslint.config.mjs` / `scripts/eslint-edumate-plugin.mjs` — ESLint flat config enforcing 300-line limit and layering/isolation rules.
- `scripts/check-docs.mjs` — Verifies `IMPLEMENTATION_PLAN.md`, chunk files, learning notes, `DB_SCHEMA.md`, `ARCHITECTURE.md` dependency table, and `AGENTS.md` size stay in sync.
- `jest.config.js` / `src/lib/constants.ts` / `src/lib/__tests__/constants.test.ts` — `jest-expo` unit test runner and baseline smoke test.
- `.githooks/pre-push` / `.github/workflows/check.yml` — Automated pre-push and CI verification running `npm run check`.

## 5. Try It Yourself (Small Exercise)
Try adding a temporary forbidden import (for example, `import { Text } from 'react-native'` or a cross-feature import) inside `src/app/index.tsx`, run `npm run lint`, observe the `edumate/app-route-boundary` error message, and then remove the import so `npm run check` passes again.
