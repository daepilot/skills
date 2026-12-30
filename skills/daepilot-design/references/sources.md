# Where the values come from

Written on 2026-12-27 from the original text of Apple's Human Interface Guidelines (HIG). The address is `https://developer.apple.com/design/human-interface-guidelines/<page>`.

## Official Apple values

| Used here | Original | Page |
|---|---|---|
| `#e5e5ea` `#d1d1d6` `#c7c7cc` `#8e8e93` | iOS system grays, light mode, levels 5, 4, 3, 1 | color |
| `#1c1c1e` `#3a3a3c` `#48484a` `#636366` | Same table, dark mode, levels 6, 4, 3, 2 | color |
| `#6c6c70` `#aeaeb2` `#242426` | Same table, increased contrast values | color |
| `#e9152d` `#ff6165` | System red, increased contrast values | color |
| `#008932` `#4ad968`, `#1e6ef4` `#5cb8ff` | System green and blue, increased contrast values (read on 2026-12-30) | color |
| `#ff8d28` `#ff9230` | System orange, default values (read on 2026-12-30) | color |
| Don't rely on color alone | "Avoid relying solely on color" | color |
| Dark mode is not inverted, and the front is lighter | base and elevated | dark-mode |
| Text sizes 28, 22, 17, 15, 13 | Title 1, Title 2, Headline, Subhead, Footnote at the iOS default size | typography |
| Large titles are Bold, group headings Semibold or heavier | The emphasized weight of Title is Bold, Headline is Semibold | typography |
| Two line heights | "If you need to display three or more lines of text, avoid tight leading" | typography |
| Avoid thin text | Recommends Regular, Medium, Semibold, Bold | typography |
| Contrast 4.5:1 | Up to 17pt. 3:1 for 18pt and up, or for bold text | accessibility |
| At least 28 × 28, 12 apart | iOS minimum 28 (default 44), macOS default 28 (minimum 20). About 12 around elements with a border | accessibility |
| Don't use the main button for deleting | "Don't assign the primary role to a button that performs a destructive action" | buttons |
| The most likely button is at the far right | "on the trailing side in a row of buttons" | alerts |

Apple says these values can change, so an Apple app should call the system colors instead of writing the numbers. This is not an Apple app, so the numbers are written here.

## Text specs of Korean products

Taken on 2026-12-27 from downloaded npm packages. Size/line height.

| | Karrot `@seed-design/css` 3.7.1 | goorm `@vapor-ui/core` 1.7.1 | Channel Talk `@channel.io/bezier-tokens` 0.6.0 | Korean government `krds-uiux` 1.1.0 | This skill |
|---|---|---|---|---|---|
| Weights | 400 500 700 | 400 500 700 800 | 400 600 700 | 400 700 | 400 500 700 |
| 13 | 13/18 | 12/18, 14/22 | 13/18 | Line height 1.5× | 13/18 |
| 15 | 14/19, 16/22 | 14/22, 16/24 | 15/22 | 1.5× (22.5) | 15/22 |
| Reading text | 16/24 (kept separate) | 16/24 | 15.5/23 | 1.5× | 15/24 |
| 17 | 18/24 | 18/26 | 18/24 | 1.5× (25.5) | 17/24 |
| 22 | 22/30 | 24/36 | 22/28 | 1.5× (33) | 22/30 |
| 28 | 28/38 | 32/48 | 30/36 | 1.5× (42) | 28/38 |
| Letter spacing | 0 | 0 to -0.4px | 0 to 0.3px | 0 | 0 |

Giving reading text its own line height is Karrot's way (articleBody). Some of these widen letter spacing and some tighten it, so it is 0 here. goorm and Channel Talk use Pretendard as their font. A search confirmed that Microsoft's font list (`learn.microsoft.com/typography/font-list/malgun-gothic`) gives Malgun Gothic only three weights: Semilight, Regular, and Bold. A search on 2026-12-29 found no 500 in Segoe UI either (`font-list/segoe-ui`): it has Light, Semilight, Regular, Semibold, Bold, and Black.

## A value Apple's website is said to use

The background `#f5f5f7`. Several places list it as the background color of apple.com, but this was not confirmed by opening apple.com itself. The official level 6, `#f2f2f7` (the background of iOS grouped lists), was tried first. Over a large area it showed a pale purple tint, so it was replaced with this one.

## Directions this skill chose

- The only saturated colors are the four state colors and a color the user chose, and a state color goes only on a small mark. Apple also gives buttons and links an accent color.
- The 7 border rules (`borders.md`). The dark mode `#09090b`, `#18181b`, and 8% lines come from there. Apple's dark values are `#000000` and `#1c1c1e`.

## Weakly supported

- The increased contrast red is used instead of the default red (`#ff383c`). The default is 3.57 on a white card, below the 4.5 needed for small text. The chosen value is 4.56.
- The default orange is used instead of the increased contrast one (`#c55300`), which looks brown on white. The default is only about 2.3 on a white card, below the 3 asked of marks that carry meaning alone. So the words next to it have to say everything.
- Body text at 15px. Apple uses 17 on iOS and 13 on macOS. 15 was set between them with Korean text on Windows in mind.
- What the weights mean (700 headings, 500 things you press, 400 the rest). Four combinations were drawn on the same screen, and this one was picked. Group headings are 700 instead of Apple's 600 to keep the weights to three.
- Button 36, row 48, spacing steps, corner radius, shadow, motion time, screen widths.
- The chroma limit of 0.015 (OKLCH). Measured, Apple's grays are below 0.008, the most saturated zinc is 0.0146, and iPhone blue is 0.2.

## Not used

The license of the SF fonts is said to be limited to making mockups of screens for Apple platforms. The license text itself has not been read yet. Don't include the fonts until it has been. `-apple-system` is different from including a file: it calls a font the Apple device already has.
