# 7. Grow and ship

Widen after the full loop has worked with real data. At this point it helps to compare with the official documentation of commercial products that do the same job. That is a good way to fill in missing features. It is not a way to decide what to build.

Before you give it to other people:
- **Their computers need a coding agent, too.** It has to be installed and logged in, with a paid plan or API billing. Without it, what the AI does stops. The connect screen shows how to install one, but also say this up front in whatever text introduces the app.
- **Read the original terms again that day.** The usage limit belongs to the user, and terms change. What follows is from Claude Code's [official documentation](https://code.claude.com/docs/en/legal-and-compliance), read on 2026-12-28, and it is not legal advice. The terms of Codex and other agents have not been read yet.
  - To run Claude Code inside a product: agree to the Commercial Terms. Don't modify Claude Code, and don't block the login methods built into it. The people who receive the app use **their own account or their own API key** and pay for it themselves. Don't pay for them, and don't resell.
  - Don't use the names Claude Code or Anthropic in the app's name or logo. Saying in plain text that it "uses Claude Code" is fine.
  - **Unresolved:** the same document says that developers who build products should use an API key, and it forbids sending requests through a subscription plan on users' behalf. It also says that this doesn't stop an end user from logging in to the unmodified Claude Code with their own subscription. daepilot runs the unmodified Claude Code on the user's own login, and there is no confirmed answer as to which side this falls on. Anthropic says it may block this without notice.
  - So before giving the app to other people, stop, tell the user the above, and have them ask Anthropic and decide. Write the answer in `product.md`.
- **Say that daepilot is installed separately and stays.** It is installed in `~/.daepilot` when the app first connects, and it stays after the app is removed (because other apps use it too). To remove it, run `daepilot uninstall`, found in `~/.daepilot/bin`. The conversation records of jobs given to Claude Code stay separately in `~/.claude/projects`. Write this in the app's instructions.
- Write inside the app what goes to the AI company. Don't write "everything is processed on your computer".
- If you included a font, check that its license file (`fonts/LICENSE.txt`) went into the app with it. The starter and the parts are MIT. Put the text of this skill repository's `LICENSE` into the app, too. The license of the app itself is for the person who made it to decide.
- If it goes to many people, it needs signing and a way to get new versions. Nothing is ready for that yet, so settle it then. Don't change the app's identity (`appId`, app name, install folder). If you do, the app can't find its data and has to ask for consent again.
- Follow "Shipping it" in daepilot's `docs/guide.md`. Check the license of the daepilot you ship inside the app at that time, too.
