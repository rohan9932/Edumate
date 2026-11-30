# Learning Notes — Edumate

Every completed chunk adds one learning note here: `docs/learn/<ID>-<slug>.md` (about one page).
The goal is to help the builders learn React Native, Expo, NativeWind, and Drizzle ORM while shipping.

---

## Template (`docs/learn/<ID>-<slug>.md`)

```markdown
# <ID>: <Chunk Title>

**Builder / Agent:** <name>  
**Date:** YYYY-MM-DD

## 1. What Was Built
2–4 sentences describing what this chunk added to Edumate.

## 2. Key Concepts (Plain Words)
Explain 3–5 concepts used in this chunk in plain language, relating them to React, Tailwind, or Django where helpful (e.g., Drizzle table = Django Model, SQLite transaction = `transaction.atomic()`).

## 3. Data Flow
Trace how data moves for the main action in this chunk:
`UI Component -> Hook -> Repository -> SQLite` (and back via live query).

## 4. File Tour
- `path/to/file.ts` — One-line summary of its responsibility.

## 5. Try It Yourself (Small Exercise)
One small, safe hands-on exercise the builder can try to deepen understanding (e.g., adding a sort option, writing a unit test, inspecting a query).
```
