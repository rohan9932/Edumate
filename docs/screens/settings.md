# Screen: Settings

**Route:** `/settings` (Secondary screen)  
**Component:** `src/components/settings/SettingsScreen.tsx`  
**Chunk:** `SET-01`

## Layout Sketch

```text
+---------------------------------------+
| [<] Settings                          |  <- TopBar (secondary back button)
+---------------------------------------+
| APPEARANCE                            |
| Theme            [ System / Light / Dark ]
|                                       |
| FEEDBACK                              |
| Vibration (Haptics)           [ ON ]  |
|                                       |
| NOTIFICATIONS                         |
| Daily task summary     [ ON ]  8:00 AM  |
| Habit reminders        [ ON ]         |
| Exam alerts            [ ON ] 2d 8:00 AM|
| Assignment alerts      [ ON ] 1d 8:00 AM|
| Class reminders        [ ON ] 10 min  |
|                                       |
| DATA                                  |
| Backup                            [>] |  <- Opens /backup
|                                       |
| GOOGLE CALENDAR                       |
| Connect Google Calendar / Sync now    |  <- Optional OAuth + one-way sync
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Switch`, `Select`, `DateTimePicker` (time mode), `Input` (lead days/minutes), `Separator`.

## States
- **Android 8 (no system dark mode):** `System` falls back cleanly to Light without crashing.

## Actions
- Changing Theme → updates `settings.theme` and applies NativeWind `colorScheme` immediately.
- Toggle Haptics → updates `settings.haptics_enabled`.
- Changing any notification preference → updates `settings` and calls `requestReconcile()`.
- Tap **Backup** → navigates to `/backup`.
