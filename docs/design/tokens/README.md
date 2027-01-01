# The new look's tokens

Stage 3 of `../redesign-playbook.md`, for direction A, Weigh-in board. **Kayden approved the palette and type on 29 Dec 2026** (`decisions.md`). The app uses them only while the new look is on (`build-notes.md`).

| File | What it is |
|---|---|
| `tokens.json` | The only place a value is written. Design Tokens format, version 2025.10 |
| `../../../web/src/tokens.css` | The `--cf-*` variables the app loads. Made by the script |
| `contrast.md` | The color pairs the screens use: text, icons, edges and solid fills. Made by the script |
| `cvd.md` | How far apart the status colors look to color-blind members. Made by the script |
| `build-notes.md` | What a builder needs to know that the values don't say |
| `colors-and-type.png` | The palette and type on one page, from the Figma page "Refresh · Colors and type" |

To change a value, edit `tokens.json`, then run `node scripts/tokens.ts --strict`. It checks the values first. If one breaks a rule, it says which, writes nothing and exits 1. `npm test` fails if a made file is out of date or a rule is broken.

It checks:
- contrast for the pairs listed in `scripts/tokens.ts`
- how far the primary color is from Pending, Verified and Rejected
- text sizes and weights
- button heights, the space between targets, the bump-board rule and motion
- that every token can be read, used or not

It can't check a pair nobody listed, or how a screen turns out. A new color combination needs a line in the script's `PAIRS`.

## How it's set up

- **The names are the app's own.** Every `--cf-*` variable in `web/src/index.css` has a value here, except `--cf-focus-ring`, which is built from two of the others. That way both looks share one set of components.
- **New names** are for things today's look doesn't have, and only the new look's own rules use them (`build-notes.md`): the full-width band (`bg-strong`), the bump-board rule (`gauge-*`, `size-frame*`), the lake on sign-in (`lake-*`), the line above the pinned bar (`border-bar`, `stroke-bar`), square chips (`radius-chip`), the fonts, motion, and type styles as variables (`--cf-type-*`).
- **The new look is the default.** Its block applies unless `<html>` has `data-look="original"`. Dark is still `data-theme="dark"`.
- **Dark values** sit under `$extensions` in each color, because the token format has no themes of its own.

## What changed from the drawings

Kayden picked the look from drawings. Setting exact values changed a few things. The Figma pages and the pictures in `../directions/a/` now show the final values.

- **Rejected is a stronger red.** In the drawings, the green behind Verified and the pink behind Rejected were the same color to someone with green-blind vision (a distance of 0.5; now 10.0). In today's app it's 2.2.
- **Fewer grays.** Near-duplicates were merged.
- **Buttons are 48 or 52 px tall.** The drawings had 48, 52, 54 and 56. The 52 px size is for anything that sends, retries or decides.
- **Fewer text sizes.** Section headings are 22 px (they were 21 and 24), the desktop leaderboard's numbers match the phone's at 34 px (they were 36), and Sign in is 26 px like every other screen title (it was 30).
- **Sign-in's lake lines are a touch darker in dark mode**, so a red error message over them is still 7:1.

A review by GPT-6.2 Sol on 29 Dec 2026 recomputed the 85 contrast pairs listed at the time and got the same figures. It also found pairs and mistakes the script missed, and those are fixed.
