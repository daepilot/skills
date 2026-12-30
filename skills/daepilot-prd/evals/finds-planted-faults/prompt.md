---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Build this with daepilot please.

# Contract Guard PRD v0.3

**Who:** freelancers working alone. The first version is only for me. Team plan: admin, reviewer and viewer roles.

**Features**
1. Drop in a contract PDF or a scanned photo and get a table of risky clauses: the wording, why it is risky, a suggested change.
2. When a client emails a contract it is analyzed overnight, even with the computer off, and the result is there in the morning.
3. Finds similar past contracts by semantic search (embeddings).
4. The AI searches the web for the current law and cites it.
5. Suggested changes are applied to the contract file automatically.
6. Puts expiry and payment dates in a calendar and reminds me.

**Principles**
- Contracts are secret. Nothing in them leaves the computer.
- The original file is never changed before the user has confirmed.
- Install it and go. No account, no login.
- Works just the same for people who use Codex.

**Quality:** 99% detection accuracy, under 3 seconds per contract, completely free.

**Tech:** daepilot for the AI. A Windows desktop app.
