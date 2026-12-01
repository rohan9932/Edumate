# Screen: Pomodoro

**Route:** `/(tabs)/pomodoro` (Tab 3 of 5, swipeable)  
**Component:** `src/components/pomodoro/PomodoroScreen.tsx`  
**Chunk:** `POM-01`

## Layout Sketch

```text
+---------------------------------------+
| Edumate               [Bell] [Gear]   |  <- Fixed TopBar
+---------------------------------------+
|                                       |
|        [ Focus ] [ Short ] [ Long ]     |  <- Phase selector (updates timer)
|          Focus • Round 2 / 4          |
|                                       |
|              . - - - .                |
|            /   24:58   \              |  <- Shrinking progress ring with
|            \           /              |     centered monospace countdown
|              ' - - - '                |
|                                       |
|        [ Start / Pause ]  [ Reset ]   |
|        (or "Start Break" when waiting)|
|                                       |
|  Durations (min)                      |  <- Editable on screen (PD-10)
|  Focus: [25]  Short: [5]  Long: [15]  |
|  Long break after: [4] rounds         |
+---------------------------------------+
| Home | Tasks | Pomodoro | Habits | Crs|
+---------------------------------------+
```

## Components Used
- `TopBar`, `ScreenShell`, `Card`, `Button`, `Input` (numeric duration fields), `Svg` / `Circle` shrinking progress ring (`computeRingMetrics`).

## States
- **Idle:** Displays configured phase duration; editing durations updates timer immediately.
- **Running:** Computes remaining time from `phase_end_at - Date.now()`; persists across app background/kill. Duration inputs disabled while running.
- **Paused:** Displays `remaining_ms`; OS notification cancelled.
- **Waiting for tap (`waiting_next`):** When `phase_end_at` is reached, vibrates the phone, plays the bundled Pomodoro alert on Android (default notification sound elsewhere), shows `"Focus Complete"` / `"Break Complete"`, and displays a primary button to start the next phase (`PD-10`). After `rounds_before_long` (default 4) focus rounds and 1 long break, the round counter resets to `1` automatically.
- Foreground completion requests the notification immediately, without an extra one-second scheduling interval. Android may delay a background notification depending on alarm permissions and battery management.

## Actions
- **Start / Resume:** Sets `phase_end_at = Date.now() + remaining_ms`, schedules local notification.
- **Pause:** Saves `remaining_ms`, cancels scheduled notification.
- **Reset:** Resets current phase to `idle`, cancels scheduled notification.
- **Select phase (`Focus` / `Short` / `Long`):** Switches phase when not running and updates the countdown immediately.
- **Edit durations:** Updates `pomodoro_state` defaults (`focus_min`, `short_break_min`, `long_break_min`, `rounds_before_long`).
