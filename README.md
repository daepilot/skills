# Skills for daepilot

[daepilot](https://github.com/daepilot/daepilot) lets an app use the coding agent (Claude Code and others) that is already installed on the user's computer, with their consent. It stands in for the place where the app would call an AI API, so there is no API key. This repository has four Claude Code skills for understanding daepilot and building apps on it.

| Skill | What it does |
|---|---|
| [daepilot-context](skills/daepilot-context/) | Teaches Claude what daepilot is, what it can do and what it can't, so that it doesn't guess when the word comes up. Works on its own, and the PRD and product skills load it first |
| [daepilot-prd](skills/daepilot-prd/) | Writes the PRD of an app on daepilot, or checks one you have for things daepilot can't do, contradictions and blanks. The [sources](skills/daepilot-prd/references/sources.md) of its method are listed |
| [daepilot-product](skills/daepilot-product/) | Builds an app from the PRD: settles the AI's job and the form of the app, tries the job with the real agent, then the connect screen, the layout, the checks and the installer |
| [daepilot-design](skills/daepilot-design/) | A gray palette with small state colors, sizes for type and spacing, parts and a checker. Also works without daepilot |

## Install

```sh
claude plugin marketplace add daepilot/skills
claude plugin install daepilot@daepilot
```

Then tell Claude Code what you want, for example: "I want to build an app with daepilot that turns receipts into a spreadsheet."

To update: `claude plugin marketplace update daepilot && claude plugin update daepilot@daepilot`

## Good to know

- daepilot and these skills are still in development. To run the code of an app you have to build daepilot yourself, from its `dev/next` branch (Rust, Node 22.18 or newer).
- The skills are written in English and talk to you in your language. The connect screen comes in English and Korean.
- An app installed with the Windows installer has been run on one real Windows computer, from connecting to the first result. There is no code signing and no automatic update.
- **Whether you may give others an app built this way is an open question.** The official Claude Code documentation forbids routing requests through subscription plans on behalf of users, and says that this can be enforced without notice. See [7-ship.md](skills/daepilot-product/steps/7-ship.md).
- An app's AI work counts toward the usage limit of whoever runs it (with an API key, it costs money), and what the agent reads goes to its AI company.
- Read-only work in a folder can be done with Claude Code but not with Codex. Text in, answer out works with both.

## Tests

```sh
node --test skills/daepilot-design/scripts/check.test.mjs
```

For the tests of the starter code see [starter/README.md](skills/daepilot-product/assets/starter/README.md).

## License

[MIT](LICENSE), for the skills and for the starter code and parts in them. You may put them into your own app and sell it; include the text of `LICENSE` with the app. daepilot itself has no license yet.

One thing here is by others: the font in `skills/daepilot-design/assets/fonts` is [Pretendard](https://github.com/orioncactus/pretendard) under OFL-1.1 (`LICENSE.txt` in the same folder).

## Problems

Please open an [issue](https://github.com/daepilot/skills/issues).
