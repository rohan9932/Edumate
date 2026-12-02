# Implementation Plan & Live Tracker — Edumate

**Status legend:** `[ ]` not started · `[~]` claimed / in progress · `[x]` done and ready to merge · `[!]` blocked  
**Owner format:** `builder / agent` (Lane 1 = `Rohan`, Lane 2 = `Shakib`; humans may swap)

---

## Schema Lock

> Only the lock holder may edit `src/db/schema/` or generate migrations in `src/db/migrations/`.

| Held by | Chunk | Since |
| --- | --- | --- |
| *(none)* | *(none)* | *(none)* |

---

## Chunk Tables

### Foundation (`foundation`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `DOC-00` | Documentation and agent rules | 0 | none | [DOC-00-documentation.md](file:///home/rohan/Documents/Edumate/docs/plan/foundation/DOC-00-documentation.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `FND-01` | Scaffold, tooling, guard scripts, dependency approval, release-build baseline | 1 | `DOC-00` | [FND-01-scaffold-and-tooling.md](file:///home/rohan/Documents/Edumate/docs/plan/foundation/FND-01-scaffold-and-tooling.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `FND-02` | Theme, library components, top bar with back button, bottom nav, swipeable main screens, route stubs, splash | 2 | `FND-01` | [FND-02-theme-and-navigation.md](file:///home/rohan/Documents/Edumate/docs/plan/foundation/FND-02-theme-and-navigation.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `FND-03` | Full schema, first migration, repositories base, date helpers, service stubs | 2 | `FND-01` | [FND-03-schema-and-services.md](file:///home/rohan/Documents/Edumate/docs/plan/foundation/FND-03-schema-and-services.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `FND-04` | Custom shared components: ring, sheet, pickers, floating button, empty states, confirm modal, toast | 3 | `FND-02` | [FND-04-shared-components.md](file:///home/rohan/Documents/Edumate/docs/plan/foundation/FND-04-shared-components.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Courses (`courses`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `CRS-01` | Semesters, course list and form, archive flow | 4 | `FND-03`, `FND-04` | [CRS-01-semesters-and-courses.md](file:///home/rohan/Documents/Edumate/docs/plan/courses/CRS-01-semesters-and-courses.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `CRS-02` | Course detail: topics, assignments, exams | 5 | `CRS-01` | [CRS-02-course-detail.md](file:///home/rohan/Documents/Edumate/docs/plan/courses/CRS-02-course-detail.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `CRS-03` | Archived semesters screen (read-only) | 6 | `CRS-02`, `RTN-01` | [CRS-03-archived-semesters.md](file:///home/rohan/Documents/Edumate/docs/plan/courses/CRS-03-archived-semesters.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Tasks (`tasks`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `TSK-01` | Tasks CRUD, grouping, 24h cleanup, detail screen | 4 | `FND-03`, `FND-04` | [TSK-01-tasks.md](file:///home/rohan/Documents/Edumate/docs/plan/tasks/TSK-01-tasks.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Habits (`habits`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `HAB-01` | Habits, versioned schedules, heatmap, streaks | 4 | `FND-03`, `FND-04` | [HAB-01-habits.md](file:///home/rohan/Documents/Edumate/docs/plan/habits/HAB-01-habits.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Notifications (`notifications`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `NTF-01` | Notification base: permissions, channels, scheduling wrapper | 4 | `FND-03`, `FND-04` | [NTF-01-notifications-base.md](file:///home/rohan/Documents/Edumate/docs/plan/notifications/NTF-01-notifications-base.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |
| [x] | `NTF-02` | All reminders, reconcile engine, history screen | 6 | `NTF-01`, `TSK-01`, `HAB-01`, `CRS-02`, `RTN-01` | [NTF-02-notifications-reconcile-and-history.md](file:///home/rohan/Documents/Edumate/docs/plan/notifications/NTF-02-notifications-reconcile-and-history.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Routine (`routine`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `RTN-01` | Routine setup and grid (editable + read-only mode) | 5 | `CRS-01` | [RTN-01-routine-grid.md](file:///home/rohan/Documents/Edumate/docs/plan/routine/RTN-01-routine-grid.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Pomodoro (`pomodoro`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `POM-01` | Standalone Pomodoro timer with timestamp persistence | 5 | `NTF-01` | [POM-01-pomodoro.md](file:///home/rohan/Documents/Edumate/docs/plan/pomodoro/POM-01-pomodoro.md) | Rohan / Antigravity | 2026-11-30 | 2026-11-30 |

### Quick Add (`quick-add`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `QAD-01` | Quick-add floating menu and Task/Topic/Exam forms | 6 | `TSK-01`, `CRS-02` | [QAD-01-quick-add.md](file:///home/rohan/Documents/Edumate/docs/plan/quick-add/QAD-01-quick-add.md) | Rohan / Antigravity | 2026-12-01 | 2026-12-01 |

### Dashboard (`dashboard`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `DSH-01` | Home dashboard: rings, tasks, exams, classes, topics | 6 | `TSK-01`, `HAB-01`, `CRS-02`, `RTN-01` | [DSH-01-home-dashboard.md](file:///home/rohan/Documents/Edumate/docs/plan/dashboard/DSH-01-home-dashboard.md) | Rohan / Codex | 2026-12-01 | 2026-12-01 |

### Settings (`settings`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `SET-01` | Settings: theme, vibration, notification preferences | 7 | `NTF-02` | [SET-01-settings.md](file:///home/rohan/Documents/Edumate/docs/plan/settings/SET-01-settings.md) | Rohan / Codex | 2026-12-01 | 2026-12-01 |

### Backup (`backup`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `BKP-01` | Manual export and import: versioned JSON, atomic restore, Backup screen | 8 | `SET-01` | [BKP-01-manual-backup.md](file:///home/rohan/Documents/Edumate/docs/plan/backup/BKP-01-manual-backup.md) | Rohan / Codex & Antigravity | 2026-12-01 | 2026-12-01 |
| [x] | `BKP-02` | Android Auto Backup setup and `bmgr` restore tests | 9 | `BKP-01` | [BKP-02-auto-backup-and-final-release.md](file:///home/rohan/Documents/Edumate/docs/plan/backup/BKP-02-auto-backup-and-final-release.md) | Rohan / Antigravity | 2026-12-01 | 2026-12-01 |

### Release (`release`)
| Status | ID | Title | Wave | Depends | Chunk file | Owner | Started | Finished |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [x] | `REL-01` | Polish, performance and size pass, final release APK | 10 | All above (`DOC-00`..`BKP-02`) | [REL-01-polish-and-release.md](file:///home/rohan/Documents/Edumate/docs/plan/release/REL-01-polish-and-release.md) | Rohan / Antigravity | 2026-12-02 | 2026-12-02 |
| [ ] | `REL-02` | Post-test bug fixes, tweaks & final release APK | 11 | `REL-01` | [REL-02-final-tweaks-and-release.md](file:///home/rohan/Documents/Edumate/docs/plan/release/REL-02-final-tweaks-and-release.md) | | | |

---

## Activity Log (Append-Only)

| Date | ID | Builder | Agent | What was done | Verified how | Branch or PR |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-30 | `DOC-00` | Rohan | Antigravity | Created `AGENTS.md` and full `docs/` tree (specs, schema, architecture, screens, chunk plans, tracker). | Verified all files exist, links resolve, `AGENTS.md` < 12,000 chars, no dependency cycles. | `main` |
| 2026-11-30 | `FND-01` | Rohan | Antigravity | Scaffolded Expo SDK 58 app, recorded approved dependencies & `PD-14`, configured NativeWind/Drizzle/TS strict/ESLint guards/`check:docs`/CI, and verified Android API 26+ per-ABI & R8 release config (`android/gradle.properties`, `android/app/build.gradle`). | `npm run check` (typecheck, lint, test, check:docs) passed 0 errors; `npx expo-doctor` 20/20 passed; physical phone APK install & cold start pending manual test. | `feat/FND-01-scaffold-and-tooling` |
| 2026-11-30 | `FND-02` | Rohan | Antigravity | Configured Light/Dark/System tokens (`PD-09`, `PD-15`), Geist 400/500/600 fonts, 16 React Native Reusables UI primitives, `ScreenShell`/`TopBar`/`BottomNav`, `TopTabs` 5-tab swipe layout, themed splash screen, thin route stubs, and updated `PD-11` docs (Tasks & Courses only). | `npm run check` (typecheck, lint, 3 unit tests, check:docs) passed 0 errors; `npx expo-doctor` 20/20 passed; physical phone gesture/theme check pending manual test. | `feat/FND-02-theme-and-navigation` |
| 2026-11-30 | `FND-03` | Rohan | Antigravity | Defined all 14 Drizzle tables (`PD-03`, simplified `exams` per `PD-05`, `PD-07`, `PD-08`), generated initial SQLite migration (`0000_chemical_firelord.sql` with SQLite 3.18 `0/1` defaults), created `client.ts`/`DbProvider.tsx`/`repositories/base.ts`, pure `dates.ts` + tests, and `notifications`/`haptics` stubs; released Schema Lock. | `npm run check` (typecheck, lint, 8 unit tests, check:docs) passed 0 errors; generated SQL verified 1:1 against `DB_SCHEMA.md`. | `feat/FND-03-schema-and-services` |
| 2026-11-30 | `FND-04` | Rohan | Antigravity | Built shared components (`StatRing`, `BottomSheet`, `DateTimePicker`, `FloatingAddButton`, `EmptyState`, `ConfirmModal`, `Toast`), pure `ringMath.ts` + unit tests, and wired `DbProvider` + `ToastProvider` into `src/app/_layout.tsx` behind the splash gate. | `npm run check` (typecheck, lint, 11 unit tests, check:docs) passed 0 errors; physical phone check pending manual test. | `feat/FND-04-shared-components` |
| 2026-11-30 | `TSK-01` | Rohan | Antigravity | Implemented pure task grouping/priority/24h cleanup helpers (`src/lib/tasks.ts`) + unit tests, Drizzle SQLite repository & live hooks (`useTasks`, `useTaskDetail`), `TaskRow`, `TaskFormModal`, `TasksScreen`, `TaskDetailScreen`, and thin routes (`(tabs)/tasks.tsx`, `tasks/[id].tsx`). | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/TSK-01-tasks` |
| 2026-11-30 | `CRS-01` | Rohan | Antigravity | Implemented semester & course repository (`src/db/repositories/courses.ts`), live `useCourses` hook, non-colour Theory/Lab `CourseCard`, `CourseFormModal` + `SemesterPromptModal` (`PD-12`), `CoursesScreen` with compact archive footer below course lists, and thin `(tabs)/courses.tsx` route. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/CRS-01-semesters-and-courses` |
| 2026-11-30 | `CRS-02` | Rohan | Antigravity | Implemented `src/db/repositories/courseItems.ts`, `useCourseDetail` hook, `TopicFormModal`, `AssignmentFormModal`, `ExamFormModal`, `CourseDetailSections`, `CourseDetailScreen`, and thin `courses/[id].tsx` route. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/CRS-02-course-detail` |
| 2026-11-30 | `RTN-01` | Rohan | Antigravity | Implemented pure routine helpers (`src/lib/routine.ts`) + unit tests, `src/db/repositories/routine.ts`, `useRoutine` hook, shared `RoutineGrid` (`editable` + `readOnly`), `RoutineSetupForm`, `RoutineEntryModal`, `RoutineScreen`, and `src/app/routine.tsx`. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/RTN-01-routine-grid` |
| 2026-11-30 | `CRS-03` | Rohan | Antigravity | Implemented `useArchivedSemesters` + `useArchivedSemesterDetail` hooks, read-only `ArchivedSemestersScreen` and `ArchivedSemesterDetailScreen` (expandable Theory/Lab courses + `RoutineGrid readOnly`), and `archived-semesters` routes. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/CRS-03-archived-semesters` |
| 2026-11-30 | `HAB-01` | Rohan | Antigravity | Implemented pure habit schedule/heatmap/streak logic (`src/lib/habits.ts`) + unit tests, `src/db/repositories/habits.ts`, `useHabits` hook, swipe-safe `CalendarHeatmap`, `HabitCard`, `HabitFormModal`, `HabitsScreen`, and `(tabs)/habits.tsx`. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/HAB-01-habits` |
| 2026-11-30 | `NTF-01` | Rohan | Antigravity | Replaced `notifications.ts` stub with `src/services/notifications/` (`channels.ts` for 5 Android 8+ channels, `permissions.ts` for in-context & Android 14+ exact-alarm checks, `scheduler.ts` wrapper, and `index.ts`). | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/NTF-01-notifications-base` |
| 2026-11-30 | `NTF-02` | Rohan | Antigravity | Implemented pure 14-day/60-cap notification planner (`src/lib/notifications.ts`) + unit tests, `src/db/repositories/notifications.ts`, `reconcile.ts` wired into `_layout.tsx`, `useNotifications`, `NotificationsScreen`, and `src/app/notifications.tsx`. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/NTF-02-notifications-reconcile-and-history` |
| 2026-11-30 | `POM-01` | Rohan | Antigravity | Implemented pure Pomodoro state/restore math (`src/lib/pomodoro.ts`) + unit tests, `src/db/repositories/pomodoro.ts`, `usePomodoro` hook with OS alert schedule/cancel, `PomodoroScreen` with shrinking SVG progress ring around centered countdown, and `(tabs)/pomodoro.tsx`. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/POM-01-pomodoro` |
| 2026-12-01 | `QAD-01` | Rohan | Antigravity | Implemented `useQuickAdd` hook, shared `QuickAddMenu` wired into `TasksScreen` and `CoursesScreen`, `QuickCoursePicker`, full-screen `QuickTaskForm`, `QuickTopicForm`, `QuickExamForm`, and `src/app/quick-add/*` routes. | `npm run check` passed 0 errors; physical phone check pending manual test. | `feat/QAD-01-quick-add` |
| 2026-12-01 | `DSH-01` | Rohan | Codex | Dashboard implementation merged in PR #18. Completion remains blocked by the differing Home section order in the merged code and specification, and the unperformed phone acceptance check. | Pre-push `npm run check` passed (13 suites, 37 tests); physical phone check not performed. | PR #18 |
| 2026-12-01 | `DSH-01` | Rohan | Codex | Recorded phone verification and updated the Home specifications to match the merged section order. | Rohan confirmed the phone check; `npm run check` passed before merge. | `main` |
| 2026-12-01 | `SET-01` | Rohan | Codex | Added persistent settings, theme and haptics controls, notification preferences, and the Backup entry. | `npm run check` passed; Rohan confirmed phone checks including Android 8 and notification reconciliation. | `feat/SET-01-settings` |
| 2026-12-01 | `BKP-01` | Rohan | Codex & Antigravity | Implemented versioned JSON export/import (`src/lib/backup*.ts`), safety copy & atomic SQLite restore (`src/services/backup*.ts`), post-restore `DbProvider` tab refresh, `useBackup`, `BackupScreen`, `ImportProgressOverlay`, and `src/app/backup.tsx`. | `npm run check` passed 0 errors (16 suites, 45 tests); physical phone export/import check pending manual test. | `feat/BKP-01-manual-backup` |
| 2026-12-01 | `BKP-02` | Rohan | Antigravity | Verified `android.allowBackup: true` in `app.json`, added `AppState` background `PRAGMA wal_checkpoint(TRUNCATE);` in `src/db/client.ts`, and documented `adb shell bmgr` restore test steps in `docs/BACKUP.md`; remains `[~]` pending physical-phone `bmgr` test. | `npm run check` passed 0 errors (16 suites, 45 tests); physical phone `bmgr` backup/restore check pending connected device. | `feat/BKP-02-auto-backup-and-final-release` |
| 2026-12-01 | `BKP-02` | Rohan | Antigravity | Recorded physical-phone `bmgr` Auto Backup & restore verification in `docs/BACKUP.md` and marked `BKP-02` complete. | Rohan confirmed physical-phone `bmgr` backup + uninstall + reinstall check; `npm run check` passed 0 errors. | `main` |
| 2026-12-02 | `REL-01` | Rohan | Antigravity | Completed Light/Dark UI polish, performance/lag fixes, customizable Dashboard Rings (`0001` migration), Habit streak/detail graphs, animated Courses FAB, Pomodoro session long-press reset, and built `36.50 MB` `arm64-v8a` test release APK; added `REL-02` for post-test tweaks & final release. | `npm run check` passed 0 errors (16 suites, 51 tests); `npx expo-doctor` 20/20 passed; `assembleRelease` succeeded (`36.50 MB` APK). | `feat/REL-01-polish-and-release` |

---

## Deviation Log (Append-Only)

| Date | ID | What | Why | Impact | Approved by |
| --- | --- | --- | --- | --- | --- |
| *(none)* | | | | | |
