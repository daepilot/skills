---
name: daepilot-product
description: Plan, build and check products that run on daepilot, the daemon and SDK that let an app use the coding agent already installed on the user's computer. Always use it, whatever language the request is in, when the user wants to make an app, MVP, tool or service with daepilot, is looking for something to build with daepilot, wants an app that does, without an API, a job an AI API used to do, or asks whether the app they made is useful or slop. Also use it for "an app that runs on my Claude Code" and for building with "@daepilot/sdk". Do not use it to explain what daepilot is (daepilot-context does that), or to change the daepilot daemon or SDK itself.
---

# Building a product on daepilot

**First load the `daepilot-context` skill**, unless this conversation already has it. It says what daepilot is, what it can do and what it can't, and everything here builds on that. If you can't call it as a skill, read `../daepilot-context/SKILL.md`, next to this skill's folder.

daepilot takes the place **where an app would call an AI API**. This skill is for someone making such an app **from scratch**. If they already have an app that uses an AI API, leave that app as it is and make a new app that does the same job.

Writing code is cheap. Going a long way in the wrong direction is expensive. If you pile up screens and features before seeing what the AI produces, you get an app that passes every test and is no use to anyone. So settle on one job for the AI, look at a real result first, and then widen.

## Before you start

daepilot is still in development. You can do the Gate without it, but from step 2 on you need the daepilot program and the SDK. Once past the Gate, check whether they are there and write the answer in `product.md`. `assets/starter/README.md` says how to get them. If you can't get them, do only the Gate, and tell the user that everything after it needs daepilot. Do not install another package with a similar name instead.

## Where you are

Two files stay in the product's folder: `prd.md` says **what** to build, `product.md` says **how far** you are. If there is a `product.md`, read both first and carry on from there. If not, copy `assets/product.md` to start one. The conversation disappears, but these files stay. Write the result in `product.md` each time a step ends.

## Steps

Read only the file for the current step. Do not open the next file until the "Move on when" condition is written down as met in `product.md`, unless the current one sends you there for something.

**Steps 2 and 5 end with a message to the user, and your turn ends with it**, as does step 1 when the PRD needs an answer. Their condition is the user's answer, which you can't write down for them. Don't read on or build on in the same turn, not even when the order is complete and you could finish the whole app in one go. The first real result is where people notice what they forgot to say, such as two rules that contradict each other. Before the screens that is one line in the prompt; after the installer everything is made again. If the user said to finish without asking, go on, and put the open answer at the top of the report.

| Step | File | Move on when |
|---|---|---|
| 1. Gate | `steps/1-gate.md` | There is a `prd.md` with nothing in it that daepilot can't do. One job for the AI and the app form are settled. If the job can't be seen in the request, have the user choose, once only |
| 2. Probe | `steps/2-probe.md` | The user has seen the real AI's result on real data and said to go with it |
| 3. Onboarding | `steps/3-connect.md` | The app gets through every step of connecting and on to the first result |
| 4. Structure, then one full loop | `steps/4-structure.md`, then `steps/4-loop.md` | Every feature in `prd.md` fits the structure without converting saved data. The job works in the app from start to finish |
| 5. Screens | `steps/5-design.md` | Done together with 4, so read both files. You looked at the screens of three real products and settled the layout from them, put in real results, polished with unslop (if it isn't there, write that down), and the user has seen it |
| 6. Check and report | `steps/6-check.md` | You made something people can receive and use, such as an installer, and the user has done one full loop with real data |
| 7. Grow | `steps/7-grow.md` | Every feature in `prd.md` was seen working in the app, or taken out with the user's yes |
| 8. Ship | `steps/8-ship.md` | Only when other people get the app |

To judge whether a finished app is useful, read only 1 and 6.

## When you need them

- `references/forms.md`: when choosing the app form
- `references/jobs.md`: when choosing the kind of task to give daepilot
- `references/traps.md`: before you handle the AI's answers, personal data, input fields, money, dates, saving, Electron or tests
- `assets/starter/`: the starter, with the connect screen, the Probe and tests. It runs on the command line, in a browser, and on the desktop (up to a Windows installer). The connect screen is the same in every daepilot app
- daepilot's `docs/guide.md`: the reference for using the SDK. Where it differs from what is written here, the guide is right. If you can't see it, write down that you didn't

## Always

- Write what you assumed in `product.md`, and put it near the top when you report. If the user asked something, that answer comes first.
- Make small decisions yourself. The user decides the AI's job. Ask one thing at a time.
- Talk to the user, write `product.md`, and write the app's own text in the user's language, whatever language these files are in. Keep the headings of `product.md` as they are, because the steps refer to them.
