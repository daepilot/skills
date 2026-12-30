# 4. Structure: before the app's code

Do this once the Probe's result has been accepted, because the shape of that answer decides much of the rest. If the user asks for the design before step 3, do it then. Screens are easy to change later. **What people have already saved is not.** So work out the structure for every feature in `prd.md`, and build only what the first one needs.

Write it in `structure.md` in the product's folder, a page at most. For an app with one small job, a few lines are enough: what is kept, and what happens when the window closes in the middle.

1. **What is kept.** List the things the app remembers, what each holds, and how they point to each other. Then take the features one by one and ask what each reads and writes. A feature that can't find what it needs shows the gap. For each thing:
   - Can there be more than one of it, sooner or later? One customer with several jobs, one job paid in parts, one contract in several files.
   - Who is it about, who receives it and who pays? They can be different people, and there can be two of any of them. Keep them apart when `prd.md` has a feature where it matters.
   - What states does it go through, and who moves it on: the person, the AI or the code? What if someone skips one?
   - How is a mistake taken back? People press "done" too early, link two things that don't belong together, enter an amount twice. Decide what can be undone, and what stays in the record as a correction.
   - What must stay as it was when something else changes? What was confirmed or sent keeps everything that was on it, such as prices, names and wording, when the list or the person it came from is changed later. So it holds copies, not only references.
   - Is it worked out from other things? Then don't store it. Totals and "overdue" are worked out, in one place.
   - Give it an id that doesn't come from its text or its place in a list.
   - Keep what the AI suggested, with its evidence, apart from what the person confirmed.
   - For the saved file as a whole: things that change together are saved together or not at all. It has a version number from the first day, a copy is kept before converting it, and there is a backup that you have seen being restored.
2. **The AI's jobs.** One row for each: what goes in, what comes out, the kind of task (`references/jobs.md`), how code checks it. Two jobs that read different things or run at different moments are two rows, each with the weakest permission that works. If something in the table can be done by code, take it out.
3. **The way through the first feature.** Who does what, in order, and what is there afterwards when the window is closed in the middle, the limit is reached, the answer is bad, or the same thing is put in twice. What the person typed or pasted is never lost, and an answer that arrives late or a second try never writes over what they have corrected.
4. **Real forks only.** Where two ways are both sensible and hard to change later, sketch both in a line or two, take one, and write what the other would have cost. If there is no such place, leave this out.
5. **Try it on paper.** Walk each later feature through the structure. Adding something new is fine. If something already saved would have to be converted, change the structure now. Check also whether a new permission turned up, or something that `prd.md` doesn't say is sent.

Don't build for features that aren't in `prd.md`, and don't add layers for a someday.

Tell the user in a few lines what the app will remember, what the AI does and doesn't do, and what will be hard to change later. Ask only if one of those is theirs to decide. Otherwise go on to `steps/4-loop.md`.
