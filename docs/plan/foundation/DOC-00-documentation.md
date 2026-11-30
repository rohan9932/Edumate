# DOC-00: Documentation and Agent Rules

- **Depends:** none
- **PD items to settle:** none
- **Read first:** `MASTER_PROMPT.md`

## Goal
Establish the single source of truth for Edumate's product specification, architecture, database schema, design system, notifications, performance budgets, backup design, screen specs, chunk plans, and agent guardrails before any code is written.

## Overview for Learners
Before writing code on a multi-agent or team project, a shared blueprint prevents conflicting edits, duplicated logic, and scope creep. These docs act like your architectural spec and Django/React project conventions rolled into one.

## Files Owned
- `AGENTS.md`
- `docs/**`

## Specification
Create every document listed in `MASTER_PROMPT.md` Section 9 without scaffolding the app or writing application code.

## Tasks
- [x] Create `AGENTS.md` under 12,000 characters
- [x] Create core docs (`README.md`, `PRODUCT_SPEC.md`, `ARCHITECTURE.md`, `DB_SCHEMA.md`, `DESIGN_SYSTEM.md`, `NOTIFICATIONS.md`, `PERFORMANCE.md`, `BACKUP.md`, `DECISIONS.md`, `IMPLEMENTATION_PLAN.md`, `CONTRIBUTOR_PROMPT.md`)
- [x] Create `docs/screens/*.md` for all 13 screens
- [x] Create `docs/plan/<group>/<ID>-<slug>.md` for all chunks
- [x] Create `docs/learn/README.md` and `docs/reference/README.md`

## Acceptance Checks
- [x] Every item in `MASTER_PROMPT.md` sections 2, 4, 7, and 8 is covered
- [x] Every chunk has a file and a tracker row; dependency graph is acyclic
- [x] `AGENTS.md` is under 12,000 characters

## Out of Scope
- Running `create-expo-app`, installing npm packages, or writing `src/` code.
