# Spec

px means CSS px. All spacing between things is a multiple of 4 (line height is not included). Inside a small part, such as a badge or a segmented control, 1 and 2 are fine.

## Text

| Token | Size/line | Weight | Where |
|---|---|---|---|
| `--t-display` | 28/38 | 700 | The number or sentence the screen is about. One per screen |
| `--t-title` | 22/30 | 700 | Screen title. If large groups sit side by side, their headings |
| `--t-head` | 17/24 | 700 | Headings inside cards, dialog titles. If group headings are 22, the screen name uses this |
| `--t-label` | 15/22 | 500 | Buttons, input labels, the selected item |
| `--t-body` | 15/22 | 400 | Short text on a screen, lists, tables, typed text |
| `--t-read` | 15/24 | 400 | Text that runs longer than three lines. Use the `.read` part (up to 640 wide) |
| `--t-tag` | 13/18 | 500 | Badges, errors |
| `--t-note` | 13/18 | 400 | Descriptions, dates, table headers |

Pick the size, and the weight and line height come with it. Use the whole token, as in `font: var(--t-label)`. Don't set them separately.

**There are three weights, and each means something.** 700 says "look here first". 500 says "you can press this" or "this is its name". 400 is the rest. If buttons are bold too, they shout over the headings and nothing is seen first. For emphasis inside body text, also use 500, not 700. At most once per paragraph.

**There are two line heights.** Short text in lists and buttons has to be tight to look like one block. Long text has to be looser so the eye can find the next line. If 13px text runs longer than three lines, it is not a description but reading text. Change it to `--t-read` or cut it.

- There is no smaller text. The sizes are 28, 22, 17, 15, 13, and nothing else.
- If several things are important, rank them. Only the first is 28, and all the rest are 22. If they are all equally large, nothing stands out.
- Don't touch letter spacing (0). Don't use italics, all caps, or a small eyebrow line above a heading.
- Korean text does not break in the middle of a word. The parts do this (`word-break: keep-all`) where `lang` is `ko`, so set `lang` on `<html>` to the language of the screen.
- Numbers stacked in a column use `.num` (equal-width digits, right-aligned).

### Font

Pretendard, and only that. Copy the whole `assets/fonts` folder next to `tokens.css` (2MB, works without the internet). Without it, Windows falls back to Segoe UI, and to Malgun Gothic for Korean. Neither has a 500, so buttons and body text end up the same weight.

- The license is OFL-1.1. You can ship the font in an app you sell, but include `LICENSE.txt` with it. Removing characters to shrink the file makes it a modified font, which can't use the name Pretendard, so use the file as it is.
- It has Latin, Cyrillic, Greek, Korean and Japanese kana. For other scripts (Chinese characters, Arabic, Devanagari, Thai) the computer's own font is used.
- If the user asked for a single file, the font can't go in. Tell them the screen will use the fonts on the computer it is viewed on.
- Don't bundle Apple's SF fonts as files or serve them as web fonts.

## Spacing

| Value | Where |
|---|---|
| 4 | Things that belong together, such as an icon and its number |
| 8 | A label and its input, a heading and its description |
| 12 | Between buttons, top and bottom of a row |
| 16 | Left and right of a row, between an icon and text |
| 24 | Between groups, inside a card |
| 32 | Window edges (16 on a narrow screen) |
| 48 | Between large blocks, above and below an empty state |

Inner spacing is always smaller than outer spacing. That is what makes groups visible without lines.

## Sizes

| What | Value |
|---|---|
| Buttons, inputs | 36 high. 44 for the large button on a first screen and for touch screens |
| Smallest thing you can press | 28 × 28, with 12 between them. Cells that have to touch, as in timetables and calendars, get a height of 36 or more instead of the gap |
| One list row | At least 48. Icon 24, text starts at 56px (16 + 24 + 16) |
| Icons | 1.5 stroke on a 24 grid, same color as the text, or a state color (`color.md`). Use one set only. If none has been chosen, use Lucide (ISC, npm `lucide-static`). Leave out icons that add no meaning |
| Side menu | 240 wide |
| Content | Up to 640 for reading screens, 720 for settings, 1120 for tables and dashboards |
| Dialog | 400 wide, buttons at the bottom right, the most likely one at the far right. When confirming a deletion, Cancel is the filled button at the far right |

## Corners, shadow, motion

- 8 for buttons and inputs, 12 for cards, 16 for dialogs, 6 for badges. When they nest, the inner radius is the outer one minus the gap between them (at least 4).
- Shadows only on things that float (dialogs, menus). Cards have none.
- Motion is 150ms, and only for color, opacity, and position. Motion that repeats by itself is only for when the person is really waiting.
- Don't imitate blurred glass (Liquid Glass). The system draws it on Apple devices. Copied in CSS, it looks fake and runs slowly.

## States that must exist

Draw four for every list and screen: empty, loading, failed, and very many items. Buttons and inputs need hover, focus, and disabled. Focus is a 2px outline. Documents and photos are content, so don't invert them in dark mode, and give a way to view them large.

Show undo in a `.toast` at the bottom center of the screen. Keep it there until the person closes it or does the next thing. If it goes away by itself, anyone who missed it can't undo.
