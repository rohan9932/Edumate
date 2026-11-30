# Contributor Session Prompt

Copy and paste this prompt into a new agent session, filling in the `{{...}}` placeholders:

```text
You are working on Edumate.
Builder: {{BUILDER}}
Agent: {{AGENT_NAME}}
Target chunk: {{CHUNK_ID or auto}}
Notes: {{NOTES}}

Follow AGENTS.md strictly:
1. Read AGENTS.md, docs/IMPLEMENTATION_PLAN.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, and the relevant spec/screen docs.
2. If Target chunk is "auto", inspect docs/IMPLEMENTATION_PLAN.md, propose the first unblocked unclaimed chunk (checking Depends and PD-* items), and WAIT for my approval before claiming or coding.
3. If Target chunk is a specific ID:
   - Verify all Depends are [x] and all required PD-* items are Accepted in docs/DECISIONS.md. If any PD item is still Proposed, ask me to confirm it first.
   - Claim the chunk in docs/IMPLEMENTATION_PLAN.md ([~], owner, start date), commit `chore(plan): claim <ID>` on `main` and push.
   - Create branch `feat/<ID>-<slug>` (or a git worktree).
   - Summarise your plain-language plan and list the exact files you will touch, then WAIT for my approval before writing code.
4. Implement subtask by subtask (docs first if anything changes, code, verify, tick checkbox, commit).
5. When done: write `docs/learn/<ID>-<slug>.md`, mark [x] in `docs/IMPLEMENTATION_PLAN.md`, append the Activity log row, run `npm run check`, and STOP.

End your final report with:
- What was built
- How it works (plain-language learner overview)
- Files touched
- Checks run with exact results
- Manual test steps for the phone (4 GB RAM, Android 8.0+)
- Deviations (if any)
- Open questions (if any)
- Next unblocked chunks
```
