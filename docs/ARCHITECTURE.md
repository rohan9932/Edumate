# Architecture & Tech Stack — Edumate

## 1. Tech Stack

Scaffolded with `npx create-expo-app@latest` (verified baseline on 30 Nov 2026: Expo SDK `58.1.0`, React Native `0.88.1`, React `19.3.0`, TypeScript `6.0`).

| Purpose | Choice | Notes |
| --- | --- | --- |
| Routing | Expo Router (`src/app`) | Template default |
| Styling | NativeWind `4.2.x` + Tailwind CSS `3.4.x` | **Not** Tailwind 4, **not** NativeWind 5 pre-release |
| UI Library | React Native Reusables + `@rn-primitives/*` | `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate` |
| Icons & SVG | `lucide-react-native`, `react-native-svg` | Used for icons and stat rings |
| Database | `expo-sqlite` + Drizzle ORM `0.45.x` | `drizzle-kit`, `babel-plugin-inline-import` |
| Backup I/O | `expo-sharing`, `expo-document-picker` | Approved for `BKP-01` |

### Verified Bundler & Drizzle Configuration
- `babel.config.js`: presets `[['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel']`; plugins include SQL inline imports and `scripts/nativewind-image-background-compat.cjs`.
- NativeWind 4's CSS interop eagerly accesses React Native's deprecated `ImageBackground` export. The compatibility plugin removes only that registration from `react-native-css-interop` at build time; recheck and remove the workaround when upgrading NativeWind. App code must use a `View` containing an absolutely positioned `Image` for background images, following [React Native's guidance](https://reactnative.dev/docs/imagebackground).
- `metro.config.js`: push `'sql'` to `resolver.sourceExts`; wrap with `withNativeWind(config, { input: './src/global.css', inlineRem: 16 })`.
- Type declarations: `nativewind/types` reference, plus `*.css` module declaration if `tsc` requires it.
- Swipeable main screens: Expo Router's `TopTabs` from `expo-router/js-top-tabs` with `tabBarPosition="bottom"` and a custom bar built from design tokens. Verify pager package versions with `npx expo-doctor` and test gestures on a physical phone.
- Drizzle: `dialect: 'sqlite'`, `driver: 'expo'`; apply migrations via `useMigrations` from `drizzle-orm/expo-sqlite/migrator`; open SQLite with `enableChangeListener: true` for live queries.

---

## 2. Dependency Approval Policy

Only the packages in Section 1 are pre-approved. **Every other package requires human approval first**, presenting:
1. Package name & version
2. Purpose
3. APK size impact
4. Whether it requires a native development build (vs Expo Go)
5. Alternative without the package

`FND-01` presents one batch approval request (expected: `expo-notifications`, `expo-haptics`, `expo-file-system`, `expo-build-properties`, `@shopify/flash-list`, `@react-native-community/datetimepicker`, `react-native-pager-view`, `react-native-tab-view`, `@expo-google-fonts/geist` or font package, and Jest/testing tools). Always install Expo packages via `npx expo install` and read the SDK 58 docs (`https://docs.expo.dev/versions/v58.0.0/`) before using any API.

### Approved Additional Dependencies Log
*(Populated when `FND-01` batch request is approved; `check:docs` verifies `package.json` matches this table + core Expo SDK 58 template baseline.)*

| Package | Purpose | Approved By | Chunk |
| --- | --- | --- | --- |
| `expo-sqlite` | Local SQLite database | Master Prompt | `FND-01` |
| `drizzle-orm`, `drizzle-kit`, `babel-plugin-inline-import` | Type-safe SQLite ORM, migrations, `.sql` inline imports | Master Prompt | `FND-01` |
| `nativewind`, `tailwindcss` | Utility-first styling (`4.2.x` + Tailwind `3.4.x`) | Master Prompt | `FND-01` |
| `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate` | React Native Reusables styling utilities | Master Prompt | `FND-01` |
| `@rn-primitives/alert-dialog`, `@rn-primitives/checkbox`, `@rn-primitives/dialog`, `@rn-primitives/dropdown-menu`, `@rn-primitives/portal`, `@rn-primitives/progress`, `@rn-primitives/select`, `@rn-primitives/separator`, `@rn-primitives/slot`, `@rn-primitives/switch` | React Native Reusables accessible primitives | Master Prompt | `FND-02` |
| `lucide-react-native`, `react-native-svg` | Icons & stat rings | Master Prompt | `FND-01` |
| `expo-notifications` | Local notifications & Android channels | Rohan | `FND-01` |
| `expo-haptics` | Subtle haptic feedback | Rohan | `FND-01` |
| `expo-file-system` | Local backup safety copy & JSON file I/O | Rohan | `FND-01` |
| `expo-build-properties` | Android per-ABI, R8 minify, resource shrinking, API 26+ config | Rohan | `FND-01` |
| `@shopify/flash-list` | 60 fps virtualized lists | Rohan | `FND-01` |
| `@react-native-community/datetimepicker` | Native date & time pickers | Rohan | `FND-01` |
| `react-native-pager-view`, `react-native-tab-view` | Native swipeable 5-tab pager (`TopTabs`) | Rohan | `FND-01` |
| `@expo-google-fonts/geist` | Geist font family (bundle weights `400`, `500`, `600`, `700` only) | Rohan | `FND-01` |
| `jest`, `jest-expo`, `@types/jest`, `eslint`, `eslint-config-expo` | Unit tests, ESLint, and architectural guard checks | Rohan | `FND-01` |
| `expo-sharing`, `expo-document-picker` | Manual backup export/import | Master Prompt | `BKP-01` |
| `expo-audio` | Foreground Pomodoro completion chime fallback | Rohan | `fixes` |
| `expo-auth-session`, `expo-web-browser`, `expo-crypto`, `expo-secure-store` | Optional Google OAuth 2.0 PKCE + secure token storage for Google Calendar sync | Rohan | Post-`REL-01` |
| `@shopify/react-native-skia` | In-memory view snapshot (`makeImageFromView`) and circular reveal overlay for theme switching | Rohan | Post-`REL-01` |
| `expo-clipboard` | Copy routine AI prompt to clipboard | User | Post-`REL-01` |

---

## 3. Folder Structure & Layering

```text
src/
  app/                 Expo Router routes ONLY (thin wrappers)
  components/
    ui/                React Native Reusables (library-managed)
    common/            Custom shared components (rings, sheet, pickers, routine grid)
    layout/            TopBar (with BackButton), BottomNav, ScreenShell
    dashboard/         Home dashboard components
    routine/           Routine setup & editing components
    tasks/             Tasks list & detail components
    pomodoro/          Pomodoro timer & settings components
    habits/            Habits list, heatmap & form components
    courses/           Course list, detail, forms & archived semesters
    notifications/     Notification history screen
    settings/          Settings screen
    backup/            Backup export/import & loading screen
    quick-add/         Quick-add FAB menu & creation forms
  hooks/<group>/       Data (Drizzle live queries) & behaviour hooks
  db/
    client.ts          SQLite connection & Drizzle instance
    schema/<group>.ts  Drizzle table definitions (Django models equivalent)
    migrations/        Generated SQL migrations (Django migrations equivalent)
    repositories/      Data access functions per domain
  services/            Side effects: notifications, haptics, backup
  lib/                 Pure TypeScript logic (no React, no DB, unit tested)
```

### Django / React Mental Model
- **`src/db/schema/*.ts` ≈ Django `models.py`**: Defines tables, columns, foreign keys, and indexes in TypeScript.
- **`src/db/migrations/` ≈ Django `migrations/`**: Generated SQL files from `drizzle-kit generate` — never edit user data destructively.
- **`src/db/repositories/*.ts` ≈ Django Managers / QuerySets**: All SQL reads and writes live here.
- **`src/hooks/<group>/*.ts`**: Connect repositories to React components using Drizzle live queries + local UI state.
- **`src/lib/*.ts`**: Pure functions (dates, sorting, streaks, ring math, routine spans) — easiest to unit test with Jest.

---

## 4. Strict Conventions

1. **Thin routes:** A file in `src/app/` imports **one top-level screen component** from `src/components/<group>/` and renders it. Zero business logic, styling, or DB access in `src/app/`. Layout files hold navigators and providers only.
2. **Unidirectional flow:** `component -> hook -> repository -> db`. Components **never** import `src/db/client`.
3. **Feature isolation:** Feature folders under `src/components/` do **not** import from each other. Shared code moves to `src/components/common/`, `src/hooks/`, or `src/lib/`.
4. **File size:** One responsibility per file. Aim for **under 200 lines**; hard limit **300 lines** (library `ui/`, generated, and migration files exempt).
5. **TypeScript strict:** `strict: true`, no `any`, no unexplained `@ts-ignore`.
6. **Platform isolation:** Avoid Android-only APIs in shared code; isolate platform-specific behaviour (e.g., Android notification channels, Auto Backup) in `src/services/` so a future iOS `.ipa` remains feasible.
7. **State management:** SQLite + Drizzle live queries for persisted data; local React state for ephemeral UI. Adding a state library (Zustand, Redux, etc.) requires human approval.
8. **Unit tests:** All pure logic in `src/lib/` must have unit tests (dates, week boundaries, task ordering, 24h cleanup, ring math, habit schedules & streaks, routine spans & overlap, Pomodoro timer restore).

---

## 5. Machine-Enforced Checks (`npm run check`)

Built in `FND-01` and run in pre-push hooks and CI:
- `typecheck`: `tsc --noEmit`
- `lint`: ESLint + custom guard rules (300-line limit, `src/app` import boundary, no DB client in components, no cross-feature imports)
- `test`: Jest unit tests for `src/lib/`
- `check:docs`: Fails if a tracker row and chunk file disagree; if a `[x]` chunk has unticked boxes, no learning note, or no activity log row; if schema/migrations changed without updating `DB_SCHEMA.md`; or if dependencies changed without updating `ARCHITECTURE.md`.
