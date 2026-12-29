# What works, and under which conditions

How to write the code is in `docs/guide.md`. Where it differs from this, it is right.

## Kinds of work

| Kind | Grants | What the agent does |
|---|---|---|
| Answer only | `run` (the default) | No files, no commands, no tools. Everything it needs must be in the prompt |
| Work in a folder | `run`, `folder` | Reads in the folder. Changing files, running commands and reading elsewhere need approval |
| Read-only folder work (`readOnly`) | `run`, `folder` | Only reads and searches. Anything else is refused without asking anyone, commands included. So it suits work that nobody watches, such as at night: the agent reads and returns data, the app writes the file |

This is exact only for a `strict` agent (next section). In particular:

- Claude Code reads in the folder without asking. Codex reads by running commands, so it asks even for that, except for commands that the user's own Codex rules allow and, on macOS and Linux, those it takes for harmless.
- `loose` agents do some things without asking. The consent dialog for each says which. Never promise "nothing happens without approval" for them.
- An app with the `process` grant shows approvals in its own window and may answer `always`: the same tool in the same conversation isn't asked about again. The daemon's own dialog always allows one time only.
- If the folder contains daepilot's own files, as the home folder does, searching it and reading those files need approval, and with `readOnly` are refused. Any other file there is still read without asking if the agent knows its name, `~/.ssh/id_rsa` for one, with `readOnly` too.
- Claude Code's limit to the folder also holds for links that lead out of it. But it is a check on each use of a tool, not a sandbox of the operating system: an approved command can reach whatever the user can.
- What the agent read can be in its answer, whatever a file told it to do. The app must treat the answer as untrusted, also when it shows it: an image link in it would be fetched.

About the answer:

- Prompts are text, answers are text or JSON. Images and PDFs can lie in the folder as files to be read, but that hasn't been confirmed through daepilot yet. Codex can't look at images: daepilot turns that tool off.
- With `schema` the answer has the shape you give. If it doesn't fit, the agent is asked once more, then the task fails with `bad_answer`. Rules that only the app's validator knows, such as zod's `refine`, fail at once. The shape is checked, not whether the content is true.
- `run` takes a `model`, by the agent's own name for it. So a cheap and a good model for different steps still work, but with names for each agent.
- Count on no web search with any agent. What is needed from the web, the app fetches and puts into the prompt.
- There is no `temperature`, no token maximum, no function calling, no embeddings. `system` holds instructions for the whole conversation.
- `task.onText` gives the text while it is written, each time all of it so far, not the new piece. Claude Code and Codex stream; some agents give it only at the end, and with a `schema` most do. For those, show that work goes on.

## Agents differ

| Coding agent | Answer only | Work in a folder | Read-only |
|---|---|---|---|
| Claude Code | strict | strict | strict |
| Codex | strict; loose if the user has their own AGENTS.md for Codex | loose | no |
| pi | strict | no | no |
| OpenCode, GitHub Copilot | strict | loose | loose |
| Antigravity | loose | loose | loose |
| Grok Build, Kimi Code, Mistral Vibe, Factory Droid, Hermes Agent | loose | loose | no |

- **strict**: the agent can be held to every limit daepilot promises. **loose**: not to all of them. A loose agent runs only if the app names it and passes `loose: true`, and the user agrees in a dialog that says what can't be prevented. That is asked once for each app and agent.
- With `readOnly`, a loose agent can still follow plugins, hooks or instructions inside the folder. Don't use one on a folder that a stranger filled.
- If the app names no agent, the first installed one that is strict for that work is taken, in the order of the table. For folder work that can only be Claude Code. Login and version aren't considered: if that one isn't logged in, the task fails and the next agent isn't tried.
- An agent that isn't in the table can't be used, nor one that is too old. `agents()` tells what works on that computer.
- The five in the last row haven't been tried for real by daepilot's developers, nor has read-only work with Antigravity. Don't promise that they work.

## Numbers and durations

| | |
|---|---|
| Tasks at the same time | 4, over all apps. The rest wait, and apps take turns |
| Unfinished tasks per app | 200, and 32 MB of prompts together. A single message is at most 16 MB |
| How long answers are kept | 30 days, and the last 200 per app. A conversation can be continued only that long |
| When the plan's limit is reached | The task fails with `agent_limit`. It doesn't move to another agent. The error's message may say when it opens again: show it, and don't promise a time |
| When an agent is silent for 30 minutes | The task fails. Waiting for an approval doesn't count |
| Time added to each call | Not measured, and the guide has no figure. Each task starts the agent's program anew, as `claude -p` does |

Claude Code also keeps the conversation of a task in `~/.claude/projects`, where it stays when the app is removed. Don't claim that other agents keep nothing.

## Keys, bills and providers

The agent gets the environment that a new terminal of the user has (on Windows, the user's variables), read once when the daemon starts. So where something is set decides whether it counts:

- **An API key there is used and billed.** Claude Code always takes `ANTHROPIC_API_KEY` before the plan when daepilot runs it. To use the plan, remove the key where it is set, such as `.zshrc`, not only in one terminal, and run `daepilot daemon stop`; the next app that connects starts the daemon again. `/status` in a terminal shows that terminal, not the daemon.
- **The login is its user's own**, so the terms of that agent's provider hold for what an app does with it. Claude Code's documentation tells developers of products to use an API key. Who gives an app to others, or serves several people through one login, checks this with the provider first.
- **Bedrock, Vertex or Foundry** for Claude Code carries over if it is set in that environment (`CLAUDE_CODE_USE_BEDROCK` and the like). Set only in Claude Code's `settings.json` it doesn't, because daepilot starts Claude Code without the user's and the project's settings. The task then uses whatever other login there is, or fails. Check this before company documents go in.

## When the app is closed or the computer is off

- A task goes on when the app is closed, and the app finds it again with `daepilot.task(id)`, or in `daepilot.tasks()`, which lists its tasks with their answers. So save the `id` when the task starts. Rely on that only for work that needs no approval: a question for approval, also one in the daemon's own dialog, ends as a no once the app has had no connection for about 30 seconds.
- When the computer goes off, or the daemon stops or crashes, running and waiting tasks fail (`interrupted`). They can't be continued, only started again. This also happens when the user stops daepilot, so an app that starts them again by itself first waits until `daepilot.state` is `connected`.
- The SDK reconnects by itself after a restart, a crash or an update. An app calls `connect` again only after the state `ended` (`onState`), and only when the user wants something.
- An update never cuts a task off. The daemon doesn't update itself: an app brings a newer one, which takes over once nothing runs, and until then the old one works on for all apps.
- To start new work *by itself* while the app is closed, an app needs an extension, which the user allows in a dialog of its own. After a restart it runs once the user has logged in. A paired phone can also give new work while the app on the computer is closed. Nothing runs while the computer is off.

## Where it runs

- Windows, macOS and Linux computers. On Linux the dialogs need a screen and `zenity` or `kdialog`. Without them every question counts as a no, so a server without a screen doesn't work.
- There is an SDK for TypeScript (Node) and a client for Rust. For other languages there is none; one would have to speak the protocol in `docs/protocol.md`.
- A web page that isn't paired (see Phones) can't connect to the daemon, or any site could use the AI of whoever visits it. For a page on the same computer, a small server there talks to the daemon, and the page talks to that server. In Electron only the main process connects, and it returns errors as values, because a thrown one loses its `kind` on the way to the window.
- An app that runs from `node_modules` finds daepilot's program by itself. For one you built from source, `DAEPILOT_BIN` says where it is. A packed app ships the program beside it and passes its path to `connect` as `program`; in Electron it must lie outside `app.asar`, for example through `extraResources`. The guide has code for this under "Shipping it". Electron needs a version with Node 22 or newer inside: in 33 the SDK fails with "WebSocket is not defined", 39 works. Turn its fuse `RunAsNode` off, or any script can run as that app. A packed Electron app works on Linux (tried with a scripted agent); on Windows only the installer was built, and macOS wasn't tried.

## Phones

- An app on the computer with the `remote` grant makes an invitation (good once, for 5 minutes), and the phone pairs with it. A web page can pair in the same way. Either way the work is done on that computer.
- Three ways to reach it: Tailscale, the same network (`lan`), a relay server (`relay`). There is no public relay; you run your own. An `https` page can only use a relay. Don't use `lan` for a web page: it comes over plain `http`, and anyone in that network could take over the pairing. `lan` is for apps installed on the phone.
- A phone can never do more than its app was allowed, and gets only the grants named in its invitation. To answer approvals, both the app and the invitation need `process`, which also lets the phone run any program.
- According to the guide, React Native was tested only in its JavaScript engine, not yet as an app on a phone.
