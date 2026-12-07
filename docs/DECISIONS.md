# Decisions & Open Questions

This file tracks all settled architectural/product decisions, Proposed Defaults (`PD-*`) that require human confirmation before coding, and open questions discovered during documentation or implementation.

> **Rule:** An agent must get a human **"yes"** for every `PD-*` item its chunk depends on **before writing code**, then mark it `Accepted` (or update it with the chosen alternative).

---

## Accepted Decisions

| Date | Decision | Rationale / Notes |
| --- | --- | --- |
| 2026-11-30 | **Routine entry point:** Routine opens from the "Today's classes" section on Home, with an "Add your routine" button when none exists. | Keeps the bottom navigation focused on 5 core tabs. |
| 2026-11-30 | **Archived semesters:** Archived semesters get their own read-only viewing screen (list + detail). | Preserves historical semester data without cluttering active views or notifications. |
| 2026-11-30 | **Backup strategy:** Android Auto Backup (`allowBackup: true`) plus manual JSON export/import. The earlier Google Drive API `appDataFolder` OAuth + 24h schedule plan is **dropped**. | Google's Workspace API policy does not allow backing up app content to Drive without express written consent. Do not reintroduce it. |
| 2026-11-30 | **Offline-first & local-only:** SQLite is the single source of truth. No network, no user accounts, English only, TypeScript only. | Core product constraint. |
| 2026-12-07 | **Optional Google Calendar sync:** Users may optionally connect a Google account via OAuth 2.0 (PKCE) for one-way sync (Edumate → Primary Google Calendar) of routine entries and dated tasks. | SQLite remains the single source of truth; sync failures never block local usage. |
| 2026-11-30 | **Week definition:** Week runs Sunday to Saturday. | Matches university routine and dashboard exam/topic week boundaries. |
| 2026-11-30 | **Habit heatmap range (`OQ-01`):** Default calendar heatmap range is the **current month**. | Keeps `HAB-01` compact and predictable. |
| 2026-11-30 | **Pomodoro round reset (`OQ-02`):** After `rounds_before_long` (default 4) focus rounds and 1 long break, the round counter resets to `1` automatically. | Completes the Pomodoro cycle cleanly. |
| 2026-11-30 | **Routine entries (`OQ-03`):** Section label (e.g., `C1`) is **not needed** and omitted from routine entries. Tapping a cell with 2 stacked entries opens a sheet listing both for edit/delete. | Simplifies entry creation while keeping 2-entry stacking support. |
| 2026-11-30 | **Wave 2 `_layout.tsx` ownership (`OQ-05`):** `FND-04` (Wave 3) wires `DbProvider` / `useMigrations` into `src/app/_layout.tsx` so `FND-02` and `FND-03` run in parallel without merge conflicts. | Prevents Wave 2 file conflicts. |
| 2026-11-30 | **Fixed `Edumate` main `TopBar`, Geist `700` bold emphasis, & `BottomNav` highlighting:** Main tabs share one fixed `TopBar` displaying `"Edumate"` above `TopTabs`; `TopBar` headers and active `BottomNav` labels use Geist `700`; swipes highlight optimistically via `position`, while taps highlight only the target tab directly. | Keeps main header steady during swipes, ensures crisp Android bold weight, and prevents flashing intermediate tabs on tap. |

---

## Proposed Defaults (`PD-*`)

| ID | Proposal | Status | Needed By |
| --- | --- | --- | --- |
| `PD-02` | Routine uses a fixed 8:00 AM–6:00 PM window, asks class slot duration, lab slot equivalent count (default 3), and active days (preselect Sunday to Thursday). Slots are back to back. | `Accepted` | `RTN-01` |
| `PD-03` | Courses get an optional short `code` (e.g., `CSE 2207`) for compact routine cells. | `Accepted` | `FND-03`, `CRS-01`, `RTN-01` |
| `PD-04` | Changing slot settings shows a warning; entries that no longer fit are removed after confirmation. Overlapping placement asks before stacking. | `Accepted` | `RTN-01` |
| `PD-05` | Assignment fields also include optional description and optional due date (no date means no reminder). Exams have only `title`, `course` (auto-selected when created inside a course), and exam `date` (no optional start time, notes, or per-exam alert lead override). | `Accepted` | `FND-03`, `CRS-02`, `NTF-02` |
| `PD-06` | "Topics this week" on Home includes open overdue topics. Undated topics are excluded. | `Accepted` | `DSH-01` |
| `PD-07` | Reminder defaults: daily task summary, exam, and assignment alerts at `08:00`; assignment 1 day before; class 10 minutes before. All editable. A habit reminder is an optional time of day. | `Accepted` | `FND-03`, `NTF-02`, `SET-01` |
| `PD-08` | Habit schedule counts from its creation date. | `Accepted` | `FND-03`, `HAB-01` |
| `PD-09` | Theme options are Light, Dark, System (default `System`). | `Accepted` | `FND-02`, `SET-01` |
| `PD-10` | Pomodoro durations are edited on the Pomodoro screen; the next phase waits for a tap. No session history. | `Accepted` | `POM-01` |
| `PD-11` | Quick-add floating button appears on Tasks and Courses (omitted from Home). | `Accepted` | `FND-02`, `QAD-01` |
| `PD-12` | The "Archive semester" button and the entry to the Archived semesters screen both live on the Courses screen (placed in a compact, low-emphasis row below all course lists of the semester). On first course creation or routine setup, whichever comes first, ask for the semester name. | `Accepted` | `CRS-01`, `RTN-01`, `CRS-03` |
| `PD-13` | Manual export is one versioned JSON file (not a raw `.db` copy). Import replaces all local data (no merge) after a warning modal, and first saves a safety copy on the device. | `Accepted` | `BKP-01` |
| `PD-14` | Cold start target: 2.5 seconds or less on the test phone (4 GB RAM, Android 8.0+), release build. | `Accepted` | `FND-01`, `REL-01` |
| `PD-15` | Priority colours: P1 red, P2 amber, P3 blue, P4 muted grey. | `Accepted` | `FND-02`, `TSK-01` |

*(Note: `PD-01` is intentionally absent; numbering begins at `PD-02`.)*

---

## Open Questions

| ID | Question | Context / Impact | Status |
| --- | --- | --- | --- |
| `OQ-01` | What is the intended default range for the Habit calendar heatmap? | Answered: **Current month**. | Resolved |
| `OQ-02` | After 4 focus rounds and 1 long break, does the round counter reset to 1 automatically? | Answered: **Yes**. | Resolved |
| `OQ-03` | Is the section label (e.g., `C1`) needed when adding a routine entry? | Answered: **No section label needed**. | Resolved |
| `OQ-04` | Is `PD-01` missing? | Answered: **Not needed** (numbering starts at `PD-02`). | Resolved |
| `OQ-05` | Should `FND-04` wire `DbProvider` / `useMigrations` into `_layout.tsx` to avoid Wave 2 conflicts? | Answered: **Yes**. | Resolved |
| `OQ-06` | Add visual references (`routine-sample.pdf`, theme screenshots) to `docs/reference/`. | Added `routine-sample.pdf`, `light-theme.png`, `dark-theme.png` (`back-button.png` removed; use `lucide-react-native` `ChevronLeft`). | Resolved |
