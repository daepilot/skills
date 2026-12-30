# Color

## Where each gray goes

| Token | Light | Dark | Where |
|---|---|---|---|
| `--bg` | `#f5f5f7` | `#09090b` | Screen background, side menu |
| `--card` | `#ffffff` | `#18181b` | Surface that holds content, inside of inputs |
| `--raised` | `#ffffff` | `#242426` | Dialogs, menus |
| `--fill` | `#e5e5ea` | `#3a3a3c` | Normal buttons, badges, selected rows, notices |
| `--fill-press` | `#d1d1d6` | `#48484a` | On hover or press |
| `--over-fill` | `#ffffff` | `#636366` | What sits on top of `--fill` (the chosen side of a segmented control) |
| `--text` | `#1c1c1e` | `#f5f5f7` | Headings, body text, background of the most important button |
| `--text-2` | `#6c6c70` | `#aeaeb2` | Descriptions, dates, table headers |
| `--edge` | `#6c6c70` | `#8e8e93` | Input borders, switches that are off |
| `--line` | 8% black | 8% white | The dividers that remain |
| `--ok` | `#008932` | `#4ad968` | On, active, connected, done |
| `--caution` | `#ff8d28` | `#ff9230` | Not a problem yet, but soon |
| `--info` | `#1e6ef4` | `#5cb8ff` | New, unread, running now |
| `--warn` | `#e9152d` | `#ff6165` | Errors, failures, past due, deletions that can't be undone |

- There are only two text colors. If you need fainter text, first ask whether that text is needed at all.
- Description text on `--fill` uses `--text`. `--text-2` has a contrast of only 4.16 there in light mode, which is not enough. A button on `--fill` is `--over-fill`.
- Don't put white cards on a pure white background. You will end up drawing a border.
- Dark mode is not light mode inverted. Surfaces get lighter toward the front.
- In a timetable or calendar, fill a slot that is already taken with `--fill-press` and put text in it. The difference in gray is too faint to tell them apart without text.
- Don't stack the same surface more than three deep.

## State colors

These four are the colors you can use without anyone choosing them. Each has one meaning, the same on every screen of the app.

| | Green `--ok` | Orange `--caution` | Blue `--info` | Red `--warn` |
|---|---|---|---|---|
| Says | It is on, or it went well | Look at this soon | Something came in, or is running | It went wrong |
| For example | Active, Connected, Paid, Done | Due today, 90% used, Waiting for you | New, 3 unread, Reading | Failed, 2 days late |
| Badge | `.tag.ok` | `.tag.caution` | `.tag.info` | `.tag.warn` |
| Icon, notice | `.icon.ok`, `.notice.ok` | `.icon.caution`, `.notice.caution` | `.icon.info`, `.notice.info` | `.icon.warn`, `.notice.warn` |
| Number | `.count` | `.count` | `.count.info` (unread, new) | `.count.warn` (failed) |

- **Small marks only:** a dot, a count, a switch, an icon. Don't use green, orange or blue for text, buttons, links, cards or headings. The words next to the mark stay `--text`.
- **Always with words.** A green dot alone says nothing, and some people can't tell it from a red one. The orange is faint on white (about 2.3:1), so it must never be the only sign.
- One mark for one thing. If a row already has a badge, don't color its icon too.
- No state, no color. An ordinary value such as a category, a date or a person's name is a plain `.tag`.
- Only red fills a whole badge. The others are a dot in front of the words, so that a failure stays the loudest thing in the list.

## Red

It gets noticed because it is rare. Use it everywhere and it disappears again.

**Use it in four places**

1. Errors: the input border and the text under it (`aria-invalid`, `.error`)
2. Failures, and things that can't go ahead as they are: couldn't send, couldn't read, bookings overlap, a value the AI read doesn't match the source (`.notice.warn`, `.tag.warn`)
3. Things already past their date and doing damage: past due, payment overdue (`.tag.warn`)
4. The final confirmation of a deletion that can't be undone (`.btn.danger`)

**Don't use it for:** new things (blue), things that aren't late yet such as "Due today" and cautions that don't stop the person from going ahead (orange), a number that went down, required marks, sentences you want to emphasize. Use text size for the last one.

- Don't use orange to soften something that has failed. If it went wrong it is red.
- Don't paint large areas. A badge is the largest thing it fills.
- Use it as a text color only on `--card` and `--raised`. On `--bg` and `--fill` the contrast is not enough, so make only the icon red and leave the text `--text`.
- Count the problems. When a screen has more than three, don't color each one (input errors are the exception, because the person has to find the field to fix). Color only one heading that groups them, such as "7 failed deliveries". If it is a list where the person has to find and fix them one by one, gather the problems at the top and color only the group heading and the one being looked at now. Mark the rest with words ("Check total").
- If the color the user chose is a kind of red, warnings get lost in it. Tell the user so, and use the chosen color on one button only.

## Everything else is shown without color

| What to show | Usual color | Here |
|---|---|---|
| The main action | Blue button | One black button (`.btn.solid`) |
| Link | Blue text | Underline |
| Selected | Blue background | `--fill` background + `--t-label`, and a check mark if needed |
| Deletion that can be undone | Red button | Normal button. Offer "Undo" after deleting. Don't ask first |
| Success of something just done | Green banner | One line: "Saved". At most a green check in front |
| Up, down | Green, red | The sign and what it is compared with. "+12% from last month" |
| In progress | Blue bar | A `--text` bar, with the amount left in words |

## Charts

- Only the one thing you want to say gets `--chart-1`. The rest get `--chart-2`. Background elements get `--chart-3`.
- Gray can tell at most three things apart. From four on, split the chart or turn it into a table.
- Instead of a legend, write the name right next to the line or bar. Tell lines apart by thickness and dashes too.

## When a color has been chosen

This applies only when the user has named a color or a brand. Write down exactly what they said (in `product.md` if there is one).

1. Change only `--accent` and `--on-accent`. Leave the grays alone.
2. The color goes in three places: the most important button, the marks that show something is selected, and the one main item in a chart. Don't paint the background, cards, text, or icons with it.
3. Calculate whether its contrast with the button text is above 4.5:1. If not, don't change the chosen color. Try black or white for `--on-accent`, and if that still fails, tell the user.
4. If its contrast with the card in dark mode is below 3:1, make a separate value that keeps the hue and only raises the lightness (change only the L in OKLCH). `--accent: light-dark(chosen color, lightened color)`. Tell the user that the lightened color is not the value they gave.
5. Don't use the chosen color for states. Leave `--ok`, `--caution`, `--info` and `--warn` as they are, switches included. If the chosen color looks like one of them, keep that state's words and icon clear, and tell the user.
6. Pass it to the checker with `--allow`.

**What doesn't count:** photos the user uploaded, customers' logos, and label colors the user picked are content, not the screen's colors. Show them as they are.
