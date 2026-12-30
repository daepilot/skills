---
name: daepilot-design
description: A palette, spec, parts, and checker for calm, Apple-like screens in gray and white, with small state colors (green for on, orange for soon, red for a failure, blue for new). Use when drawing or changing the screens of a daepilot app, in the Screens step of the daepilot-product skill, or when the user says "gray design", "no color", "like Apple", or "use this design skill", or calls this skill by name. Unless the user has chosen a color, those state colors are the only saturated ones. Do not step into screen work in another project that already has a design unless the user calls for this skill.
---

# Screens made of gray

**If the screen is for a daepilot app, first load the `daepilot-context` skill**, unless this conversation already has it. If you can't call it as a skill, read `../daepilot-context/SKILL.md`, next to this skill's folder. For any other screen you don't need it.

Color is the loudest voice on a screen. A color nobody chose is a loud noise that means nothing. So here you show what matters with **size, weight, spacing, and lightness**, and color comes in only to tell a **state**, on a small mark, or when the user has chosen one. Everything else is gray, so a green dot or a single red is seen at once.

## Rules

1. **If the user has not named a color, the only saturated colors are the four state colors.** `--ok` green: on, active, connected, done. `--caution` orange: not a problem yet, but soon. `--info` blue: new, unread, running now. `--warn` red: errors, failures, things past due, and deletions that can't be undone. The first three go only on small marks: a dot, a count, a switch, an icon. Buttons, links, text, surfaces, and charts have no color. Don't use emoji. If the user wants no color at all, leave out the first three and keep the red. "Make it blue", "#0a84ff", and "our brand color" name a color. "Make it pretty", "make it stand out", and "make it modern" do not.
2. **Take values only from `assets/tokens.css`.** Do not make up similar grays. Set text with the whole token: `font: var(--t-…)`. 700 is only for headings, 500 is for buttons and labels, and 400 is for the rest. If no value fits, change the screen to fit the tokens.
3. **White is in front, gray is behind.** The background is gray, and the cards that hold content are white. In dark mode, the closer a surface is to the front, the lighter it is.
4. **One black button (`solid`) per screen.** Use it only for the most likely action. When a dialog opens, it gets one of its own. Do not use it for anything that can't be undone, such as deleting.
5. **Show state with words and shape, then add its color on top.** Write "Active" next to the green dot, and "Couldn't save" next to the red icon. The meaning must survive if you turn every color into gray, because some people can't tell red from green.
6. **Space and background instead of borders.** Follow the 7 rules in `references/borders.md`.

## Steps

1. **Write, in one sentence, the one thing the person decides on this screen.** That is the **largest text** (a source document or a table may still take the widest area). It can differ from what the black button does: the largest text is "2 failed deliveries", the black button is "Add order". If you can't write the sentence, a palette won't fix the screen. Go back and ask what is being built.
2. **Check whether a color has been chosen.** If not, don't ask. Use gray and the state colors. If so, follow "When a color has been chosen" in `references/color.md`.
3. **Copy `assets/tokens.css`, `assets/parts.css`, and `assets/fonts` into the project.** With Tailwind or React, point the theme or components at the variables in `tokens.css`. If the user asks for a single file, put the CSS in `<style>` and leave out the parts you don't use and the `@font-face`. Don't change the values. If the project already has a design system, don't copy these.
4. **Lay out the screen with gray boxes, then put in real content.** `assets/sample.html` shows most of the parts in use; `parts.css` has them all.
5. **Run the checker.** `node <this skill's folder>/scripts/check.mjs <screen code folder>`. If a color was chosen, pass both its light and dark values: `--allow "#0a6b4f,#60b192"`. Fix until it reports 0. If you leave something in on purpose, write `design-ok: reason` on that line.
6. **Look at light mode, dark mode, and a narrow screen (360px) with your own eyes.** For a desktop app, narrow means the window's minimum size. The checker catches wrong values. It can't tell whether the screen is good. Squint, and see whether what you wrote in step 1 is what you notice first.

## Read when needed

| File | When |
|---|---|
| `references/color.md` | Before using a state color, showing charts or selection in gray, adding a color the user chose |
| `references/spec.md` | Font, text sizes, weights, line height, spacing, button height, corner radius, shadow, motion |
| `references/borders.md` | Before drawing a line or border, or when cleaning up the lines on an existing screen |
| `references/sources.md` | Where the values come from, and which are Apple's official ones and which this skill chose |

## When you report

Say whether a color had been chosen, what the checker reported, which screens you looked at, and which you did not. Don't say "it follows Apple's design". It only borrows values and principles Apple has published, and it doesn't use Apple's fonts, icons, or logos.
