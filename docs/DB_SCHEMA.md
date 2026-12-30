# Database Schema — Edumate

SQLite is the single source of truth, accessed via `expo-sqlite` (`enableChangeListener: true`) and Drizzle ORM (`src/db/schema/*.ts`).

## Conventions
- **Calendar dates:** `TEXT` in `YYYY-MM-DD` format (local time).
- **Instants / timestamps:** `INTEGER` epoch milliseconds (`Date.now()`).
- **Times of day:** `TEXT` in `HH:MM` 24-hour format (e.g., `"08:00"`).
- **Booleans:** `INTEGER` (`0` / `1`, Drizzle `{ mode: 'boolean' }`).
- **Primary keys:** `INTEGER PRIMARY KEY AUTOINCREMENT` (`id`), except singleton tables (`pomodoro_state`, `settings`) with fixed `id = 1`.
- **Migrations:** Generated with `drizzle-kit generate`. Migrations must **never** destroy user data.

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    semesters ||--o{ courses : "has"
    semesters ||--o| routine_settings : "configures"
    semesters ||--o{ routine_entries : "schedules"
    courses ||--o{ routine_entries : "placed in"
    courses ||--o{ topics : "has"
    courses ||--o{ assignments : "has"
    courses ||--o{ exams : "has"
    habits ||--o{ habit_schedules : "versioned by"
    habits ||--o{ habit_logs : "logged in"

    semesters {
        int id PK
        text name
        int is_archived
        int created_at
        int archived_at
    }
    courses {
        int id PK
        int semester_id FK
        text name
        text code
        text teacher_name
        text overview
        real credit
        text type
        int created_at
    }
    routine_settings {
        int id PK
        int semester_id FK
        int slot_count
        int slot_duration_min
        text start_time
        text active_days
        int updated_at
    }
    routine_entries {
        int id PK
        int semester_id FK
        int course_id FK
        int day_of_week
        int start_slot
        int span_slots
        text room
        int stack_order
    }
    topics {
        int id PK
        int course_id FK
        text title
        text due_date
        int is_done
        int created_at
    }
    assignments {
        int id PK
        int course_id FK
        text title
        text description
        text status
        text due_date
        int created_at
    }
    exams {
        int id PK
        int course_id FK
        text title
        text date
        int created_at
    }
    tasks {
        int id PK
        text name
        text priority
        text description
        text due_date
        int completed_at
        int hidden_at
        int created_at
    }
    habits {
        int id PK
        text name
        text question
        text reminder_time
        text notes
        int created_at
    }
    habit_schedules {
        int id PK
        int habit_id FK
        int frequency_days
        text effective_from
    }
    habit_logs {
        int id PK
        int habit_id FK
        text date
        int is_done
        int logged_at
    }
    pomodoro_state {
        int id PK
        text phase
        text status
        int round
        int focus_min
        int short_break_min
        int long_break_min
        int rounds_before_long
        int phase_end_at
        int remaining_ms
    }
    notifications {
        int id PK
        text dedupe_key
        text type
        text title
        text body
        int fire_at
        int is_cancelled
        text os_notification_id
        text ref_type
        int ref_id
    }
    settings {
        int id PK
        text theme
        int haptics_enabled
        int daily_summary_enabled
        text daily_summary_time
        int habit_reminders_enabled
        int exam_reminders_enabled
        int exam_alert_lead_days
        text exam_alert_time
        int assignment_reminders_enabled
        int assignment_alert_lead_days
        text assignment_alert_time
        int class_reminders_enabled
        int class_alert_lead_min
        int last_manual_export_at
        text dashboard_rings
    }
```

---

## Tables

### 1. `semesters` (`src/db/schema/courses.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `name` | `TEXT` | `NOT NULL` | e.g., `"Fall 2026"` |
| `is_archived` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` = active, `1` = archived |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |
| `archived_at` | `INTEGER` | `NULL` | Epoch ms when archived |

**Index:** `idx_semesters_archived` on `(is_archived)`.

### 2. `courses` (`src/db/schema/courses.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `semester_id` | `INTEGER` | `NOT NULL`, FK → `semesters.id` `ON DELETE CASCADE` | |
| `name` | `TEXT` | `NOT NULL` | |
| `code` | `TEXT` | `NULL` | Optional short code (`PD-03`) |
| `teacher_name` | `TEXT` | `NOT NULL DEFAULT ''` | |
| `overview` | `TEXT` | `NOT NULL DEFAULT ''` | |
| `credit` | `REAL` | `NOT NULL DEFAULT 3.0` | Decimals allowed |
| `type` | `TEXT` | `NOT NULL` | `'theory'` \| `'lab'` |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Index:** `idx_courses_semester` on `(semester_id)`.

### 3. `routine_settings` (`src/db/schema/routine.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `semester_id` | `INTEGER` | `NOT NULL UNIQUE`, FK → `semesters.id` `ON DELETE CASCADE` | One per semester |
| `slot_count` | `INTEGER` | `NOT NULL` | Auto-computed for 08:00–18:00 (`floor(600 / slot_duration_min)`), e.g., `12` |
| `slot_duration_min` | `INTEGER` | `NOT NULL` | e.g., `50` |
| `lab_span_slots` | `INTEGER` | `NOT NULL DEFAULT 3` | Theory-equivalent slots automatically taken by lab classes |
| `start_time` | `TEXT` | `NOT NULL DEFAULT '08:00'` | Fixed `08:00` (`HH:MM`, 8:00 AM–6:00 PM window) |
| `active_days` | `TEXT` | `NOT NULL DEFAULT '[0,1,2,3,4]'` | JSON array of weekday indices `0=Sun..6=Sat` (`PD-02`) |
| `view_mode` | `TEXT` | `NOT NULL DEFAULT 'vertical'` | `'vertical'` \| `'horizontal'` |
| `show_course_title` | `INTEGER` | `NOT NULL DEFAULT 0` | Boolean (`0`/`1`): show course title instead of code |
| `updated_at` | `INTEGER` | `NOT NULL` | Epoch ms |

### 4. `routine_entries` (`src/db/schema/routine.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `semester_id` | `INTEGER` | `NOT NULL`, FK → `semesters.id` `ON DELETE CASCADE` | |
| `course_id` | `INTEGER` | `NOT NULL`, FK → `courses.id` `ON DELETE CASCADE` | |
| `day_of_week` | `INTEGER` | `NOT NULL` | `0` (Sun) to `6` (Sat) |
| `start_slot` | `INTEGER` | `NOT NULL` | `0`-based slot index |
| `span_slots` | `INTEGER` | `NOT NULL DEFAULT 1` | Consecutive slots (`>= 1`) |
| `room` | `TEXT` | `NOT NULL DEFAULT ''` | |
| `stack_order` | `INTEGER` | `NOT NULL DEFAULT 0` | `0` or `1` (max 2 stacked entries) |

**Index:** `idx_routine_semester_day` on `(semester_id, day_of_week, start_slot)`.

### 5. `topics` (`src/db/schema/courses.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `course_id` | `INTEGER` | `NOT NULL`, FK → `courses.id` `ON DELETE CASCADE` | |
| `title` | `TEXT` | `NOT NULL` | |
| `due_date` | `TEXT` | `NULL` | `YYYY-MM-DD` |
| `is_done` | `INTEGER` | `NOT NULL DEFAULT 0` | |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Index:** `idx_topics_course` on `(course_id)`, `idx_topics_due` on `(is_done, due_date)`.

### 6. `assignments` (`src/db/schema/courses.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `course_id` | `INTEGER` | `NOT NULL`, FK → `courses.id` `ON DELETE CASCADE` | |
| `title` | `TEXT` | `NOT NULL` | |
| `description` | `TEXT` | `NULL` | Optional (`PD-05`) |
| `status` | `TEXT` | `NOT NULL DEFAULT 'not_started'` | `'not_started'` \| `'working'` \| `'finished'` |
| `due_date` | `TEXT` | `NULL` | Optional `YYYY-MM-DD` (`PD-05`) |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Index:** `idx_assignments_course` on `(course_id)`.

### 7. `exams` (`src/db/schema/courses.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `course_id` | `INTEGER` | `NOT NULL`, FK → `courses.id` `ON DELETE CASCADE` | |
| `title` | `TEXT` | `NOT NULL` | Exam title (e.g., `"Quiz 1"`, `"Midterm"`) (`PD-05`) |
| `date` | `TEXT` | `NOT NULL` | `YYYY-MM-DD` (`PD-05`) |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Index:** `idx_exams_course` on `(course_id)`, `idx_exams_date` on `(date)`.

### 8. `tasks` (`src/db/schema/tasks.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `name` | `TEXT` | `NOT NULL` | |
| `priority` | `TEXT` | `NOT NULL DEFAULT 'P4'` | `'P1'` \| `'P2'` \| `'P3'` \| `'P4'` |
| `description` | `TEXT` | `NULL` | Optional |
| `due_date` | `TEXT` | `NULL` | Optional `YYYY-MM-DD` |
| `completed_at` | `INTEGER` | `NULL` | Epoch ms when checked |
| `hidden_at` | `INTEGER` | `NULL` | Epoch ms when cleared; preserves today's ring |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Index:** `idx_tasks_due` on `(due_date)`, `idx_tasks_completed` on `(completed_at)`.

### 9. `habits` (`src/db/schema/habits.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `name` | `TEXT` | `NOT NULL` | |
| `question` | `TEXT` | `NOT NULL` | Yes/no prompt |
| `reminder_time` | `TEXT` | `NULL` | Optional `HH:MM` (`PD-07`) |
| `notes` | `TEXT` | `NULL` | Optional |
| `created_at` | `INTEGER` | `NOT NULL` | Epoch ms |

### 10. `habit_schedules` (`src/db/schema/habits.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `habit_id` | `INTEGER` | `NOT NULL`, FK → `habits.id` `ON DELETE CASCADE` | |
| `frequency_days` | `INTEGER` | `NOT NULL` | `N >= 1` (`1` = daily) |
| `effective_from` | `TEXT` | `NOT NULL` | `YYYY-MM-DD`; changing `N` inserts a new row from today |

**Index:** `idx_habit_schedules_habit` on `(habit_id, effective_from)`.

### 11. `habit_logs` (`src/db/schema/habits.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `habit_id` | `INTEGER` | `NOT NULL`, FK → `habits.id` `ON DELETE CASCADE` | |
| `date` | `TEXT` | `NOT NULL` | `YYYY-MM-DD` |
| `is_done` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `logged_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Unique Index:** `uq_habit_logs_habit_date` on `(habit_id, date)`.

### 12. `pomodoro_state` (`src/db/schema/pomodoro.ts`)
Singleton row (`id = 1`).

| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK (`1`) | |
| `phase` | `TEXT` | `NOT NULL DEFAULT 'focus'` | `'focus'` \| `'short_break'` \| `'long_break'` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'idle'` | `'idle'` \| `'running'` \| `'paused'` \| `'waiting_next'` |
| `round` | `INTEGER` | `NOT NULL DEFAULT 1` | Current focus round |
| `focus_min` | `INTEGER` | `NOT NULL DEFAULT 25` | |
| `short_break_min` | `INTEGER` | `NOT NULL DEFAULT 5` | |
| `long_break_min` | `INTEGER` | `NOT NULL DEFAULT 15` | |
| `rounds_before_long` | `INTEGER` | `NOT NULL DEFAULT 4` | |
| `phase_end_at` | `INTEGER` | `NULL` | Epoch ms when running |
| `remaining_ms` | `INTEGER` | `NULL` | Remaining ms when paused |

### 13. `notifications` (`src/db/schema/notifications.ts`)
| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `dedupe_key` | `TEXT` | `NOT NULL UNIQUE` | e.g., `'exam:12:2026-12-05'` |
| `type` | `TEXT` | `NOT NULL` | `'daily_summary'` \| `'habit'` \| `'exam'` \| `'assignment'` \| `'class'` \| `'pomodoro'` |
| `title` | `TEXT` | `NOT NULL` | |
| `body` | `TEXT` | `NOT NULL` | |
| `fire_at` | `INTEGER` | `NOT NULL` | Epoch ms |
| `is_cancelled` | `INTEGER` | `NOT NULL DEFAULT 0` | |
| `os_notification_id` | `TEXT` | `NULL` | Returned by `expo-notifications` |
| `ref_type` | `TEXT` | `NULL` | Optional domain entity type |
| `ref_id` | `INTEGER` | `NULL` | Optional domain entity id |

**Index:** `idx_notifications_fire` on `(is_cancelled, fire_at)`.

### 14. `settings` (`src/db/schema/settings.ts`)
Singleton row (`id = 1`).

| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK (`1`) | |
| `theme` | `TEXT` | `NOT NULL DEFAULT 'system'` | `'light'` \| `'dark'` \| `'system'` |
| `haptics_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `daily_summary_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `daily_summary_time` | `TEXT` | `NOT NULL DEFAULT '08:00'` | `HH:MM` |
| `habit_reminders_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `exam_reminders_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `exam_alert_lead_days` | `INTEGER` | `NOT NULL DEFAULT 2` | |
| `exam_alert_time` | `TEXT` | `NOT NULL DEFAULT '08:00'` | `HH:MM` |
| `assignment_reminders_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `assignment_alert_lead_days` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `assignment_alert_time` | `TEXT` | `NOT NULL DEFAULT '08:00'` | `HH:MM` |
| `class_reminders_enabled` | `INTEGER` | `NOT NULL DEFAULT 1` | |
| `class_alert_lead_min` | `INTEGER` | `NOT NULL DEFAULT 10` | Minutes before slot start |
| `last_manual_export_at` | `INTEGER` | `NULL` | Epoch ms of last manual JSON export |
| `dashboard_rings` | `TEXT` | `NOT NULL DEFAULT 'tasks,habits,classes,exams'` | Comma-separated dashboard ring IDs (1–4) |
| `google_calendar_connected` | `INTEGER` | `NOT NULL DEFAULT 0` | Whether optional Google Calendar sync is connected |
| `google_account_email` | `TEXT` | `NULL` | Connected Google account email |
| `google_last_sync_at` | `INTEGER` | `NULL` | Epoch ms of last successful Google Calendar sync |
| `google_last_sync_error` | `TEXT` | `NULL` | Last sync error message, if any |

### 15. `google_calendar_events` (`src/db/schema/googleSync.ts`)
Maps local tasks and routine entries to their synced Google Calendar events on the user's primary calendar.

| Column | Type | Constraints / Default | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | PK, autoincrement | |
| `entity_type` | `TEXT` | `NOT NULL` | `'task'` \| `'routine_entry'` |
| `entity_id` | `INTEGER` | `NOT NULL` | Local task or routine entry ID |
| `google_event_id` | `TEXT` | `NOT NULL` | Google Calendar event ID |
| `sync_hash` | `TEXT` | `NOT NULL` | Hash of synced payload for diff detection |
| `updated_at` | `INTEGER` | `NOT NULL` | Epoch ms |

**Unique Index:** `uq_google_calendar_entity` on `(entity_type, entity_id)`.
