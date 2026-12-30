# Where the method comes from

Read on 2026-12-30: how ten public repositories have an agent write or check a PRD. Methods were taken from them, no text.

| Repository | What was read |
|---|---|
| [snarktank/ai-dev-tasks](https://github.com/snarktank/ai-dev-tasks) `efbffaa` | `create-prd.md` |
| [snarktank/ralph](https://github.com/snarktank/ralph) `6c53cb0` | `skills/prd`, `skills/ralph`, `CLAUDE.md` |
| [github/spec-kit](https://github.com/github/spec-kit) `571736d` | `templates/commands`: specify, clarify, plan, analyze, converge. `spec-template.md`, `tasks-template.md` |
| [obra/superpowers](https://github.com/obra/superpowers) `522986d` | `skills/brainstorming` |
| [mattpocock/skills](https://github.com/mattpocock/skills) `558baad` | `grilling`, `to-spec`, `to-tickets` |
| [bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) `2047f07` | `docs/plan/write-a-prd.md`, `skills/method/bmad-agent-pm` |
| [github/awesome-copilot](https://github.com/github/awesome-copilot) `ea86873` | `skills/prd` |
| [phuryn/pm-skills](https://github.com/phuryn/pm-skills) `9af7bfd` | `red-team-prd`, `strategy-red-team` |
| [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) `cda82fc` | `product-management/skills/write-spec` |
| [smallnest/goal-workflow](https://github.com/smallnest/goal-workflow) `8e233e8` | `skills/prd`, `skills/spec` |

## What was taken

| Used here | From |
|---|---|
| Ask before writing, but only what changes the result | ai-dev-tasks, spec-kit (clarify), superpowers |
| A recommended answer with each question, so that "yes" is enough | mattpocock (grilling), goal-workflow, spec-kit (clarify) |
| Facts are looked up, only decisions are asked | mattpocock (grilling), goal-workflow, BMAD |
| Defaults are filled in and marked as assumptions | BMAD, goal-workflow, spec-kit |
| Length follows the size of the work, and small work gets by without the full document | superpowers, BMAD, goal-workflow (`--lite`) |
| A set of rules that wins over the document: where they collide, the document changes | spec-kit (analyze), where the project's "constitution" does this. Here daepilot's facts do |
| Checking doesn't edit the document. Changes come after the user agrees | spec-kit (analyze), BMAD (validate) |
| Looking for contradictions, vague words and blanks one after another | spec-kit (analyze) |
| The one assumption everything rests on, with the cheapest test for it | pm-skills (red team) |
| Say what holds up, and don't invent faults | pm-skills (red team) |
| How the AI's quality will be judged is part of the PRD | awesome-copilot |
| "Done when" is something that can be seen | ralph, goal-workflow, write-spec |
| What is not in it | every one that writes a PRD, mostly as non-goals or out of scope |
| Reading it as a builder who can't ask back | superpowers (builder check) |
| Nothing is built before the user agrees | superpowers, ai-dev-tasks, ralph |

For steps 4 (structure) and 7 (growing) of `daepilot-product`:

| Used there | From |
|---|---|
| Each piece goes all the way through and works by itself, and the first is already useful | spec-kit (tasks), mattpocock (to-tickets) |
| One piece at a time, checks before the next, state kept in a file | ralph |
| Between the PRD and the code, work out what is kept and how it is connected, and check the rules again afterwards (step 4) | spec-kit (plan, `data-model.md`) |
| At a real fork sketch two shapes, keep each piece of state in one place, write what the rejected one would have cost (step 4) | goal-workflow (spec), superpowers |
| At the end, compare the PRD with the app itself, not with notes about it | spec-kit (converge) |

## Where they differ, and what this skill chose

- **How many questions.** ai-dev-tasks and ralph ask three to five at once, spec-kit at most five one after another, mattpocock and goal-workflow go on until nothing is open. This skill asks at most three, once, because the first real result shows more than further questions do.
- **User stories** ("As a … I want … so that …") are in most of them. This skill has a table of what the person does and gets, because the apps are small and usually have one kind of user.
- **Numbers.** awesome-copilot wants targets such as "at least 85%". This skill leaves them blank until the AI has been measured, because a number that nobody measured looks like a fact.

None of the ten checks a PRD against the limits of the platform it will run on. `fit.md` is this skill's own, taken from `limits.md` in `daepilot-context`.
