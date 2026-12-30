---
name: daepilot-prd
description: Write or check the PRD (requirements, spec, plan) of an app that runs on daepilot, so that nothing in it contradicts what daepilot can do. Use it, in any language, when the user wants a PRD or spec for a daepilot app, brings one and wants it built with daepilot, asks whether a plan would work with daepilot, or has an idea for such an app with several features and nothing written down. daepilot-product uses it before building. Not for products that have nothing to do with daepilot, and not for building, which is daepilot-product.
---

# The PRD of a daepilot app

**First load the `daepilot-context` skill**, unless this conversation already has it. If you can't call it as a skill, read `../daepilot-context/SKILL.md`, next to this skill's folder.

Someone who doesn't know daepilot well writes a PRD that promises things it can't do: answers from a server for every visitor, work while the computer is off, nothing sent anywhere. Each line sounds fine alone, and the contradiction shows up only once the screens are built. So the PRD is checked against daepilot's facts first, and built from after that.

What comes out is one file, `prd.md`, that the user has agreed to. Don't write app code here.

## Which way in

| What they have | What to do |
|---|---|
| A PRD, a spec, notes, a list of features | **Check** it |
| An idea with several features, or with something open that changes what gets built, and no PRD in sight | **Ask** whether they have a PRD or notes, and offer to write one together if not. End the turn. Then **check** what they bring, or **write** it with them |
| One small job, with everything that matters already said | The short form in `assets/prd.md`, five lines. Show it and go on without waiting if building comes next |
| They said they don't want a PRD, or that you should decide | Don't offer it again. Write the short form for yourself, with what you assumed |

## For both

1. **Facts are yours to find, decisions are theirs.** Never ask what daepilot can do, or anything the files they gave you already answer.
2. **daepilot's facts don't bend.** Where a requirement and a fact collide, the requirement changes, or daepilot isn't the tool. Don't reword the line until the problem can't be seen.
3. **Assume nothing in silence.** Fill a blank with the sensible default and write "(assumed)" next to it. Ask only when the answer changes what gets built and no default is safe.
4. **Ask at most three questions at a time**, the ones whose wrong answer would cost the most first. Where there is a sensible answer, recommend it. What only they can know, such as how they do it today, gets no recommendation, only an example of what you mean.

## Write

The person knows what is tedious, what they do about it today, and what they would open the app for. You know daepilot. Neither can write this alone. A finished draft made from three sentences looks like a plan, but most of it is your guesses, and people correct a guess only when they notice it.

1. **Wait for their yes** to writing it together. An idea isn't a request for a finished PRD.
2. **Ask before you write.** Begin with what the rest hangs on: what they do today and where it gets tedious, what they want to have in front of them when it works, and which part they would use first. If you can't see what the AI is to do, offer three or four candidates, each with what goes in and what comes out.
3. After each answer say in a line or two what is settled now, and ask what that opened. Correct in the same message what daepilot can't do. Stop asking when nothing open would change the first feature. That is usually two or three rounds. Later features need only a line.
4. Fill in `assets/prd.md` from their answers, in their words where you can. Don't hand over an empty form. Put it through `references/fit.md`, because it can still be wrong in the same ways.
5. Show it, with what you assumed in one list next to it, not only inside the file. If that list is longer than a handful, you stopped asking too early.
6. **Ask for their yes to the PRD, and for nothing else in that message.** With a second request beside it, an answer to one is taken for an answer to both. End the turn.

## Check

1. Read all of it, attachments too. **Leave their file as it is.** The agreed version goes into `prd.md` in the product's own folder, not next to theirs: on Windows and macOS `PRD.md` and `prd.md` are the same file, and yours would replace it.
2. Go through it four times, looking for one thing each time:
   - **Can't:** what daepilot doesn't do. Put the questions in `references/fit.md` to every line, also to the lines about cost, speed, privacy and who it is for. That is where most of it hides.
   - **Contradictions:** two lines that can't both be true. Quote both.
   - **Blanks** whose answer changes what gets built. "Fast" and "accurate" are blanks if anyone will judge the app by them. So are the two ends of every road: follow each thing the app works on from where it is now to where it ends up. "Customers' files come in" and "it is submitted" don't say how. By hand, as a file, or over a connection that really exists?
   - **The bet:** what has to be true for the app to be worth anything, nearly always how well the AI does its job. Say what small test would show it.
3. Report in this order. If the core can't be done, say so in the first sentence. Otherwise begin with how many things have to change.
   - One table: what the PRD says (quoted), why it doesn't work, what you would write instead. Can't first, then contradictions, then blanks. Put lines with the same cause in one row.
   - What you corrected without asking, in one line.
   - What holds up, in one line.
   - Only what doesn't work as written, contradicts something, or stops the first feature belongs in the table. What you would merely do differently, or a feature you would add, is at most one line below it. If the table stays empty, say the PRD is sound and leave it at that.
   - The questions, each with a recommended answer, worded so that "yes" accepts all of them.
4. **End the turn** if anything needs their decision. Then write `prd.md`, with what changed from the original at the end.

If the core can't be done with daepilot, offer the nearest version that can, and an AI API for the version they wrote. It is their choice. Don't turn it into another product without saying so.

## How long

As short as the app allows. One job: five lines. Several features: about a page. If it gets longer, the later features need only a line each until their turn comes, or it is more than one product. Leave out sections that would be empty.

For each feature write what the person does and what they get, whether **the AI or ordinary code** does it, and **done when**, as something that can be seen. Put them in order so that the first alone is already a useful app.

## Finished when

- The AI's job is one sentence: what goes in, what comes out.
- No line fails `references/fit.md`, and no two lines contradict each other.
- Nothing open blocks the first feature.
- Read it once as someone who has only this file. What would they have to guess? Settle it or mark it.
- The user said yes to the PRD itself, or told you not to ask. An answer about something else, or a "go on" that could mean two things, isn't that yes. Ask which one they mean.

## Afterwards

How good and how fast the AI is stays a guess until it has been tried on real data. So don't write a percentage or a number of seconds that nobody measured. Write "to be measured". When the result is in (step 2 of `daepilot-product`), correct the PRD and say what changed. It is a working document, not a contract.

To build it, go on with `daepilot-product`, with `prd.md` in the product's folder. If they only wanted the PRD, stop here.

Talk to the user and write `prd.md` in the user's language. Where these methods come from is in `references/sources.md`; you don't need it for the work.
