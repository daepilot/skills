# 5. Screens

Colors and measurements are in the `daepilot-design` skill. Here you settle **what goes where**. Following all of this doesn't guarantee a good screen, so don't claim that it finishes the design.

## Layout: settle it by looking at three real products

A layout out of your head ends up as a left menu + search + "Today" + a list. You get the same app in different colors. So look before you draw.

1. Write **what this person decides at this moment** in one sentence.
2. Pick **three real products that do the same job**. If the user already uses one, include it. If nothing does the same job, pick products where people make **the same moves** (if they check what the AI found one by one, a mailbox or code review).
3. **Look at those screens with your own eyes.** Download and open the screenshots in official help pages, app stores, product pages, and the README and docs of official repositories. Keep the pictures in `refs/` and don't commit them to the repository. Don't let memory, search summaries or written descriptions stand in for them. If you couldn't see one, write that you couldn't, and swap in another product. If you can't get all three, write that your evidence is only as many as you got. When many places are blocked, the picks drift toward products with public repositories. If none of them is a product that person uses, write that down, and see whether you can ask for a screenshot of what they do use.
4. Write in `product.md`: the products and the addresses of the pictures, the widest thing and the largest text, the order things are first seen in, where the main button is, and what to leave out because our job doesn't have it.
5. **If all three agree, follow them.** It is what the user is already used to. **If they differ**, choose the one that fits the sentence from 1, and write the reason in one line.

Take only the layout and the order. Don't take logos, pictures, text or colors. Having looked at a product with many screens, don't build all of its menus. Draw only what the full loop in step 4 needs.

## While you draw

- **Any judgment you put on the screen needs evidence.** Before you draw "3 to check", look at what the app knows those three by. If you didn't settle it in step 2, go back and settle it. Don't write "Correct" on something that wasn't compared.
- **When sample data looks made up, you can't see what is wrong with the screen.** Draw with the real results from step 2 in place.
- **Cut the text.** It is easy to make up words nobody uses, such as "Outgoing" and "Consumed", just to fill the slots. Look at the screen, and if it makes sense, delete the explanation. Keep only the words that people would be stuck or misled without.
- **Don't make up terms.** First look for the word that real products doing the same job use in that place. If everything you looked at is in a language other than the app's, look up just the words in the help pages of products in the app's language. If you couldn't find one and made up a word, report that you did. Call the same thing by the same word everywhere, inside the app and in daepilot's consent dialog.
- **For colors and measurements, call the `daepilot-design` skill.** Call it before you draw the screens, draw with its `tokens.css` and `parts.css`, and keep fixing until its checker is at 0. If the user hasn't named a color, the only saturated colors are its state colors, on small marks. If the skill isn't there, say so, and use gray and white, with a small green, orange, blue or red mark for a state and red for what failed.

## Polish: unslop

[unslop](https://github.com/heydamir/unslop) (Damir Sokolovsky, @heydamir, CC BY 4.0) is someone else's skill that finds and fixes screens that look AI-made. Don't copy its content here. Call the one that is installed.

**When:** once, after a screen with real results in it has gone through one full loop. Don't use it on a screen that doesn't work yet, or on a product not yet confirmed to be useful. Polish doesn't make a product useful.

1. If `unslop` is in the skill list, call it with the Skill tool. If the screens are in Chinese, Japanese or Korean, have it read its `references/cjk.md` too. There is also a writing skill with the same name, so read the description to see that this is the one that fixes screens.
2. If it isn't there, don't install it for the user. Give them this command, and meanwhile do what you can with this file and `daepilot-design`. If you didn't use it, report that you didn't.
   `claude plugin install unslop --marketplace heydamir/unslop`
3. Before it fixes anything, unslop shows the problems it found and five lines of direction, and stops. Ask the user about those five lines. Once they are settled, write them in `product.md`.
4. After the fixes, run the checker of `daepilot-design` again and compare the screens against its 7 border rules.

**Where the two conflict, follow this side**

| unslop | Here |
|---|---|
| Faint borders (hairlines) on cards, buttons and panels | None. Separate them by background |
| Pick an accent color, and put rich color in one or two places | If the user hasn't chosen a color, there is only gray and the small state colors. Make the one place that stands out with size and lightness |
| Choose the background and card colors, fonts and sizes to fit the direction | The values in `daepilot-design`. If the product has its own already, those |
| Replace meaningless samples with plausible data | Put in the real results from step 2 |
| Give each screen a character of its own | Leave out the connect screen (`<daepilot-connect>`). It has to be the same in every daepilot app |

Generating images can cost money, so do it only when the user says to. Make before-and-after videos, too, only when the user wants them.

**Show the user pictures of the screens with their own data in them, and end your turn.** Take every picture from one real run with what they last told you. An old answer next to a changed rule looks like a bug in the app. Make the installer only after they have answered: it takes minutes each time, and what they say about the screens changes it.
