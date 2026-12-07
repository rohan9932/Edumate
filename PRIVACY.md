# Privacy Policy — Edumate

**Effective Date:** December 7, 2026

Edumate is an offline-first study and productivity app. Your privacy is central to how the app is built.

## 1. Local Data Storage
All courses, routines, tasks, habits, Pomodoro timers, and settings are stored locally on your device in an SQLite database. Edumate does not operate its own backend servers and does not collect, sell, or share your personal data with third parties.

## 2. Optional Google Calendar Integration
If you choose to connect your Google account in **Settings → Google Calendar**:
- **Scopes Requested:**
  - `https://www.googleapis.com/auth/calendar.events` — used strictly to create, update, and remove calendar events on your primary Google Calendar for your Edumate class routine and dated tasks (one-way sync).
  - `https://www.googleapis.com/auth/userinfo.email` — used only to display which Google account is currently connected in Settings.
- **Token Storage:** OAuth access and refresh tokens are stored locally on your device using encrypted platform storage (Android Keystore / iOS Keychain via `expo-secure-store`).
- **Disconnecting:** You can disconnect your Google account at any time in **Settings → Google Calendar**, which revokes and deletes your local tokens and stops all syncing.

## 3. Backups
Manual JSON backups exported from Edumate remain on your device or wherever you choose to save them. Android Auto Backup (if enabled on your device) is managed by your Android OS and Google account settings.

## 4. Contact
If you have questions about this Privacy Policy, contact: **rohanrahim024@gmail.com**
