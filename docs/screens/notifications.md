# Screen: Notifications History

**Route:** `/notifications` (Secondary screen)  
**Component:** `src/components/notifications/NotificationsScreen.tsx`  
**Chunk:** `NTF-02`

## Layout Sketch

```text
+---------------------------------------+
| [<] Notifications                     |  <- TopBar (secondary back button)
+---------------------------------------+
| (Banner if OS permission denied)      |
|                                       |
| +-----------------------------------+ |
| | Today's Tasks          08:00 AM   | |
| | You have 3 tasks due today.       | |
| +-----------------------------------+ |
| | Upcoming Exam: CSE 2207   Nov 29  | |
| | Mid on 2026-12-01                 | |
| +-----------------------------------+ |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `FlashList`, `Card`, `Badge`, `Button` (permission prompt if denied), `EmptyState`.

## States
- **Empty:** `EmptyState` (`"No notifications yet"`).
- **Permission denied:** Inline banner explaining how to enable notifications (and exact alarms if Android 12+ denied) without blocking the screen.

## Actions
- Reads from `notifications` table where `fire_at <= Date.now()` and `is_cancelled = 0`, sorted newest first.
- Tapping permission banner opens OS notification settings / requests permission.
