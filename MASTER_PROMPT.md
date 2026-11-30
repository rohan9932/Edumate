# Edumate master prompt (Stage 0: documentation)

Builder 1: `Rohan`  |  Builder 2: `Shakib`  |  Git remote: `https://github.com/rohan9932/Edumate.git`  |  Weakest target device: **4 GB RAM, Android 8.0 or newer**

If any placeholder above is still unfilled, ask for it before you finish. Do not invent values.

---

## 0. Your mission now

You are the lead architect of **Edumate**, a minimal, offline-first study and productivity app. In this session you write **documentation and agent rules only**.

- Do NOT scaffold the app, install packages, or write app code.
- Create every file listed in section 9, using sections 1 to 14 as the source material. Carry every requirement over. Do not drop, soften or add features.
- Where this prompt is silent, contradictory or technically impossible, ask. Do not assume. Record the question in `docs/DECISIONS.md`.
- When done, report as described in section 15 and STOP. Code starts only in later sessions, through `docs/CONTRIBUTOR_PROMPT.md`.

## 1. Team and context

- Two human builders, each possibly running several agents in parallel. Work must be split into independent chunks.
- The builders know React and Tailwind, and have some Django background. They want to **learn while shipping**: explain the overview and the reasoning in plain language, relating new ideas to what they know (for example Drizzle schema vs Django models).
- Mainly Android. An iOS `.ipa` may be needed later, so avoid Android-only choices in shared code and isolate platform-specific code.
- English only. TypeScript only.

## 2. Product specification

Week = Sunday to Saturday. All data is local and SQLite is the source of truth. The app is fully usable with no network and no account.

### 2.1 Navigation
- Top bar on the five main screens: screen title, notifications icon, settings icon.
- **Back button:** every screen opened on top of a main screen (Routine, Notifications, Settings, Backup, Archived semesters and its detail, course detail, task detail, and full-screen forms) has a back button at the top left of its top bar, then the title. It is a plain thin chevron pointing left (`lucide-react-native` `ChevronLeft`) in the foreground colour, with no label, border or filled background, like `docs/reference/back-button.png`. Use the library's ghost icon button at phone size, so the touch area stays comfortable. The five main screens have no back button.
- The back button and the Android system back button or gesture do the same thing. If there is no screen to go back to (for example, opened from a notification), go to Home. Modals and bottom sheets close with back first.
- Build it once in `components/layout/` (chunk FND-02) and reuse it; no screen draws its own.
- Bottom nav, exactly five items: Home, Tasks, Pomodoro, Habits, Courses.
- **Swipe between the five main screens**, in bottom nav order. The page follows the finger. Swiping right to left (←) opens the page on the right (Home → Tasks); swiping left to right (→) opens the page on the left (Tasks → Home). No wrap-around at either end.
  - The active nav item updates with the swipe; tapping a nav item still works. Each page keeps its scroll position and state.
  - Only the five main screens swipe. It is off while a modal or sheet is open and on screens opened on top.
  - Horizontally scrolling content (for example a wide heatmap) takes the gesture inside its own area, and slightly diagonal vertical scrolling must not change page. The Android back gesture at screen edges keeps working.
  - It must be smooth on the test phone: native pager, no JavaScript-driven page position, lazy loading without heavy work on every swipe and no blank flash on a first visit.
- Routine is its own screen, not a nav bar item. It opens from the **Today's classes** section on Home.
- Archived semesters have their own read-only screen (see 2.7).
- A floating quick-add action button opens a menu that opens the creation form for: Task, Topic, Exam. Topic and Exam forms require picking a current-semester course.

### 2.2 Home dashboard, in this order
1. Stat rings: **Tasks** (done / total, for example 7/10) and **Habits** (done / total due today).
2. Daily tasks: overdue and today's tasks, checkable in place.
3. Upcoming exams in the **current week** only (today to Saturday), each showing days left ("Today", "in 2 days").
4. Today's classes from the routine. This section is the way into the Routine screen:
   - No routine yet: the empty space shows an **Add your routine** button that starts routine setup.
   - Routine exists: an **Open routine** button opens it. With no classes today, also say "No classes today".
5. Topics to finish this week.

Task ring formula: `done` = tasks completed today (including ones already cleared from the list). `total` = `done` + open tasks whose due date is today or earlier.

### 2.3 Routine
- Reference: a university routine grid (`docs/reference/routine-sample.pdf`): days as rows, equal time slots as columns. Sample: Sunday to Thursday, 12 slots of 50 minutes from 08:00 to 18:00.
- First visit: ask for the number of slots and the time per slot (and see PD-02).
- The user then creates or updates the routine by placing courses in cells, picking from existing current-semester courses. If there are none, the picker offers to add a course.
- The user chooses how many consecutive slots an entry spans. Example: a 2.5 hour lab spans 3 slots of 50 minutes.
- A cell shows course, room and teacher; an entry may carry a section label such as C1. One slot may hold two stacked entries (the sample has C1 and C2 labs in the same time).
- The grid scrolls horizontally with the day column and time header fixed.
- Keep it simple: no attendance, no class cancellation.

### 2.4 Tasks
- Create, read, update, delete. Fields: name (required), priority P1 to P4 (default **P4**), description (optional), due date (**optional**).
- Order of groups: overdue pending (each showing its date), then today, then future, then undated. Inside a group, sort by priority.
- Tapping a task opens its details: name, priority, date, description.
- A completed task gets a strikethrough line. It is removed automatically 24 hours after completion. A "Clear completed" button removes completed tasks at any moment.
- Clearing must not lower today's ring: hide the row first (`hiddenAt`), purge it once it is older than 24 hours.
- Not in scope: due time, per-task reminder, course link, recurrence, subtasks.

### 2.5 Pomodoro
- Standalone, not linked to tasks or courses.
- Defaults: 25 min focus, 5 min short break, 15 min long break, long break after 4 rounds. All editable.
- Keeps correct time in the background and after the app is killed: persist the phase end timestamp, never rely on a running JS interval. Schedule a local notification at the end; cancel it on pause or reset.

### 2.6 Habits
- Create fields: name, question (answered yes/no), frequency, reminder, notes (optional).
- Frequency is **every N days** (N >= 1, so 1 means daily).
- Only today's due occurrence can be marked. **Past days are never editable.**
- Each habit has a simple calendar heatmap showing done, missed and not-scheduled days, plus the streak (consecutive due occurrences done; an unmarked today does not break it).
- Changing N applies from today and must not rewrite history (store schedule versions).

### 2.7 Courses and semesters
- The list shows **current semester courses only**, split into Theory and Lab. A lab is a separate course from its theory course.
- Course fields: name, teacher name, overview, credit (decimals allowed), type (theory or lab). See PD-03 for code.
- Course detail has three sections:
  - **Due topics**: title, optional due date, done state.
  - **Assignments**: title, status `Not started` (default), `Working`, `Finished`.
  - **Exams**: type `Quiz`, `Mid` or `Final`, date.
- No marks or grade tracking.
- "Archive semester" button opens a warning modal. On confirm the semester is archived (data kept), its courses and routine disappear from the app's active views, its reminders are cancelled, and a new semester can be started.
- **Archived semesters screen** (read-only): lists archived semesters. Opening one shows its Theory and Lab courses, each course's details, topics, assignments and exams, and that semester's routine grid. Nothing there can be edited or marked, and it never appears on Home or in notifications. It has an empty state.

### 2.8 Notifications
- Local notifications only: a **daily task summary**, per-habit reminders, **one** exam alert N days before (default **2**, user adjustable), class reminders, assignment reminders.
- The top bar notifications icon opens an in-app **history** list.
- Finished assignments, completed tasks and archived semesters must not notify.

### 2.9 Settings
- Theme switcher, vibration (haptic) toggle, notification preferences, a "Backup" row that opens the Backup screen.

### 2.10 Backup (built last, see section 12)
Two paths, with no server, no sign-in and no OAuth:
- **Android Auto Backup** (`android.allowBackup: true`): Android itself backs up the SQLite database to the user's Google account (25 MB limit) and restores it when Android reinstalls the app.
- **Manual export and import**: the user exports a backup file and shares or saves it with `expo-sharing`, then imports it with `expo-document-picker`. Import shows an interactive animated loading screen with real progress.

## 3. Proposed defaults (NOT yet confirmed by the builders)

Write these into `docs/DECISIONS.md` with status `Proposed`. An agent must get a human "yes" for every PD item its chunk depends on **before coding**, then mark it `Accepted` or replace it.

| ID | Proposal |
| --- | --- |
| PD-02 | Routine setup also asks first slot start time and active days (preselect Sunday to Thursday). Slots are back to back. |
| PD-03 | Courses get an optional short `code` (for example CSE 2207) for compact routine cells. |
| PD-04 | Changing slot settings shows a warning; entries that no longer fit are removed after confirmation. Overlapping placement asks before stacking. |
| PD-05 | Assignment fields also include optional description and optional due date (no date means no reminder). Exams also take optional start time, notes and a per-exam alert lead override. |
| PD-06 | "Topics this week" includes open overdue topics. Undated topics are excluded. |
| PD-07 | Reminder defaults: summary, exam and assignment alerts at 08:00; assignment 1 day before; class 10 minutes before. All editable. A habit reminder is an optional time of day. |
| PD-08 | Habit schedule counts from its creation date. |
| PD-09 | Theme options are Light, Dark, System (default System). |
| PD-10 | Pomodoro durations are edited on the Pomodoro screen; the next phase waits for a tap. No session history. |
| PD-11 | Quick-add button appears on Home, Tasks and Courses. |
| PD-12 | The archive button and the entry to the Archived semesters screen both live on the Courses screen. On first course creation or routine setup, whichever comes first, ask for the semester name. |
| PD-13 | The export is one versioned JSON file (not a raw `.db` copy). Import replaces all local data (no merge) after a warning modal, and first saves a safety copy on the device. |
| PD-14 | Cold start target: 2.5 seconds or less on the test phone, release build. |
| PD-15 | Priority colours: P1 red, P2 amber, P3 blue, P4 muted grey. |

Also record these in `docs/DECISIONS.md` as **Accepted** (30 Nov 2026):
- Routine opens from the Today's classes section on Home, with an "Add your routine" button when none exists.
- Archived semesters get their own viewing screen.
- Backup is Android Auto Backup plus manual export and import. The earlier plan (Google Drive API `appDataFolder` with OAuth and a 24 hour in-app schedule) is **dropped**: Google's Workspace API policy does not allow backing up app content to Drive without express written consent. Do not reintroduce it.

## 4. Design system

Source of truth: React Native Reusables (https://reactnativereusables.com), **NativeWind** variant. Use its components, spacing, radius, typography and variants unmodified. Screenshots of the intended look (light and dark) live in `docs/reference/`.

- Add components with the library CLI: `npx @react-native-reusables/cli@latest add <name>`. Never hand-rewrite a component the library already has.
- Keep the library's **phone sizes** (button default `h-10`, small `h-9`, icon `h-10 w-10`; text `text-sm`). No oversized controls.
- Font: Geist, bundling only the weights used (400, 500, 600). Icons: `lucide-react-native`.
- Monochrome everywhere. Colour is allowed **only** in: destructive/error states, task priority P1 to P4, habit heatmap, dashboard rings. Rings and heatmap use the `chart-*` tokens. Priority also shows its text label, never colour alone.
- Theory vs lab is distinguished without colour (text badge and bar style).
- Pieces the library lacks (stat ring with `react-native-svg`, date and time picker, bottom sheet, routine grid, bottom nav, floating button, toast, calendar heatmap) are built from the same tokens and variants, in `src/components/common/` or their feature folder.
- No hard-coded colours in components. Every screen is checked in light and dark.

Copy these tokens exactly into `src/global.css` and mirror them in `src/lib/theme.ts`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 3.9%;
    --primary: 0 0% 9%;
    --primary-foreground: 0 0% 98%;
    --secondary: 0 0% 96.1%;
    --secondary-foreground: 0 0% 9%;
    --muted: 0 0% 96.1%;
    --muted-foreground: 0 0% 45.1%;
    --accent: 0 0% 96.1%;
    --accent-foreground: 0 0% 9%;
    --destructive: 0 84.2% 60.2%;
    --border: 0 0% 89.8%;
    --input: 0 0% 89.8%;
    --ring: 0 0% 63%;
    --radius: 0.625rem;
    --chart-1: 12 76% 61%;
    --chart-2: 173 58% 39%;
    --chart-3: 197 37% 24%;
    --chart-4: 43 74% 66%;
    --chart-5: 27 87% 67%;
  }

  .dark:root {
    --background: 0 0% 3.9%;
    --foreground: 0 0% 98%;
    --card: 0 0% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 0 0% 9%;
    --secondary: 0 0% 14.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 0 0% 14.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 70.9% 59.4%;
    --border: 0 0% 14.9%;
    --input: 0 0% 14.9%;
    --ring: 300 0% 45%;
    --chart-1: 220 70% 50%;
    --chart-2: 160 60% 45%;
    --chart-3: 30 80% 55%;
    --chart-4: 280 65% 60%;
    --chart-5: 340 75% 55%;
  }
}
```

### Motion and scrolling
The target is the **feel** of Lenis smooth scrolling. Lenis is a web library: do not install it. Use native momentum scrolling, keep the JS thread free, run animations with Reanimated on the UI thread, and never drive scroll position from JavaScript to imitate easing. Vibration feedback is light, goes through one service, and respects the toggle.

## 5. Stack

Create the project with `npx create-expo-app@latest`. Checked on 30 Nov 2026: Expo SDK 58.1.0, React Native 0.88.1, React 19.3.0, TypeScript 6.0.

| Purpose | Choice |
| --- | --- |
| Routing | Expo Router (template default, `src/app`) |
| Styling | NativeWind 4.2.x with **Tailwind CSS 3.4.x** (not Tailwind 4, not NativeWind 5 pre-release) |
| UI | React Native Reusables, `@rn-primitives/*`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate` |
| Icons, SVG | `lucide-react-native`, `react-native-svg` |
| Database | `expo-sqlite` + Drizzle ORM 0.45.x, `drizzle-kit`, `babel-plugin-inline-import` |

A test on that date produced a successful Android **JavaScript bundle** with this setup (including generated Drizzle migrations). It did not run on a device, so FND-01 to FND-03 must verify on a real phone. Working configuration from that test:

- `babel.config.js`: presets `[['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel']`; plugin `['inline-import', { extensions: ['.sql'] }]`.
- `metro.config.js`: push `'sql'` to `resolver.sourceExts`; wrap with `withNativeWind(config, { input: './src/global.css', inlineRem: 16 })`.
- Type declarations: `nativewind/types` reference, and a declaration for `*.css` imports if `tsc` reports one missing.
- Swipeable main screens: Expo Router's `TopTabs` from `expo-router/js-top-tabs` with `tabBarPosition="bottom"` and a custom bar built from the design tokens. It produced an Android bundle with both pager packages; check versions with `npx expo-doctor` and test the gestures on a phone.
- Drizzle: `dialect: 'sqlite'`, `driver: 'expo'`; apply migrations with `useMigrations` from `drizzle-orm/expo-sqlite/migrator`; open the database with `enableChangeListener: true` for live queries.

**Dependency permission rule.** The table above, plus `expo-sharing` and `expo-document-picker` for backup, is approved. Every other package needs human approval first: state name, purpose, size impact, whether it needs a development build, and the alternative without it. FND-01 presents one batch request, likely including: notifications, haptics, file system, build properties, list virtualisation (FlashList), date/time picker, swipeable pages (`react-native-pager-view`, `react-native-tab-view`), fonts and testing tools. Install with `npx expo install`. Read the versioned docs at `https://docs.expo.dev/versions/v58.0.0/` before using any Expo API.

## 6. Architecture

```
src/
  app/                 routes only
  components/
    ui/                React Native Reusables (library files)
    common/            custom shared pieces
    layout/            top bar, bottom nav, screen shell
    dashboard/ routine/ tasks/ pomodoro/ habits/ courses/
    notifications/ settings/ backup/ quick-add/
  hooks/<group>/       data and behaviour hooks
  db/                  client, schema/<group>.ts, migrations/, repositories/<group>.ts
  services/            notifications, haptics, backup (side effects)
  lib/                 pure logic: dates, sorting, streaks, ring math, routine layout
```

- A route file imports **one top-level screen component** from `src/components/<group>/` and renders it. No logic, no styling, no database access in `src/app`. Layout files hold navigators and providers only.
- Flow: component -> hook -> repository -> database. Components never import the database client.
- Feature folders do not import from each other. Shared things move to `common/`, `hooks/` or `lib/`.
- One responsibility per file; aim under 200 lines, hard limit 300 (library, generated and migration files exempt).
- TypeScript strict, no `any`, no unexplained `@ts-ignore`.
- Pure logic in `lib/` has unit tests (dates, week boundaries, task order, 24 hour cleanup, ring math, habit schedules and streaks, routine spans and overlap, timer restore).
- State: SQLite plus Drizzle live queries for data; local React state for UI. A state library needs approval.

### Data model (starting point for `docs/DB_SCHEMA.md`)
`semesters`, `courses`, `routine_settings`, `routine_entries`, `topics`, `assignments`, `exams`, `tasks`, `habits`, `habit_schedules`, `habit_logs` (unique habit + date), `pomodoro_state`, `notifications`, `settings`.

Calendar dates are `YYYY-MM-DD` text in local time; instants are integer epoch milliseconds. Document every column, type, default, foreign key, cascade rule and index. Deleting a course warns, then removes its topics, assignments, exams and routine entries. Migrations must never destroy user data.

### Notification rules (`docs/NOTIFICATIONS.md`)
- One service owns all scheduling. Features only call `requestReconcile()` after a change.
- Reconcile on app start, on return to foreground and after relevant writes: compare database with pending notifications, then schedule or cancel. Schedule a rolling 14-day window, at most 60 pending (keeps iOS possible). Document that reminders lapse if the app stays unopened beyond the window.
- History comes from the `notifications` table (fire time passed and not cancelled), because delivery while the app is closed cannot be relied on to call app code.
- Skip alerts whose time is already past.
- Ask for permission in context. On Android 12+ exact timing needs `SCHEDULE_EXACT_ALARM`, denied by default on Android 14+ for new installs. Check it, explain it, and keep working with approximate timing if refused. Check on a physical phone.

## 7. Performance budgets (`docs/PERFORMANCE.md`)

Device floor, called the **test phone** in this prompt: **4 GB RAM, Android 8.0 (API 26) or newer**. All budgets must hold on it.

- Expo SDK 58 supports Android 7 and newer, so Android 8 is covered. Check that each approved package also supports API 26.
- Log the model, RAM and Android version with every measurement. A result from a stronger phone does not prove the budget; say so.
- Test behaviour on Android 8 (an API 26 emulator is acceptable for function, not for performance): notification channels, haptics, theme choice (older Android may not report a system dark mode), splash screen and Auto Backup.
- Newer-only behaviour must degrade cleanly: the notification permission prompt (Android 13+) and exact alarm permission (Android 12+).
- Installed size on a fresh install of a **release** build: target about 50 MB, hard limit **70 MB** (Android Settings > Apps).
- Build per ABI (`arm64-v8a`, `armeabi-v7a`), enable R8 minify and resource shrinking, remove unused template packages and assets.
- Splash screen matching the theme stays until fonts, theme and migrations are ready, then the first screen appears with no blank flash.
- Lists scroll smoothly on the test phone: virtualise long lists, stable keys, memoised rows, indexed queries.
- Measure and log size, cold start and scroll checks at FND-01 (baseline), after each wave and at REL-01. A budget breach blocks the chunk.
- Measurements come from a release build on a real device. Never report a number you did not measure.

## 8. Work plan

| ID | Chunk | Depends | Lane | Wave |
| --- | --- | --- | --- | --- |
| DOC-00 | Documentation and agent rules (this session) | none | Both | 0 |
| FND-01 | Scaffold, tooling, guard scripts, dependency approval, release-build baseline | DOC-00 | 1 | 1 |
| FND-02 | Theme, library components, top bar with back button, bottom nav, swipeable main screens, route stubs, splash | FND-01 | 2 | 2 |
| FND-03 | Full schema, first migration, repositories base, date helpers, service stubs (`requestReconcile`, haptics) | FND-01 | 1 | 2 |
| FND-04 | Custom shared components: ring, sheet, pickers, floating button, empty states, confirm modal, toast | FND-02 | 2 | 3 |
| CRS-01 | Semesters, course list and form, archive flow | FND-03, FND-04 | 2 | 4 |
| TSK-01 | Tasks | FND-03, FND-04 | 1 | 4 |
| HAB-01 | Habits, heatmap, streaks | FND-03, FND-04 | 1 | 4 |
| NTF-01 | Notification base: permissions, channels, scheduling wrapper | FND-03, FND-04 | 1 | 4 |
| CRS-02 | Course detail: topics, assignments, exams | CRS-01 | 2 | 5 |
| RTN-01 | Routine setup and grid (grid in `components/common/`, with a read-only mode) | CRS-01 | 2 | 5 |
| POM-01 | Pomodoro | NTF-01 | 2 | 5 |
| NTF-02 | All reminders, reconcile, history screen | NTF-01, TSK-01, HAB-01, CRS-02, RTN-01 | 1 | 6 |
| CRS-03 | Archived semesters screen (read-only) | CRS-02, RTN-01 | 2 | 6 |
| QAD-01 | Quick add | TSK-01, CRS-02 | 2 | 6 |
| DSH-01 | Home dashboard | TSK-01, HAB-01, CRS-02, RTN-01 | 2 | 6 |
| SET-01 | Settings: theme, vibration, notification preferences | NTF-02 | 1 | 7 |
| REL-01 | Polish, performance and size pass, release APK | all above | Both | 8 |
| BKP-01 | Manual export and import: versioned snapshot, atomic restore, Backup screen, loading screen | REL-01 | 1 | 9 |
| BKP-02 | Android Auto Backup setup, restore tests on a phone, final release build and size check | BKP-01 | Both | 10 |

Lane 1 is Builder 1 and lane 2 is Builder 2 (suggested; humans may swap). Break each chunk into ordered, checkable subtasks small enough to review. Name the files each subtask owns, so parallel chunks never edit the same file. If you find a dependency mistake or file conflict in this table, report it and propose the fix.

## 9. Files to create now

```
AGENTS.md
docs/
  README.md              index and read order
  PRODUCT_SPEC.md        section 2, with acceptance criteria and edge cases per feature
  ARCHITECTURE.md        sections 5 and 6, approved dependency table, conventions
  DB_SCHEMA.md           every table, column, relation, index, with a Mermaid ER diagram
  DESIGN_SYSTEM.md       section 4, component inventory (library vs custom)
  NOTIFICATIONS.md       every type: trigger, time, content, cancel rule
  PERFORMANCE.md         section 7 plus an empty measurement log
  BACKUP.md              sections 2.10 and 12
  DECISIONS.md           accepted decisions, PD table, open questions
  IMPLEMENTATION_PLAN.md the live tracker (section 10)
  CONTRIBUTOR_PROMPT.md  section 13
  screens/<screen>.md    one per screen: layout sketch, components, states (empty, loading, error), actions
  plan/<group>/<ID>-<slug>.md   one per chunk
  learn/README.md        template for learning notes
  reference/README.md    asks the humans to add the routine PDF, theme screenshots and back-button.png
```

Groups under `plan/`: `foundation`, `courses`, `routine`, `tasks`, `habits`, `pomodoro`, `notifications`, `dashboard`, `quick-add`, `settings`, `release`, `backup`.

Each chunk file contains: ID and title; Depends; PD items that must be settled; Read first; Goal; Overview for learners (what and why, in plain words); Files owned; Specification; Tasks as `- [ ]` checkboxes; Acceptance checks including manual device steps; Out of scope.

Each fact lives in one file; others link to it. No placeholder or "TBD" sections except real open questions listed in `DECISIONS.md`.

FND-01's chunk file must say: `create-expo-app` is run in a temporary folder and then moved into the repository, so existing docs are not overwritten. The template ships its own `AGENTS.md`: merge its Expo rules into ours.

## 10. Tracker format (`docs/IMPLEMENTATION_PLAN.md`)

1. **How to use**: `[ ]` not started, `[~]` claimed or in progress, `[x]` done and ready to merge, `[!]` blocked.
2. **Chunk tables**, one per group: `Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished`. Owner format: `builder / agent`.
3. **Activity log** (append only): `Date | ID | Builder | Agent | What was done | Verified how | Branch or PR`. This answers who did what.
4. **Deviation log** (append only): `Date | ID | What | Why | Impact | Approved by`.
5. **Schema lock**: `Held by | Chunk | Since`. Only the holder may edit `src/db/schema` or generate migrations.

Mark DOC-00 with its real owner when you finish. All other rows start `[ ]`.

## 11. `AGENTS.md` guardrails

Keep it **under 12,000 characters** (rule files are size-capped) and link to docs instead of copying them. It must state:

1. **Docs are the source of truth.** If code and docs disagree, stop and report. A new instruction that changes behaviour is first written into the docs, shown to the human, approved, and only then coded.
2. **Read order before any code**: `AGENTS.md`, `IMPLEMENTATION_PLAN.md`, `ARCHITECTURE.md`, `DECISIONS.md`, the relevant spec and screen docs, your chunk file.
3. **Loop**: pull; confirm dependencies are `[x]` and PD items settled; claim your row and commit `chore(plan): claim <ID>` to the main branch and push; branch `feat/<ID>-<slug>` (one git worktree per agent when sharing a machine); explain your plan in a short overview and wait for approval; for each subtask, update affected docs first, then code, then verify, tick the box and commit; finish with the learning note, activity log row and report.
4. **Scope**: one agent, one chunk. Touch only the files the chunk owns, your own tracker row and appended log lines. Shared files (`package.json`, lockfile, root layout, navigation, `global.css`, schema) change only when the chunk lists them or a human approves. Never run two schema changes at once.
5. **Ask first** before: adding or upgrading a package, changing schema after FND-03, deleting files or user data, changing architecture or design tokens, anything not in the spec.
6. **Honesty**: never mark done without running it. Report exact commands and results. State what was not tested, especially anything needing a real device. Never weaken a test, lint rule or budget to pass.
7. **Git**: agents may commit and push claims and their own branch. Humans merge. No force push, no history rewrite, no secrets, keys or keystores in the repository.
8. **Learning**: every finished chunk adds `docs/learn/<ID>-<slug>.md`, about one page: what was built, 3 to 5 concepts in plain words tied to React or Django knowledge, data flow, file tour, one small exercise.
9. **Stop** after one chunk. Report and wait.

### Machine-enforced checks (specified now, built in FND-01)
- `npm run check`: typecheck, lint, unit tests, `check:docs`. Run in a pre-push hook and CI.
- Lint: file length limit; `src/app` may import only from components, expo-router and layout providers; components may not import the database client; no cross-feature imports.
- `check:docs` fails when: a tracker row and its chunk file disagree; a `[x]` chunk has unticked boxes, no learning note or no activity row; schema or migrations changed without `DB_SCHEMA.md`; dependencies changed without the `ARCHITECTURE.md` table.

## 12. Backup design (`BACKUP.md`)

No Google Drive API, sign-in, OAuth, server or in-app backup schedule.

### Android Auto Backup
Reference: https://developer.android.com/identity/data/autobackup
- Set `android.allowBackup: true`. The `expo-sqlite` default directory is inside the app's files directory, which Auto Backup includes by default. Verify the database is actually restored.
- Android decides when it runs: backup enabled on the phone, at least 24 hours since the last one, device idle, and normally on Wi-Fi. It is not guaranteed, keeps only the latest copy, and stops uploading above 25 MB.
- The app cannot control or trigger it for the user, so there is no in-app toggle. The Backup screen explains this and where the phone setting lives. Never show an invented "last backup" time.
- Restore happens at install time (device setup, Play Store or `adb install`), before first launch. A new phone that skipped restore during setup can only restore its own backups. Behaviour for an APK installed by hand is **unverified**: test it and record the result. Manual export and import is the dependable way to move phones, and the UI says so.
- Test on a real phone with `adb shell bmgr`, following https://developer.android.com/guide/topics/data/testingbackup.html . Record the commands and results.
- Make sure a backup taken while the database uses write-ahead logging restores completely (checkpoint when the app goes to the background if needed).

### Manual export and import
- The Backup screen has **Export** and **Import** buttons and shows the date of the last manual export.
- The file carries schema version and app version. Import validates it, is all-or-nothing, migrates older versions and refuses newer ones with a clear message. A cancelled or failed import leaves existing data untouched.
- The loading screen reflects real progress and blocks other input during import.

### After any restore (both paths)
- Run database migrations before showing data.
- Stored operating system notification IDs are stale: compare with the actually scheduled list and reconcile.
- A running Pomodoro state whose end time has passed is closed cleanly.

## 13. `CONTRIBUTOR_PROMPT.md`

A paste-ready prompt for every later session with placeholders `{{BUILDER}}`, `{{AGENT_NAME}}`, `{{CHUNK_ID or auto}}`, `{{NOTES}}`. It makes the agent follow `AGENTS.md` step by step, summarise the chunk and list files before coding, wait for approval, and end with: what was built, how it works (learner overview), files touched, checks run with results, manual test steps for the phone, deviations, open questions, next unblocked chunks. With `auto`, it proposes the first unblocked unclaimed chunk and waits.

## 14. Explicitly out of scope for v1

Attendance, class cancellation, marks or CGPA, Pomodoro linked to courses or tasks, extra languages, user accounts or sign-in, Google Drive API or other in-app cloud backup, servers, analytics, ads, editing archived semesters, features not written above.

## 15. Finish this session

1. Verify: every item in sections 2, 4, 7 and 8 appears in the docs; every chunk has a file and a tracker row; dependencies have no cycles; links resolve; `AGENTS.md` is under 12,000 characters.
2. Report: files created, a plain-language overview of the architecture and build order, every PD item and open question for the humans to answer, and any problem found in this prompt.
3. STOP. Do not start FND-01.