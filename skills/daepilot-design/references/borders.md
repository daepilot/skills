# Lines and borders

Read this when you draw a screen and when you clean up the lines on an existing one. The numbers are not an official standard. They are what the person who made this skill checks against. The only official criterion is the 3:1 contrast of an input border (WCAG 2.2 SC 1.4.11). Every px is a CSS px.

## The 7 rules

1. **Space instead of lines.** Remove the 1px line between groups and leave a 24px gap.
2. **Background instead of borders.** The background is zinc-950 (`#09090b`), and cards are zinc-900 (`#18181b`), one step lighter. Cards have 0 outlines.
3. **One divider per level.** Don't draw both a card border and row dividers. The same level gets one layer only.
4. **The lines that remain are 8% opaque.** 1px, `rgba(255,255,255,0.08)`. They are guides, not walls.
5. **Indent row dividers by 56px.** A divider starts not at the left edge of the row but past the icon, where the text starts, and runs to the right edge.
6. **Tables get horizontal lines only.** Remove the vertical lines and the outline, and keep just one horizontal line under the header. The aligned columns show the structure.
7. **Borders are only for state.** Use them only for focus, and for selection where a background fill (what the parts use) can't show it. Badges and labels use a filled background.
   - Exception: inputs (search, text fields) keep their border. In dark mode use zinc-500 (`#71717a`) or a color with more contrast, and in light mode `#767676` or a color with more contrast, so that it passes 3:1 against the background.
   - If the background fill alone sets an input apart, its border can be faint. 3:1 applies when the border is the only cue for recognizing it.

Calculated contrast: `#71717a` is 4.12 on zinc-950 and 3.67 on zinc-900. `#767676` is 4.54 on white. One step darker, zinc-600 (`#52525b`) is 2.29 on zinc-900, which is not enough.

Rules 2 and 4 give only dark values. For light mode, use the values in `assets/tokens.css` (background `#f5f5f7`, card `#ffffff`, lines 8% black). The input border `--edge` is `#6c6c70` in light mode and `#8e8e93` in dark mode, and both have more contrast than the minimum in rule 7. If the product already has colors, use those.

## Cleaning up an existing screen

Touch only lines and borders. Leave the layout, wording, features, brand colors, shadows, and corner radius as they are, and don't add new ones. Don't wait for confirmation. Change the code, then deliver in this order.

0. Don't change saturated colors in this cleanup. If there are any, only mention them in the report
1. Rule number → selector (or class) to change → new value
2. The full changed code
3. One line for each of the 7 rules on what you removed. If a rule had nothing to remove, say so
