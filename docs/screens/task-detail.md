# Screen: Task Detail

**Route:** `/tasks/[id]` (Secondary screen)  
**Component:** `src/components/tasks/TaskDetailScreen.tsx`  
**Chunk:** `TSK-01`

## Layout Sketch

```text
+---------------------------------------+
| [<] Task Details      [Edit] [Delete] |  <- TopBar (secondary back button)
+---------------------------------------+
| [ ] Finish lab report                 |  <- Strikethrough if completed
|                                       |
| Priority:  [P1]                       |  <- Label + PD-15 colour
| Due date:  2026-11-30                 |
|                                       |
| Description                           |
| Write conclusion and export PDF.      |
+---------------------------------------+
```

## Components Used
- `TopBar` (secondary back button), `ScreenShell`, `Card`, `Badge`, `Checkbox`, `Button`, `ConfirmModal`.

## States
- **Not found:** If task was purged or deleted, show `EmptyState` with back action.
- **Completed:** Shows strikethrough on title and completion timestamp.

## Actions
- Toggle completion checkbox → updates `completed_at`, calls `requestReconcile()`.
- **Edit:** Opens the full-screen Task form with existing `name`, `priority`, `dueDate`, and `description` prefilled; saving returns to the detail screen.
- **Delete:** `ConfirmModal` → deletes task, calls `requestReconcile()`, navigates back.
