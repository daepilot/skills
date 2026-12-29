# 2. Probe: before the screens

A product's value usually hangs on one result that the AI gives. This is where you learn whether the answers are good enough with daepilot in the AI API's place, and how long they take. Look at that first, with no screens.

1. Choose the kind of task. Use the weakest permission that works. Read `references/jobs.md` for the details.

   | Job | Kind |
   |---|---|
   | Read text you are given and turn it into data | Answer only |
   | Read the files in a folder and find things | Folder + `readOnly` |
   | Get something only a command can produce, such as commit history | The app gets it itself and uses "answer only" (`readOnly` can't run commands) |
   | Change files or run commands | Folder + approval |
   | Work even while the app is closed | A daepilot extension (a small program that daepilot keeps running after the app is closed) |
   | Watch it and give it work while away from the computer | A phone connection |

2. Copy `assets/starter/` into a new folder and change it to this product's job. Whatever the app form, everything up to here is the same. It has two examples, and one line in `job.ts` picks between them.
   - `text.ts`: takes text and returns an answer. Jobs that replace an AI API are mostly this.
   - `folder.ts`: reads the files in a folder.

   In this step, change `app.ts`, the example you picked and its test, and the lines in `probe.ts` that print. Delete the example you don't use. If you changed the shape of the answer, change `job.ts` too. `page.ts`, `index.html` and `desktop/check.mjs` still have the example's words in them ("Find to-dos"), so don't show the user `npm start` until you have matched them to the product in step 3. If the job changes files or runs while the app is closed, take only the onboarding and the tests for the usage limit and for stopping, and write the rest yourself. If the job used to run on an AI API, first look at "Coming from an AI API" in `references/jobs.md` for anything that doesn't carry over as it is.
3. Run it with `probe.ts` on **the real AI and real data**. Made-up samples can't tell you whether the core works. First check that the data you received has the real work in it. Its content goes to the AI company's servers and counts against the usage limit, so tell the user beforehand. If it contains a customer's code or someone else's personal information, ask whether it may be sent. If the app collects the material and sends it, also make a way to preview the text that will be sent.
4. Show the result as it is. If the job was done by hand or with an AI API before, put that output next to it. There is one thing to ask: "Shall we go with this?" Write the answer in `product.md`. If you assumed the app form at the Gate, add "This is what I'm going with. Tell me if it's wrong." Don't add another question. **Then end your turn**: step 3 begins with the user's answer.

5. **If anything was wrong, settle how the app will notice it, and try that on the same data.** It has to be something code can compare, such as whether the text is in the source or whether the total adds up. Asking the AI whether it is sure is not evidence. Write down the mistakes it can't notice, too. Otherwise you will later draw a screen that says "3 to check", which looks convincing and is false.

If the user says no, change the AI's job or drop the idea. Dropping it here is not a failure. It is what this step is for.

## When you can't run it here

If there is no real data, ask for it in the first message of this step. If there is output from doing the job by hand or with another AI, ask for that too and compare. Tell the user that the data goes to the AI company. Do what follows when you can't get the data, when no coding agent is logged in on this computer, or when there is no screen on which to click the consent dialog. Don't go on to step 3 because the tests with the scripted agent passed. You still don't know whether the core works. Hand over what suits the place where it will run, and **stop there.**

**If only the consent dialog can't be clicked here but `claude` is logged in**, you can still see how good the answers are. Give the real AI the same system, prompt and schema without daepilot, from an empty folder:

    claude -p --tools "" --setting-sources "" --system-prompt "<system>" --json-schema '<schema>' --output-format json < prompt.txt

It counts toward the plan and goes to the AI company like the Probe itself, so the same care with the data holds. Say in the report that the answers were tried this way and that the way through daepilot was not. Samples you made up, messy on purpose, are good for finding what breaks. Show their result and ask the user to paste a few real pieces into the conversation; the answer to "Shall we go with this?" needs those. Then you need no window and no installer in this step. Make one only if the user would rather not hand the data over here.

| Where it will run | What to hand over |
|---|---|
| A computer with Node | The command `npm run probe` |
| A computer without Node | An installer. `npm run installer` makes one with daepilot inside, so the computer that receives it needs only Claude Code. Tell the user that it has not yet been installed on real Windows, and that a warning may appear because it isn't signed. If it goes to someone who isn't in the same home or office as the user, look at the terms in `steps/7-ship.md` first. The screen can simply list the results. In this case, match `page.ts` to the product too |
| Neither works | Get a few pieces of real data and have someone who can run it do so. First ask whether you may have them |

Don't hand over a command for a computer without Node. The person gets stuck there.
