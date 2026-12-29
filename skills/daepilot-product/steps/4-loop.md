# 4. One full loop: small, but all the way through

An "MVP" is not a tool with a single feature, and it is not a record-keeping app with every feature either. It is **one full loop: it starts at the moment the work comes up and goes, inside the app, to the state where that work is finished**. Don't make menus that the loop doesn't need.

- **The first screen after connecting is work the AI has already done.** If the material has to come from the person each time, such as a text they paste, it is the one place to give it, and the result comes right after. If people first see an empty list of records and a "Read with AI" button, it becomes an app where the person works and the AI helps. Have the AI do it first, and let the person check and approve.
- **Keep the AI's results apart from the saved data.** Anything hard to undo should change only after a person has checked it. Show the evidence on the screen where they check.
- Put **a way to correct the AI when it is wrong** inside the loop. Leave what it doesn't know blank, and mark it. A value filled in silently is the most dangerous.
- **The states while the work is running are screens, too.** Waiting in line, reading, stopped, usage limit reached, disconnected. For the steps of connecting, use what you made in step 3.
- **When the connection is lost, go back to that step of the onboarding.** If someone has been logged out and all they see is "Something went wrong", they stop there.

The things that commonly go wrong while building are in `references/traps.md`. Read it before you handle the AI's answers, personal data, input fields, money, dates, saving, Electron or tests.
