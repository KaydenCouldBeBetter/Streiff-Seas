# Building the new look

What the tokens alone don't tell you. Found by checking them against the code on 29 Dec 2026, and updated the same day when stage 4 built the first screen.

**Done:** every screen, on 30 Dec 2026 (stage 5). SUB-01 and SUB-02 came first, and their pictures are in `../renders/`. "Every screen: choices made while building" below lists what the drawings didn't settle.

## One set of components, two looks

Colors and sizes switch by themselves, because both looks use the same `--cf-*` names. Layout and roles don't: the code word is an amber card today and a gray band in the new look.

- **Every other difference goes in one file**, `web/src/look.css`, loaded last, with each rule under `:where(:root:not([data-look="original"]))`. `:where` adds no weight, so a rule there wins only by using the original rule's selector and coming later.
- **Tokens that only the new look has** are used only in that file. The original look then needs no values for them, and `index.css` stays as it is.
- **`tokens.css` stays a file of its own.** Pasted into `index.css`, it fails `test/darkTokens.test.ts`.

## Switching looks

`web/src/lib/look.ts` holds the choice. It works like Dark mode: a key in the phone's storage, `cf-look`, read by the small script in `web/index.html` before the first paint.

- **Members choose** on Profile, under Appearance (PRF-01g). The new look is the default; the default is written in three places that `test/look.test.ts` keeps in step: `DEFAULT_LOOK`, `data-look` on `<html>` and the script in `index.html`.
- **Fonts follow the look.** The script in `index.html` asks early for the chosen look's fonts only. The new look never needs Inter: the club's name in the logo is drawn as outlines.
- **To try it without a server**, `node scripts/prototype.mjs <output.html>` packs the submit screens into one page with a pretend club behind them. In airplane mode a send comes back NOT SENT.
- **To capture it**, `node scripts/capture/run.mjs --look new --rows <IDs> --out <folder>`, with `--phone 320` or `--text 200` for the other conditions.

**Inter is cut down**, from 352 KB to 168 KB, so all fonts together weigh less than Inter did alone. It keeps every weight and size, equal-width digits and the Latin alphabets, Vietnamese included; Greek and Cyrillic are gone. Text drawn with both files was the same pixel for pixel. To make it again from Inter 4's `InterVariable.woff2` (no project dependency; `uv` fetches the tool):

```
uv run --no-project --with 'fonttools[woff]' pyftsubset InterVariable.woff2 --flavor=woff2 \
  --layout-features='kern,mark,mkmk,ccmp,locl,calt,liga,tnum,frac,case,rlig' \
  --unicodes='U+0020-007E,U+00A0-024F,U+0259,U+02B0-02FF,U+0300-036F,U+1E00-1EFF,U+2000-206F,U+2070-209F,U+20A0-20BF,U+2113,U+2116,U+2122,U+2126,U+212E,U+2150-215E,U+2190-2199,U+2212,U+2215,U+2248,U+2260,U+2264,U+2265,U+25CF,U+25CB,U+2713,U+2717,U+FEFF,U+FFFD'
```

The browser bar's color depends on both choices:

| | Light | Dark |
|---|---|---|
| New look | `#ffffff` | `#0c1216` |
| Original | `#ffffff` | `#0b141b` |

## SUB-01: what differs besides color

| Part | Today (`index.css`) | New look |
|---|---|---|
| Code word | Amber card (980) | Gray full-width band, with the word in a white box edged in ink |
| Empty photo slot | Gray dashes (1104) | Ink dashes |
| "Added" on a photo | Top corner (1118) | Bottom corner |
| Species | Separate boxes (1190) | Rows from edge to edge with ruled lines |
| Weight format | Rounded toggle (1220) | Two joined boxes, with a thick bar under the picked one |
| Weight or length field | Gray edge, number on the left, 56 px (1336) | Ink edge, number on the right, 72 px plus the 12 px ruled edge |
| "To send, add" line | Amber (1378) | Gray, with an ink icon |
| Line above the pinned bar | 1 px, gray (304, 1404) | 2 px, ink (`stroke-bar`, `border-bar`) |

## SUB-01: which type style goes where

Today's classes don't match one to one, so changing what each class means isn't enough.

| Text | Today | New style |
|---|---|---|
| Screen title | `t-headline` | `title` |
| Back link | `t-body` | `body-strong` |
| Deadline line, "Required", help lines | `t-footnote` or `t-callout` | `footnote` |
| "Code word" | `t-caption-caps` | `caption-caps` |
| The code word | `t-number-row` | `code-word` |
| Code word instructions | `t-callout` | `body` |
| Section headings | `t-title-section` | `title-section` |
| Photo captions, picked species, picked format | `t-body` or `t-callout-strong` | `body-strong` |
| The weight or length | `t-number-row` | `number-large` |
| lb, oz or in beside it | `t-callout-strong` | `number-unit` |
| "To send, add" line | `t-callout-strong` | `callout-strong` |
| Send catch | the button's own rule | `button` |

Some rules set a font, size or weight by hand and would win over these: `index.css` 77 (Inter on the whole page), 345, 426, 443, 511, 1235 and 1370, and `responsive.css` 228 to 238.

Four padding rules take half a pixel off when an edge gets thicker (`index.css` 392, 397, 1203, 1354). The new look's edges differ by a whole pixel, so those need `calc(var(--cf-stroke-selected) - var(--cf-stroke-field))`.

## Where a color stops working

Found by the GPT-6.2 Sol review. Each of these would be hard or impossible to read, so the script's list leaves the pair out and no screen may use it.

- **On the full-width band** (your own row, Your place, NOT SENT), text, icons and the crown use the `on-strong` and `on-primary` colors. The normal ones disappear there. The focus ring is `border-focus-on-strong`, drawn inside the band. The band keeps its color when pressed or hovered.
- **Inside a filled button,** the normal focus ring disappears. Keep it outside, with its gap, as today.
- **Over the sign-in lake,** text is ink (`text-default`), a link or an error. The gray help text that fields use elsewhere is too faint over the lines.
- **On a disabled control,** icons, a switch's knob and placeholder text all need the disabled colors. Today's app missed two, both fixed on 29 Dec 2026: the plus on a disabled Add species button, and the knob of the "I've checked the standings" switch when it's on and locked. Keep both fixes in the new look.
- **On the stats chart,** a picked point used to look the same with and without keyboard focus. Fixed on 29 Dec 2026 (`.plot-hit[aria-pressed="true"]:focus-visible` in `index.css`): it now shows both rings. The new look keeps both.

## The bump-board rule, measured from the drawings

| | Frame, around one catch | Gauge, on the leaderboard |
|---|---|---|
| Height | 12 px (`size-frame`) | 6 px (`size-gauge`) |
| Ticks | 2 px wide, 6 px tall, cut from the top edge | 1.5 px wide, 3.5 px tall, cut from the top edge |
| Tick spacing | 12 px (`size-frame-tick`), the first 19 px in. Decoration, not a scale | One step of real weight or length (`../brief.md` 5.1) |
| Start | Flush with the field | A 4 px stop, a 2 px gap, then the bar |
| Empty part | None | A 1.5 px line along the bottom, with ticks 4.5 px tall |

## Fonts

- **Inter still has to be trimmed** to Latin letters, keeping all its features: about 100 KB instead of 352 KB. The original look needs it, and the brief's limit for all fonts together is 352 KB. Left for build-out, because it touches the original look.
- **Five Barlow files are in**, trimmed the same way: Barlow 500, 600 and 700, Barlow Condensed 700 and 800. 119 KB with equal-width digits kept. With Inter trimmed, all fonts together come to about 219 KB. A phone in the original look never loads them.
- Both are under the SIL Open Font License 1.1. The license text ships next to the files.
- `web/index.html` loads Inter early for everyone. When the new look is the default, it should load Barlow Medium and Barlow Condensed Extra Bold instead.
- Barlow has no arrow (→), which the judge's review uses. The phone's own font fills it in.

## Icons

Icons are files with the color drawn in, so the new look has its own sets, `web/public/icons/new/` and `icons/new/dark/`. `node scripts/make-dark-icons.mjs` makes them from the originals and `tokens.json`. Run it after adding or recoloring an icon, or changing an icon color; `npm test` fails if a file is out of date. The crown is a solid shape in the new look (`crown-solid.svg`, and `crown-solid-on-primary.svg` on your own row).

## Built without a drawing

These weren't in Figma, so they follow the drawn screens' rules.

- **From 600 px up,** and the two columns from 1024 px: today's layout with the new styles. Bands stop at the column's edge instead of the screen's.
- **Pounds and ounces** are two boxes on one ruled edge, like the length field. When the text is so large that a number wouldn't fit in half the width, one box goes under the other.
- **A measurement that isn't valid** gets a red edge. The ruled edge stays ink, and the error is in words under the field.
- **The "Window closed at…" banner (SUB-01c)** stays amber, like the app's other deadline banners, with a clock and words. Settled at stage 5: all of them stay amber, below.
- **At 200% text,** the code word's note, the lock line and long button labels wrap instead of being squeezed or cut off.

## Every screen: choices made while building

Built at stage 5. The five anchor screens were drawn; these fill the gaps between them.

**Bands and lines**
- **Bands reach the edges on pages you read** (`.page-bands`: Home, the tournament page, the leaderboard, My catches, an angler's catches, Judging, Profile). From 600 px up they run from the sidebar to the window's edge, with their text in line with the page. On forms they stop at the column's edge.
- **A 2 px ink line closes a page's title,** unless the page starts with a band. The same line separates sections on Profile, Judging and the tournament form.
- **Lists are ruled rows** everywhere: links, entries, species, check boxes, the checklist. Manage's counts and Profile's bests are pairs of big numbers with a line between them, not tiles.
- **Black is for the signal.** NOT SENT, Couldn't load and Not withdrawn are black bands with the no-signal icon. Red stays the judge's.
- **Deadline banners stay amber,** with a clock and words. Pending is a small chip and a banner is a full-width band, so they aren't mistaken for each other.

**Tags**
- Live is a green edge with a dot. Reconnecting is a dashed amber edge on white, so it looks unfinished. Closed, Draft and Final are gray, because amber belongs to Pending.
- "In best 5" and the judge's flags are ink on white. They're marks, not statuses.

**Pages**
- **The judge's review puts the claimed weight or length first,** big, on the ruled edge, with the species under it. The wording is the same.
- **From 1024 px, a list with its detail beside it uses the whole window.** The organizer's forms are one 720 px column like every other form (they were 1120 px wide).
- **Tab labels hide at about 150% text size** (brief §7). The selected tab keeps its thick bar.
- **At 200% text on a 320 px phone,** the biggest numbers stop growing at about a quarter of the screen's width. That is still larger than at normal text size, and nothing is cut off.
- **Sign-in from 600 px up:** the lake runs across the whole window behind a white card.

**After review round 1** (`../review/round-1-findings.md`)
- **The ruled edge under a number field is only on Submit a catch,** as brief §5.1 says. Edit catch and the judge's Correct have a plain edge.
- **One black button at a time from 600 px up.** The sidebar's Submit a catch is an outline when the page has its own main button.
- **The judge's Correct opens from the left on a wide window,** over the queue, so the photos and facts stay in view. The original look still opens it from the right.
- **What came back goes beside the buttons.** From 600 px up, "this catch changed" and NOT SENT sit right above Approve or Retry. On a phone they stay at the top, because the buttons are always on screen.
- **Seven anglers fit on a phone's first screen** (390 by 844 px). Adding height to the title, Your place, a row or the tab bar costs the seventh.
- **A window less than 26em tall has no pinned bars:** the page scrolls. That is 400% zoom, or the largest text on a small phone.
- **A page with nothing to press in it is a keyboard stop on a phone** (`ScreenContent` in `ui.tsx`), so it can be scrolled without a finger.
- **`together()` in `lib/format.ts`** keeps a number with its unit, its AM or PM and its month. It is for showing only, so nothing that is compared or sent has those spaces in it.

**After review round 2** (`../review/round-2-findings.md`)
- **A judging message belongs to one catch** (`Outcome` in `Judging.tsx`) and is never drawn beside another. "Approved" goes above the list, everything else beside its catch. One hidden live region says each of them, so their banners are `quiet`.
- **Only a new page scrolls to the top in judging.** A sheet, dialog or panel leaves the page where it was.
- **In high contrast an icon that carries meaning is drawn as a shape in the text's color,** as the crown is, because a picture keeps its own color and can vanish.

**Motion** (brief §6.6)
- A sheet or dialog opening and a status changing are in `look.css`. The leaderboard's rows slide from `lib/useRowSlide.ts`, when a row changes places and not when it only changes height.
- All three read `--cf-duration-move`, which Reduce Motion sets to 0. The original look has no such variable, so nothing moves there.

**Icons outside the app**
- `apple-touch-icon.png` is a full square, because iOS rounds the corners itself. `icon-32.png` is the simpler small drawing, for the browser's tab. Both are blue and both looks use them. The app had neither before.

**The original look didn't change** during stage 5. All 82 test screens were pictured at 390 and 1440 px in this branch and in today's `main`, and compared pixel by pixel. What differed was the wording and the disabled plus icon that already have their own branches, and one picture taken while its page was still loading.

## Still open from SUB-01 and SUB-02

Each is in the original look too, so none came from the refresh.

- ~~**After fishing closes but before the submit deadline (SUB-01c),** the app doesn't show the line `screens.md` asks for, that a fish caught after the window is flagged and doesn't count.~~ Added 30 Dec 2026 to both looks, with SUB-02e's reason (decisions.md).
- ~~**At 200% text,** the sending and NOT SENT screens scroll, but nothing in the scrolling part takes keyboard focus.~~ Fixed 30 Dec 2026 for both looks, in review round 1.
