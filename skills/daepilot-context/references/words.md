# Words

What words in a conversation or in code mean in daepilot. Checked 2026-12-29.

| Word | Meaning |
|---|---|
| daemon | The `daepilot` program in the background. Starts when an app connects, if it isn't running. Its files are in `~/.daepilot` |
| coding agent, agent | A command-line program such as Claude Code or Codex. Not daepilot itself |
| `connect` | An app joins the daemon. The first time, the consent dialog appears. It may be behind other windows: `onAsking` tells the app that the question is up, so that it can say so |
| task, `run` | One prompt handed over. It lives apart from the app's connection and is found again by its `id`. `queued` means it waits for its turn |
| `task.cancel()` | Ends the task itself, as does aborting the `signal` given to `run`. Closing the app or the connection doesn't |
| `continue` | Goes on with the conversation of an earlier task, by its `id`. That task must have succeeded (`done`), and agent and folder stay the same. Without it a task knows nothing of the others |
| `system` | Instructions for the whole conversation, such as tone or house rules. What the user's own CLAUDE.md would say goes here |
| `schema` | Asks for the answer as data of a given shape |
| extension | A small program of the app that the daemon keeps running while the app is closed. Not a browser or editor extension |
| process | A program or terminal that the daemon runs for the app. With `keep` it stays when the app closes. Needs no coding agent |
| device, pairing | Linking a phone to an app on the computer, once |
| relay | A server that passes messages when phone and computer can't meet directly. It can't read them. Not an AI API relay |
| dashboard | A page that shows what is running and, for each app, how many tasks it gave and how long they ran, not tokens or cost. The user can stop a task or remove an app there. It doesn't show prompts or answers |
| `startTestDaemon` | For testing an app: the real daemon with a scripted agent, so nothing of the plan is used |

## Who asks the user

The daemon shows these, not the app, and the app can't press a button for the user. The one exception: an app with the `process` grant gets the approvals itself. It should show them in its own window, but it could also answer without asking, and daepilot can't tell.

| Dialog | When |
|---|---|
| Consent | Once, when an app first connects. Again if it wants more, or if its program is another file. It shows the name the app gives itself and, below that, the path of its program as the operating system reports it, but no signature |
| Loose agent | The first time an app uses an agent that can't be held to every limit. Once per app and agent |
| Approval | When an agent working in a folder wants to change a file, run a command or read outside the folder. Only Claude Code always asks; loose agents do some of this without asking. With `readOnly` it is refused, not asked |
| Others | Installing an extension, turning on access from phones |

The buttons are Yes and No (예, 아니요). A no to an app's consent or to a loose agent fails with `consent_denied`; the app offers a button to ask again. But after three noes to the consent, or one to a loose agent, nobody is asked for five minutes: until then the same call fails at once, and the app should say so.

**What daepilot keeps out:** web pages (refused before any dialog), other users of the computer, and an app that wants more than was allowed. **What it doesn't:** a hostile program that already runs as the same user. The yes is tied to the program's path, so all scripts run by the same Node look the same, and a program replaced in its place isn't asked about again. An Electron app should turn off the fuse `RunAsNode`, which is on by default: with it any script can run as that app.

## Grants: what an app asks for

| Grant | Allows |
|---|---|
| `run` | Give tasks to the coding agent. The default when nothing is named |
| `folder` | Let those tasks work in a folder. **Any** folder the app chooses, not one that the user picked |
| `process` | Run **any** program on the computer, and answer approvals. Only for apps that really need it |
| `extension` | Install extensions. Once installed, one can do anything the user can |
| `remote` | Connect devices such as a phone |

## Easily confused

- **Grants and `readOnly`:** a grant is what the app was allowed when it connected. `readOnly` limits one task. Continue that task without saying it again and the limit is gone.
- **strict and loose:** not how good the agent is, but how far daepilot can hold it to its limits. `no` means it can't do that kind of work. The table by agent is in `limits.md`.
- **Consent and approval:** consent is for an app, approval is for one action an agent wants to take.
