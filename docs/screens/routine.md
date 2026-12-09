# Screen: Routine

**Route:** `/routine` (Secondary screen)  
**Component:** `src/components/routine/RoutineScreen.tsx`  
**Chunk:** `RTN-01`

## Layout Sketch

```text
+---------------------------------------+
| [<] Routine           [Slot Settings] |  <- TopBar (secondary back button)
+---------------------------------------+
|     | 8:00 AM  | 8:50 AM  | 9:40 AM  | ...  |  <- Fixed time header
+-----+--------+--------+--------+------+
| Sun | CSE2207| CSE2207|        |      |  <- Fixed day column; horizontal
|     | R-302  | R-302  |        |      |     scroll for slot columns
|-----+--------+--------+--------+------+
| Mon | CSE2208 Lab (span 3)     |      |
|     | EEE2202 Lab (span 3)     |      |  <- Max 2 stacked entries
+---------------------------------------+
|                        [+ Add Class]  |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `RoutineGrid` (from `src/components/common/`, editable mode), `FormDialog` (add/edit entry), `ConfirmModal` (slot settings shrink / overlap stack prompt), `Button`.

## States
- **Loading:** Read the current local semester, settings, and classes before the first render, then update them through live queries. Avoid a brief loading skeleton or setup form when an existing routine is available.
- **First visit (no `routine_settings`):** Setup form with a fixed 8:00 AM–6:00 PM schedule window asking: semester name (if none yet, `PD-12`), class slot duration in minutes (slot count is computed automatically from the 600-minute window), usual lab duration in theory-equivalent slots (default `3`), and active days (`PD-02`, Sun–Thu preselected).
- **No courses yet:** Picker inside entry form offers to add a course first.
- **Overlap:** Placing an entry on an occupied slot asks before stacking (up to 2 stacked entries per slot; `PD-04`).
- **Settings change:** Reducing slot count or active days warns and removes out-of-bounds entries on confirmation (`PD-04`).

## Actions
- Tap empty cell → opens compact Entry dialog (`FormDialog`: `course`, `room`, compact `Add`/`Cancel` actions; lab courses automatically take up to the configured lab slot count, theory courses take 1 slot).
- Tap existing entry (or stacked cell → `FormDialog` listing both entries) → edit/delete entry, calls `requestReconcile()`.
- Tap **Slot Settings** → edit grid configuration.
