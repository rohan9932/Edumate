<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="edumate-icon/icon-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="edumate-icon/icon.svg" />
    <img src="edumate-icon/icon.png" alt="Edumate Logo" width="96" height="96" />
  </picture>

  <h1>Edumate</h1>
  <p><strong>A minimal, offline-first study and productivity app for students.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Expo-58-09090B?style=flat-square" alt="Expo 58" />
    <img src="https://img.shields.io/badge/React_Native-0.88-09090B?style=flat-square" alt="React Native 0.88" />
    <img src="https://img.shields.io/badge/TypeScript-Strict-09090B?style=flat-square" alt="TypeScript Strict" />
    <img src="https://img.shields.io/badge/SQLite-Offline--First-09090B?style=flat-square" alt="SQLite Offline-First" />
    <img src="https://img.shields.io/badge/License-MIT-09090B?style=flat-square" alt="MIT License" />
  </p>
</div>

---

Edumate is built around calm, distraction-free monochrome design. All data lives **100% locally in SQLite**—no accounts, no cloud sync, no network permissions, and no clutter.

## Features

* **Home Dashboard** — Customizable circular stat rings (Tasks, Habits, Classes, Exams, Pomodoro, Topics, Assignments), today's classes, daily tasks, weekly topics, and upcoming exams.
* **Tasks** — Priority-based (`P1`–`P4`) task management grouped into Overdue, Today, Future, Undated, and Completed (with automatic 24-hour cleanup).
* **Pomodoro Timer** — Standalone Focus / Short Break / Long Break timer with custom durations, SQLite-persisted timestamps (kill-resilient), local notifications, and a bundled alert chime.
* **Habits** — Flexible interval scheduling (`every N days`), streak tracking, 14-day & 30-day rolling consistency charts, and an interactive monthly calendar heatmap.
* **Courses & Semesters** — Separate Theory and Lab courses with Due Topics, Assignments (`Not started` / `Working` / `Finished`), Exams, and read-only Semester Archiving.
* **Weekly Routine Grid** — Horizontal-scrolling timetable supporting multi-slot labs and stacked overlapping classes (up to 2 per slot).
* **Local Notifications & Backup** — Configurable reminders for daily task summaries, habits, classes, exams, and assignments, plus full local backup/restore.
* **Light & Dark Themes** — Monochrome UI supporting System, Light, and Dark modes.

---

## Screenshots

<table>
  <tr>
    <td align="center"><strong>Home</strong></td>
    <td align="center"><strong>Tasks</strong></td>
    <td align="center"><strong>Pomodoro</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-13-296_com.edumate.app.jpg" width="240" alt="Home Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-16-785_com.edumate.app.jpg" width="240" alt="Tasks Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-24-633_com.edumate.app.jpg" width="240" alt="Pomodoro Screen" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Habits</strong></td>
    <td align="center"><strong>Habit Detail</strong></td>
    <td align="center"><strong>Courses</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-27-756_com.edumate.app.jpg" width="240" alt="Habits Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-35-287_com.edumate.app.jpg" width="240" alt="Habit Detail Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-03-40-157_com.edumate.app.jpg" width="240" alt="Courses Screen" /></td>
  </tr>
  <tr>
    <td align="center"><strong>Course Detail</strong></td>
    <td align="center"><strong>Routine Grid</strong></td>
    <td align="center"><strong>Settings</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/Screenshot_2026-12-07-03-04-13-576_com.edumate.app.jpg" width="240" alt="Course Detail Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-04-37-055_com.edumate.app.jpg" width="240" alt="Routine Screen" /></td>
    <td><img src="screenshots/Screenshot_2026-12-07-03-05-06-451_com.edumate.app.jpg" width="240" alt="Settings Screen" /></td>
  </tr>
</table>

---

## Tech Stack

* **Framework:** Expo SDK 58 (`~58.1.0`), React Native `0.88.1`, React `19.3.0`, TypeScript (strict)
* **Navigation:** Expo Router (`expo-router`) with native swipeable top tabs + custom bottom bar
* **Styling & UI:** NativeWind (`~4.2.0`), Tailwind CSS, React Native Reusables, Lucide Icons (`lucide-react-native`)
* **Database:** `expo-sqlite` + Drizzle ORM (`drizzle-orm`)
* **Animations & Lists:** `react-native-reanimated`, `react-native-svg`, `@shopify/flash-list`
* **Notifications & Media:** `expo-notifications`, `expo-audio`, `expo-haptics`, `expo-file-system`, `expo-sharing`, `expo-document-picker`

---

## Getting Started

### Prerequisites

* Node.js (LTS) & npm
* Android Studio / Android SDK (for local native builds)

### Install & Run (Development)

```bash
git clone https://github.com/rohan9932/Edumate.git
cd Edumate
npm install
npm run android
```

### Build Standalone Release APK (Android)

```bash
# Sync native Android config (needed after app.json or asset changes)
npm run android:prebuild

# Build release APK for 64-bit Android devices (arm64-v8a)
npm run android:release:arm64

# Or install directly onto a connected device
npx expo run:android --variant release
```

### Verification

```bash
npm run check   # Runs typecheck, eslint, jest unit tests, and docs check
```

---

## Project Structure

```text
├── assets/          # App icons, splash screens, and Pomodoro audio
├── docs/            # Product spec, design system, DB schema, and chunk plans
├── edumate-icon/    # Source SVG/PNG brand icons
├── screenshots/     # App screenshots
└── src/
    ├── app/         # Expo Router route entrypoints
    ├── components/  # UI primitives, layout shell, and feature components
    ├── db/          # Drizzle schema, migrations, and repositories
    ├── hooks/       # Screen & feature state hooks
    ├── lib/         # Pure domain logic, date helpers, theme tokens, and tests
    └── services/    # Notifications, haptics, audio, and backup/restore
```

---

## License

Licensed under the [MIT License](LICENSE).
