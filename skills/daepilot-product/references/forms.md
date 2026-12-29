# Choosing the app form

Choose by asking **"Where does the work happen?"** The farther the app is from the files and programs it needs, the more trouble it is to use. Don't choose a form because you are used to building it.

| Where the work happens | Form | Starter |
|---|---|---|
| Already inside Claude Code or Codex | **Not an app.** A skill or a command is enough. Say that daepilot isn't needed either | None |
| In a terminal | Command-line tool | `probe.ts` is one |
| On a computer that has Node, when a single window is enough | Page opened in the browser | `serve.ts` |
| On a computer, going back and forth between files and other programs. Or an app that people should only have to download and install | Installed desktop app | `desktop/` |
| Inside an editor the user already works in | Extension for that editor | None |

The two below don't stand alone. Add them to one of the forms above.

| Where | What to add | Where to look |
|---|---|---|
| When nobody is watching (at a set time, when a file appears) | daepilot extension | "An extension" in `guide.md` |
| Away from the computer, on a phone | Phone connection | "The app on a phone" in `guide.md`, and `examples/phone` |

- **If the work happens almost only on a phone**, daepilot is a poor fit, because the phone connects to a computer that has to be on. If the user still wants it built, recommend a desktop app and say that it will be an app used on the computer.
- **Choose only one.** Additions come after one full loop works.
- If two forms are close, take the one with less to install. But if the computer that will run the app has no Node, the command line and the browser won't work. If you don't know, recommend desktop and write down that it is an assumption.
- **A web service that anyone with the address can open won't work.** daepilot uses the AI on the computer of the person using the app. The daemon refuses calls that come from someone else's website. If the user wants a web service, say why it can't be done and recommend a form that fits. If it really has to be on the web, it isn't something to build with daepilot.

## What to watch for in each form

| Form | Watch for | Checked with this skill |
|---|---|---|
| Command-line tool | The consent dialog shows the path of Node, not of the app. daepilot recognizes an app by the path of its program, so it can't tell the app from another script that runs on the same Node. Not suited to an app you give to others | On Linux |
| Browser page | Consent is by the path of Node, as with a command-line tool. Listen only on `127.0.0.1` and check Host and Origin. Without that, any site can use the user's AI | On Linux |
| Desktop app | The installer is about 110 MB. If it isn't signed, Windows warns the first time. If the install location changes, the user is asked for consent again | The window and the packaged app, on Linux. The Windows installer has only been built |
| Editor extension | Consent is remembered by the path of the program. Inside an editor, other extensions may have the same path, so check that first | Not tried |
| daepilot extension | It stops when the computer is off. It needs Node on the user's computer, or it has to be bundled into a program that runs by itself | Not tried with this skill |
| Phone | There is no public relay server. It needs Tailscale, the same network, or a relay you run yourself, and the computer has to be on | Not tried with this skill |
