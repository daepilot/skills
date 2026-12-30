---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

I want to build this with daepilot. Is anything wrong with the PRD?

# To-dos from meeting notes

- **Who:** me. About ten text files of meeting notes pile up a week, and I copy out my to-dos by hand.
- **The AI's job:** meeting notes as text go in. To-do, owner, due date and the sentence it comes from come out as data. What isn't in the notes stays blank.
- **Finished when:** the to-dos I confirmed are in the list and saved as CSV. Nothing is saved before I confirm.
- **Form:** a window on my own Windows computer. Claude Code is installed there and logged in with my subscription.
- **What is sent:** the notes go to Anthropic. I know and that's fine.
- **Not in it:** recording meetings, sharing with a team, reminders, a phone app.
- If the quoted sentence isn't in the notes, the app marks it. When the limit is reached, it keeps what was read so far and says so.

| # | What I do and get | AI or code | Done when |
|---|---|---|---|
| 1 | Pick a notes file, get a table, fix wrong cells | AI | I put in one file, checked the quotes in the table and saved it |
| 2 | Overdue to-dos go to the top | Code | One that was due yesterday is at the top |
