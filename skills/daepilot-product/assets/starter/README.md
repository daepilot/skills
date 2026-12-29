A starter that goes from connecting to the first result. Its example job is "find what was agreed but isn't done yet", in two forms: paste a text (`text.ts`) or read a folder (`folder.ts`). `text.ts` is switched on.

It needs Node 22.18 or newer. daepilot isn't on npm yet (checked 2026-12-28), so clone the [daepilot repository](https://github.com/daepilot/daepilot) and build it, with Rust. What the starter uses, and the guide (`docs/guide.md`), are only on the `dev/next` branch so far.

    git clone -b dev/next https://github.com/daepilot/daepilot && cd daepilot
    cargo build && npm --prefix sdk install && npm --prefix sdk run build

Then, in this folder:

    npm install <daepilot folder>/sdk
    export DAEPILOT_BIN=<full path of the daepilot folder>/target/debug/daepilot
    npm test                      # a scripted agent. Uses nothing of the plan
    npm run probe -- <text file>  # the real agent on this computer. Counts toward the user's plan, and sends the text to the AI company
    npm start                     # the same in a browser, from the connect screen to the first result

After `cargo build --release` it is `release` instead of `debug`. In PowerShell: `$env:DAEPILOT_BIN = "...\daepilot.exe"`.

- `app.ts`: the app's name, its language, and one line on what leaves the computer. The connect screen shows them.
- `onboard.ts`, `steps.ts`, `connect-screen.ts`: the steps of connecting, their words, their screen. Every daepilot app uses the same screen (`steps/3-connect.md` says why). It speaks English and Korean; for another language add its words to `steps.ts` and its lines to `desktop/installer.nsi`.
- `session.ts`: goes from connecting to the first result, the same in every shell.
- `page.ts`, `index.html`: what is inside the window. `serve.ts` opens it in a browser, `desktop/` in a desktop window.
- `job.ts`: one line that picks one of the two examples, and the shape of the answer. If you switch to `folder.ts`, give `probe` and `start` a `-- <folder>`, and change "your text" in `app.ts` to "what it reads".
- `text.ts`, `folder.ts`: the prompt, the grants, the check against the source. Change the one you use and delete the other with its test. Keep `check` (is the evidence in the source?) and, in `folder.ts`, `unread` (files it skipped). If the answer has no line to quote, make `check` a comparison that fits the job: for a translation, missing lines and changed numbers. Don't drop doubtful lines; leave them in place with a `doubt`.

## Desktop app

If it will only run in a browser, delete `desktop/` and its three lines in `package.json`.

    npm install -D electron electron-builder esbuild playwright-core
    npm run desktop             # opens it in a window
    npm run desktop:check       # clicks through the connect steps in the real window. Scripted agent, uses nothing of the plan
    npm run installer           # release/<id>-setup-<version>.exe

- `installer` needs `DAEPILOT_BIN` to be `daepilot.exe` for Windows, and `makensis` (`apt-get install nsis` on Ubuntu, nsis.sourceforge.io on Windows). It works on Linux too. Compressing takes a few minutes, so run it in the background. For a quick look: `node desktop/build.mjs win --fast`.
- On Linux, build daepilot for Windows with `cargo build --release --target x86_64-pc-windows-gnu` (needs mingw-w64).
- The icon is a 256×256 `icon.png`. Without one the app gets Electron's default icon.
- `id` and `name` in `app.ts` name the install folder and the data folder. Don't change them once someone else has the app.
- `.css` files in this folder and `fonts/` are packed too. Copy those of `daepilot-design` here.
