# 3. Onboarding: connecting to daepilot

Every product on daepilot starts with connecting. Someone who gets stuck here sees none of the rest. So build this before any other screen.

Onboarding ends with **the first result**, not with "Connected". As soon as the app is connected, do one run of the job you confirmed in step 2 and show it. That is also when you find out whether the login really works.

## Use the same screen

The connect screen is **the same in every daepilot app.** Many apps use the same daepilot, so someone who has seen it once knows right away what the next app is asking. Don't draw a new one. Use the one in `assets/starter/` as it is.

- Change only `app.ts` to suit the product: the name, the language, and one line on what leaves this computer. Make that line true. The screen has words in English and Korean; for another language, `assets/starter/README.md` says where to add them.
- **It is as short as "Sign in with Google".** On a small card: one line of title, one button, one line of small text, and no more. Don't add explanations, lists or a progress display. The product shows what the app does, not the connect screen.
- `connect-screen.ts` is a self-contained part called `<daepilot-connect>`. Put it in any UI framework and the styles don't mix. Give it the current step as `step` and it draws that step. It fires the events `connect` and `cancel`.
- If something is wrong with its words or its look, don't fix it in one app only. Tell the user to report it as an [issue](https://github.com/daepilot/daepilot_skill/issues). A fix goes into apps made after the skill is updated. The connect screen is copied into each app, so apps already made don't change by themselves. In those apps, replace `connect-screen.ts`, `steps.ts` and `onboard.ts` with the new ones, and carry over the words of any language you added to `steps.ts`. It is MIT, so if the user insists on changing it, don't stop them. Even then, keep the line that says what leaves the computer, and keep the app from asking again by itself after a refusal.

## Where each app form opens it

| Form | What starts it |
|---|---|
| Browser page | `serve.ts` |
| Desktop app | `desktop/`. Start it with `npm run desktop`. The setup is in `assets/starter/README.md` |
| Command-line tool | Show the same words as text, the way `probe.ts` does. There is no screen |
| Anything else | Write a new shell that calls `session.ts` and passes `step` to the screen |

Delete the files for the forms you don't use. If you changed the shape of the answer or the job in step 2, this is where you match the words in `page.ts` and `index.html`, and the scripted answers in `desktop/check.mjs`.

## The order

`session.ts` carries the app from connecting to the first result. `onboard.ts` works out which of the steps below the user is at, and `steps.ts` gives the words to show.

| Step | When | What to show |
|---|---|---|
| `intro` | At the start | Button: "Continue with daepilot". Small text: what goes to the AI company |
| `connecting` | The button was pressed | That it is connecting |
| `asking` | The consent dialog is up | That they should choose "Yes" in that dialog. "Cancel" |
| `denied` | They refused | Trying again, only by a button. The app never asks again by itself |
| `install` | There is no coding agent | A button to the official install guide. That it can't be used on the free plan |
| `unfit` | There is one, but it can't be given this job | Same as above |
| `login` | Not logged in | That they should log in from a terminal |
| `loose` | The only agents there can't keep to every restriction | That fact, and a choice. Choosing brings up the consent dialog once more |
| `ready` | Connected | Straight on to the first result |
| `failed` | daepilot couldn't be started, and the like | The reason, and "Try again" |

## Guide installing and logging in, and only watch

- **Don't build a Claude login into the app.** That means no login window, no "Log in with Claude" button, and no field that takes a token. Claude Code's official documentation (`https://code.claude.com/docs/en/legal-and-compliance`, read 2026-12-27) forbids other people's apps from including a Claude login, and from collecting or relaying login credentials. It doesn't stop the user from logging in directly to the unmodified Claude Code. If the app is for other people, there are more open questions (the terms in `steps/7-ship.md`).
- Don't install it for them either. Open the official guide.
- `watch` only checks whether it is done. When the user finishes outside the app and comes back, the app has already moved on by itself. The daemon looks again every 20 seconds, so it can be late by that much. Keep a small "Check again" for when the watching has been cut off.
- Claude Code needs a paid plan or a Console account. The screen says only that the free plan won't do; say the rest in the text that introduces the app.

## Keep to these

- **Connect when the user has pressed "Continue with daepilot".** If the app connects as soon as it opens, the consent dialog appears before they have even read what the app is. If they refuse, you have to win them over again.
- **If there is an agent that works, don't make them choose.** Use it, and put changing it in the settings.
- **Don't show this again to someone who has connected once.** But if `agent_login`, `agent_missing`, `unauthorized` or the like arrives during a job, go back to the step that `back(error)` gives.
- **It is good to have something to see before connecting, too.** Showing one result made from sample data that is fine to show gives people a reason to allow the app. Say that it is a sample.
- When an agent's `loggedIn` is `null`, there is no way to know whether it is logged in. Don't block it. Let them try it.

## Is it done?

`onboard.test.ts` goes through every step with the real daemon. Once it is in the product's window, use `startTestDaemon` to click through the same steps on the screen, one by one (on the desktop, `npm run desktop:check` is an example of this): nothing is asked before the click, two clicks count as one, cancelling, trying again after a refusal, no agent, not logged in, moving on by itself after installing and logging in, choosing, the first result.
