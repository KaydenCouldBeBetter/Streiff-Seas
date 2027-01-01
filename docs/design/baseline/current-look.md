# Today's look

What the app looks like at v0.9.0, before the visual refresh, on one page. Measured from the code (`web/src/index.css`, `web/src/responsive.css`) and the captures on 28 Dec 2026. Key screens are in `key/`; the full set comes from `npm run capture`.

## In one paragraph

A white page, one deep-water blue, Inter everywhere, and rounded cards. It's clear, and its contrast is strong. Nothing on any screen says fishing except the words and the fish photos.

## Color

39 named colors, each with a light and a dark value. No screen sets a color of its own.

| Role | Light | Dark | Lowest text contrast (light / dark) |
|---|---|---|---|
| Page | `#ffffff` | `#0b141b` | |
| Text, secondary text | `#0b1a26`, `#33434f` | `#eaf1f6`, `#b7c5cf` | 8.37 / 7.62 |
| Primary: buttons, links, selected | `#0a4a6b` | `#8acff2` | 9.52 / 7.12 |
| Selected fill, quiet panel | `#dcebf3`, `#eef3f6` | `#0f3245`, `#16222c` | |
| Pending | `#6b4100` on `#fbebcb` | `#f4c46e` on `#3a2706` | 7.49 / 8.81 |
| Verified | `#0b5530` on `#ddf0e3` | `#8eddaa` on `#0f2f1e` | 7.49 / 9.04 |
| Rejected | `#871b14` on `#f9dedb` | `#ffa59c` on `#3d1411` | 7.51 / 8.51 |

- All text is 7:1 or better, so the refresh must hold that line, not reach it.
- The three status fills have almost the same lightness. To someone with red-green color blindness they look nearly the same; the icon and the word do the work.
- Row dividers are very faint: 1.12:1 in light, 1.38:1 in dark. In sun, rows run together.
- No gradients, no blur. One shadow, on sheets.

## Type

Inter only, one 352 KB file, in 12 styles.

| Style | Size / line, weight | Where |
|---|---|---|
| Large title | 28/34, 700 | Screen titles |
| Section title | 20/26, 700 | Groups on a screen |
| Headline, body | 17/24, 600 and 400 | Names, fields, running text |
| Callout | 15/22, 400 and 600 | Facts, helper lines |
| Footnote | 13/18, 400 and 600 | Details, chips |
| Small capitals | 11/14, 700 | Column heads |
| Row number | 22/26, 800 | Place and total in a row |
| Large number | 32/36, 800 | "Your place", standing card |
| Display number | 44/48, 800 | Used twice |

Most of the app is footnote and callout, 13 and 15 px. "Your place" is only slightly bigger than the title above it (32 against 28), so the most important number doesn't clearly win.

## Space and shape

- Spacing steps: 2, 4, 8, 12, 16, 20, 24, 32. The same steps are used for forms and for lists.
- Corners: 6, 10, 14, 20 and fully round. **14 px is used 39 times**, on nearly everything: cards, lists, fields, banners and buttons. That sameness is most of what looks generic. Six corners are set by hand outside the steps (3, 4 and 8 px).
- Buttons are 48 or 56 px tall. The focus ring is 3 px with a 2 px gap.

## Components

- **Cards**, three kinds: outlined, quiet panel, selected. The catch list, tournament list and judge queue are stacks of the outlined one.
- **Lists of links**: ruled rows, on the tournament page, Entries and Manage. The refresh moves the stacks above to this shape.
- **Status chips**: pill, icon and word. Status banners: same colors, larger.
- **Photo slots**: dashed when empty, with a Choose file button on wide screens.
- **Navigation**: a tab bar on phones, a sidebar on desktop, a narrow rail between.
- **Icons**: 68 line icons, recolored for dark in code.
- **Motion**: a spinner, an upload bar and a switch. Nothing marks a change in the standings.

## Measured, for the brief

| What | Today |
|---|---|
| Full rows on LB-01a at 390 x 844 | **5**, with a sixth cut off by the pinned button |
| Row height there | 87 px, or 119 with a pending chip. The species wraps onto a third line |
| Height the rows share | 531 px, between the column heads and the pinned button |
| Pinned area | 119 px on LB-01a, 167 on SUB-01a, 141 on JDG-02a |
| Full rows on LB-01a at 1440 x 900 | 10, at 64 px each |
