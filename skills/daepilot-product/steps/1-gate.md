# 1. Gate: before you build

There are three things to settle: **the PRD**, **the AI's job** and **the app form**. Write the last two under "1. Gate" in `product.md`. Don't write code yet.

The person using this skill is the one **making** the app. Don't ask who will use it later, why they are making it, whether something like it exists, or what is installed on the computers of the people who will use it. What comes up when the app goes to other people is covered in `steps/8-ship.md`.

## The PRD

A PRD written without knowing daepilot easily asks for what can't be done, and it is cheaper to find that here than after the screens. **Load the `daepilot-prd` skill** (or read `../daepilot-prd/SKILL.md`, next to this skill's folder). It leaves an agreed `prd.md` in the product's folder.

| What there is | What to do |
|---|---|
| A PRD, a spec, a list of features | Have it checked there first. Don't build from the original |
| Several features and no PRD in sight | Ask whether they have one, offer to write it together if not, and end your turn. Don't write a draft on your own |
| One job, and everything that matters is said | The five-line form. Show it and go on to step 2 in the same turn |
| You can't see the AI's job | Ask that first, as below. The PRD comes after the answer |

However many features it has, steps 2 to 6 are for **the first one**. The others wait for step 7.

## The AI's job

If you built this app the ordinary way, **where would you call an AI API?** daepilot takes that place. Once it does, this skill has done what it is for. Write what goes in and what comes out, in one sentence. For what goes in, look at **the shape in which it reaches the person**, not only at the word in the request. Someone who says "receipt text" usually has paper receipts and photos of them. If that shape isn't in the request, take it in from the start, or say in one line that you left it out.

| What you wrote | Verdict |
|---|---|
| "Put in a receipt PDF, get the date, amount and vendor" | Works |
| "The translation app I use now calls the OpenAI API" | Works. Make a new app that does that translation. Don't change the app in use now |
| "Manages things smartly with AI" | Still blank. It doesn't say what goes in or what comes out |
| "Shows bookings on a calendar" | Not something the AI does. It can go in the app, but you can't write it down as the AI's job |
| "Our server reads every customer's messages" | Not possible with daepilot. It runs only on the computer where the app is used, with the coding agent of that computer's owner. Say so, and recommend an AI API |

If there are several such places, start with the one that best represents the app and write the rest down.

## App form

Read `references/forms.md` and recommend one. Give the reason in one line. Don't write desktop or web out of habit. If the user has decided on a form, go with it. If it can't work, say so once only. "Can it be a web app?" is a question, not a decision, so answer it and make a recommendation.

## Once filled in

| State | What to do |
|---|---|
| The AI's job is in the request, and the PRD needs no answer | Go to step 2 without asking. In two or three lines, tell the user the form you recommend and what you assumed (including values that change the result, such as the direction of a translation). If there is no real data, ask for it in the same message |
| You can't see the AI's job | Come up with candidates and have the user choose **once** |
| They chose, or the AI's job is clear and they told you not to ask | Ask nothing more. Settle whatever is open the way you would recommend, and write it under "What I assumed" |
| They want it built with no job for the AI | Say that daepilot isn't needed, and end this skill. If they like, build it as a regular app |

- "You decide" and "report later" are permission for small decisions. If you can't see the AI's job, have the user choose once even if they said this.
- "Like a commercial app" and "packed with features" are about the final size. The order stays the same, and you widen in step 7.

## How to offer a choice

Don't make the user write out an answer. Use the question tool (AskUserQuestion) to ask one question with three or four options. If you don't have the tool, write the options as a numbered list.

- Write only a sentence or two before the question. Put the app form you recommend there, in a few words ("I'll make it an app you install on Windows").
- **"What should the AI do?"** The options are two or three candidates that are likely for that app. The label is the job, and the description is **what goes in and what comes out**. Put the one you recommend first and add "(Recommended)". The last option is "A regular app without AI". If they pick it, write down that daepilot isn't used.
- Pick candidates that need an AI: reading text, photos or documents that all differ from one another, writing, or picking things out of a large amount. Code does calculation, sorting and notifications.
- Ask "Where should it run?" only when the AI's job is clear and the form could really go more than one way. If both are blank, ask only about the AI's job and use the form you recommend.
