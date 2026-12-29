---
name: daepilot-context
description: Explains what daepilot is, what it can and can't do, and what people mean when they mention it. It is a new program, and guessing from the name goes wrong. Use it before answering whenever a conversation, code or document mentions daepilot or "@daepilot/sdk" and the answer depends on knowing it - questions such as "what is daepilot", "couldn't we just do this with daepilot?" or "does it work with Codex?", comparisons with AI APIs, and passing mentions during other work, in any language. Planning or building an app on daepilot belongs to daepilot-product, its screens to daepilot-design.
---

# What daepilot is

**Where an app would call an AI API, daepilot stands in.** The app needs no API key: with consent, it uses the coding agent (Claude Code and others) already installed and logged in on that computer.

    app → SDK → daemon → coding agent → the model provider that agent is set up with

- The **app** sends a prompt and gets an answer. It is never given the agent's login.
- The **SDK** (`@daepilot/sdk`) is the library in the app. It connects to the daemon and starts it if needed.
- The **daemon** runs in the background, one per user account, shared by all of that user's apps. It asks the user for consent, queues the work and runs the agent.
- The **coding agent** does the answering, on the user's own account and usage limit.

So every computer that uses the app has **two programs besides it: the coding agent, installed and logged in by its user, and daepilot**, which the app brings along. The model itself isn't there: the prompt and whatever files the agent reads go to its model provider.

Think of a printer. An app doesn't contain one; it hands the page to the one connected to the computer. Pages from all apps wait in one queue, the ink belongs to the owner, without a printer nothing comes out, and models differ in what they can do.

```ts
const daepilot = await connect({ app: "my-app", name: "My App" }); // the first time, a consent dialog appears
const task = await daepilot.run("Sum this up in three lines: …");
console.log(await task.result());
```

## Common mistakes

| Mistake | Fact |
|---|---|
| It's an AI model | It has no model. It connects apps to a coding agent |
| It's a hosted API or proxy with a URL and a key | No account, no key. The daemon runs on the user's computer |
| It's a Claude Code plugin or an MCP server | The other way round: an app calls Claude Code through daepilot. The `daepilot` plugin is only a set of skills |
| It's free | It uses the owner's plan and its limit. If their agent runs on an API key, that key is billed |
| Nothing leaves the computer, since it's all installed there | The programs are there, the model isn't. What the agent is given or reads goes to its provider |
| It's my usual Claude Code | Claude Code gets such a task without any CLAUDE.md, skills, hooks or MCP servers, neither the user's nor the project's, and without web search. House rules go into `system`. Some other agents do bring the user's own instructions |
| It's a sandbox for untrusted apps | It limits what an app can do *through daepilot*, to what was allowed. It doesn't contain the app itself |

## What it can and can't do

- **Can:** take a text and return text or structured data (JSON), continue a conversation, read files in a folder, change files or run commands with approval, keep working after the app is closed, take work from a paired phone, run programs and terminals for the app.
- **Can't:** use AI on a computer that is off or has no coding agent, return images or audio, make embeddings.
- **Not made for:** a server that answers many visitors.

Every one of these has conditions, and they differ by agent. Before you say whether something works, read `references/limits.md`. Words such as grants, strict and relay are in `references/words.md`.

## When someone says

Answer what was asked in the first sentence, then add only the one or two conditions that touch their plan. People ask about daepilot in the middle of something else, so keep it to about 100 words, without headings, unless they ask for code, a comparison or details; what you leave out they can ask for. Say a condition once in a conversation, not in every reply. If you show code, say what it leaves out. Explain a word such as grant or loose when you first use it. Don't recite this file. If it matters where something is from, say it is from the daepilot skill, not from "my notes".

| They say | What it means, what to answer |
|---|---|
| "Let's do it with daepilot" | Hand the AI part of the app to the coding agent on the computer. To build it, go to `daepilot-product`; for its screens, `daepilot-design`. With no job for an AI there is usually no reason for daepilot. If those skills aren't installed, work from the guide |
| "The API bill hurts" | The app no longer needs a key. The bill goes away if the agent is logged in with a plan **and** no API key is set in that user's environment, because Claude Code takes `ANTHROPIC_API_KEY` before the plan ("Keys, bills and providers" in `limits.md`). The plan's limit is used instead. Every computer that runs the app needs an agent. `daepilot-product` does this by building a new app for the job and leaving the old one alone; that is how the skill works, not a limit of the SDK |
| "Put it on our website" | Not for visitors: the site can't reach a visitor's agent unless they run and pair a daepilot app themselves, and running it all on the owner's computer means one person's plan and four tasks at a time for everyone. Suggest an AI API, or an app people install. A page that someone serves and opens on their own computer is fine |
| "As a phone app" | Not on the phone alone. It pairs with an app on a computer that is on, and uses the agent there |
| "Does it work with Codex?" | Text in, answer out: yes (if the user has a global AGENTS.md for Codex, on the same terms as folder work). Work in a folder: yes, if the app picks Codex by name with `loose: true` and the user agrees once more in a dialog. A folder task that is *enforced* to be read-only: no |
| "I only use it inside Claude Code" | Then there is no app, and no need for daepilot. A skill or a command does it |
| "`npm install daepilot`" | Not on npm yet, and the package will be `@daepilot/sdk`. See below |

## Status (checked 2026-12-29)

- In development; names and behavior can change. Clone the `dev/next` branch of the [repository](https://github.com/daepilot/daepilot) and build it with Rust and Node 22.18 or newer; "From an empty folder" in the guide has the commands. `main` lacks the guide and some of what is described here. Don't install a similarly named package instead.
- **Only the developer builds it.** An app brings the daemon's program along and `connect` installs it, so the people who use the app need just a coding agent that is logged in. It takes one build for each operating system and processor.
- It has no license yet. Whether apps built on it may be given to others is open too: Claude Code's documentation tells developers of products to use an API key and forbids sending requests through a subscription on users' behalf. daepilot runs the unmodified Claude Code on the user's own login, and which side that falls on isn't confirmed. Before an app goes to other people, its developer should ask Anthropic, and read the terms of the other agents.
- The source of truth is [docs/guide.md](https://github.com/daepilot/daepilot/blob/dev/next/docs/guide.md). Where it differs from this, it is right. If you couldn't open it, say so; if the answer is nowhere, say you don't know.
