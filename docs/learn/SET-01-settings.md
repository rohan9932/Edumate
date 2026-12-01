# SET-01: Settings

**Builder / Agent:** Rohan / Codex  
**Date:** 2026-12-01

## 1. What Was Built
Settings now provides theme, vibration, notification preferences, and a Backup entry. Changes are stored in the existing SQLite settings row and the notification planner is asked to reconcile affected alerts.

## 2. Key Concepts (Plain Words)
- A singleton row holds one set of app-wide preferences, so settings survive app restarts.
- A live query refreshes the screen when the saved row changes.
- The theme provider restores the saved preference after database initialization and applies changes immediately.
- Notification reconciliation rebuilds scheduled reminders to reflect changed preferences.

## 3. Data Flow
`Settings screen -> useSettings -> settings repository -> SQLite`. The hook applies theme changes through the theme provider and requests notification reconciliation when reminder preferences change.

## 4. File Tour
- `src/db/repositories/settings.ts` — reads and updates the settings row.
- `src/hooks/settings/useSettings.ts` — provides live settings and update actions.
- `src/hooks/useThemePreference.tsx` — restores and applies the saved theme.
- `src/components/settings/` — settings sections and controls.
- `src/app/settings.tsx` — thin Settings route.

## 5. Try It Yourself
Change the summary time, restart the app, and confirm that the saved time is still shown. Then change it back.
