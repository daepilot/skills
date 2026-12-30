# 7. Grow: one piece at a time

Come here when the first loop has worked with real data. It is the same whether ten features of a PRD are left, someone says "can it also do this", or something was annoying in use.

1. **Make it a list.** The features are in `prd.md`, and which are done is in `product.md` under "7. Grow". Put a new wish on the list with its "done when", after going through the questions in `fit.md` of `daepilot-prd`. If it contradicts something in the PRD, say so before you build it. Then look at where it fits in `structure.md`. If there is none, write down first what the app keeps now (`steps/4-structure.md`).
2. **First what would cost the most to redo if it turned out wrong.** That differs by app: the answers of a new AI job, the shape of the saved data, a connection to another program. Between equals, take what the person would miss most. Tell the user the order in a line or two. You needn't wait for an answer.
3. **One piece, all the way through.** From what the person does to what they get, with the states in between, not all the screens first and the workings later. A new job for the AI goes through its own Probe on real data before it gets a screen (step 2). Then run every earlier check again and walk through the first loop once more. The app has to be usable as it stands after every piece, so that you can stop at any time. Mark it done only for what you saw work.
4. **Ask only before what is hard to undo.** That is changing how data is saved once there is real data in it, asking for a new permission or sending something new to the AI company, and dropping or changing something the PRD promises. Settle the rest yourself, write it under "What I assumed", and report it.
5. **Show it as you go.** When a piece changes what the person sees first, send the screen, and go on.

At the end, go through `prd.md` line by line and look for each in **the app itself**, not in your notes. What is missing goes back on the list. Then do a whole day's work in it from start to finish. Suggest taking out what you never touched.

It helps to compare with the official documentation of commercial products that do the same job. That is a good way to notice what is missing. It is not a way to decide what to build.
