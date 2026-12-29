# Traps we actually hit

These are defects that came up when we used apps built on daepilot with a real AI and a real browser. Read only the parts that apply.

## The AI's answers
- **Evidence from a file that isn't text can't be compared.** The starter's `check` reads the file as text. For PDF and Excel, extract the text and compare with that. Show a scan that has no text separately, as "Check the original". Don't say that it is wrong, and don't say that it is right.
- **Internal numbers leak out.** If you give the AI short numbers to choose from (L15, S2), it also writes them in explanations meant for people. Take them out before you show the text.
- **Two things become one.** A text that mixed the orders of two people became one order. Make the AI first say how many separate items the text holds.
- **It picks something similar.** "One 1-liter bottle" was entered as the 500 ml item. Compare the value in the text with the value of the chosen item, in code.
- **The checker doubts correct answers.** The rule that checked dates was weaker than the AI, and it put a warning on 3 of 4 correct dates. The code can be the one that reads it wrong, so test warnings with real text too.
- **Right once is not right every time.** All 12 answers were right in one run. When the same questions were asked again, some answers had lost the deadline. Run the same input several times before you say it works. If a part must always be there, have code look for it.
- **What it left out is easy to miss.** A payment the AI skipped was only in a folded line at the bottom of the screen, and the total looked complete. Say next to the total how many are missing from it.
- **An empty value gets filled in on save.** The confirmation screen showed no date, but today's date was saved. Test that what was shown and what was saved are the same.
- **An old answer arrives after the text has changed.** Number each request, and drop an answer that isn't for the current one.

## Personal data
- Rules can mask phone, account and card numbers, but most names and addresses go out as they are. Don't write a blanket "We hide personal information".
- A screen lock PIN is not encryption. Don't word it so that it looks like it.
- "Delete completely" is only true if it also deletes backups, copies of corrupted data, and names inside other records.

## Input fields
- If you apply a minimum at every keystroke, people can't type a number. Typing 60 turned into 100. Correct the value when typing is finished, or on save.
- With a double click, the first click closed the dialog and the second one pressed the "Undo" that appeared in its place.
- A dialog that someone is editing in must not disappear with one press of Esc.

## Money and dates
- If amounts with and without VAT are mixed on one screen, the same balance appears as two values.
- Look for any way to bill the same work twice. A revised quote easily forgets what was already billed.
- A repeat on the 31st of every month went through February and stayed on the 28th from then on. Keep the original day separately.
- "Today" has to change even when the app is left open past midnight.

## Storage
- Two windows overwrite each other. Allow only one window, or merge only the fields that changed.
- Restoring a partly corrupted backup gave an empty screen, and it was still empty after a restart. Check every row, and have a recovery screen.
- Automatic backup can stop without a sign. Show when it last succeeded.

## Electron
- Use the SDK only in the main process. Keep the daemon outside `app.asar`.
- `spellcheck: false` on the window was not enough to stop the spelling dictionary from being downloaded from Google. Also use `session.setSpellCheckerLanguages([])` and `setSpellCheckerEnabled(false)`.
- Date inputs take their order from the locale. In a US English locale it is month-day-year, so a user who is used to another order types a wrong date. Before the app is ready, set its language. For an app in Korean, that is `app.commandLine.appendSwitch('lang', 'ko')`.
- Turn off the `runAsNode` fuse.
- `productName` becomes the name of the data folder. If you change it later, the app can't find the user's data.

## Tests
- A test for "stopping also stops the AI" must confirm that the AI really started before it stops anything.
- If the sample data looks made up, you can't see what is wrong with the screen either. Mix in names of uneven length, blanks and old records.
