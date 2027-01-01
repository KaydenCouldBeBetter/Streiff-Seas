# Figma map

The app's Figma file is `x3HjJImlsriMAGxnsIhb7k`. The refresh only adds pages to it. Its older pages (Cover to Review & open questions) stay as they are.

## Refresh · A Weigh-in board (page 251:2)

**Picked by Kayden on 29 Dec 2026** (`decisions.md`). Draft 2, light. Pictures are in `directions/a/`; `all-screens-light.png` and `all-screens-dark.png` show the five phone screens side by side.

| Frame | Node |
|---|---|
| LB-01a, phone, every row | 252:2 |
| LB-01a, phone, first screen (390 x 844) | 252:275 |
| LB-01a, desktop (1440 x 900) | 253:58 |
| SUB-01a, phone, empty | 254:103 |
| SUB-01a, phone, ready to send | 254:174 |
| Gauge studies: 320 px, 200% text, a 2 lb leader, a length tournament, lb + oz | 254:250 |
| JDG-02a, phone | 268:129 |
| EVT-02d, phone | 268:199 |
| EVT-01a (Home), phone: 1. one wide lake, 2. big lake off the edge, 3. all three lakes | 278:496, 278:573, 278:650 |
| EVT-01c, phone (no tournaments yet), with lake option 2 | 278:795 |
| EVT-01a, desktop, with lake option 2 | 278:861 |
| AUTH-01a, phone | 261:806 |
| SUB-01b, phone (a length) | 270:165 |
| SUB-02c, phone (not sent) | 270:254 |
| Statuses side by side (a study, not a screen) | 271:191 |
| 320 px wide: AUTH-01a, SUB-01a, JDG-02a, EVT-02d | 271:266, 271:294, 271:366, 271:435 |
| Logo, a component | 265:631 |
| Phone icon, components at 180, 96, 48 and 32 px | 265:638, 265:643, 265:648, 265:653 |
| Phone icon, black next to blue (Kayden picked blue) | 271:1638 |
| Today's captures, for comparison | 254:246 to 254:249 |

**Checks on draft 2** (`brief.md` §8.3):
- **Contrast:** every new text and background pair is 7:1 or better, in light and dark. The lowest is 7.1:1, the green word on its chip in dark. On sign-in, ink text over a lake line is 11.7:1 in light and 8.8:1 in dark. (Final values; every pair is in `tokens/contrast.md`.)
- **Grayscale:** the statuses and NOT SENT can still be told apart, by word, icon and shape (`states-light-gray.png`).
- **320 px:** nothing is cut off (`all-screens-320.png`; the leaderboard is in the gauge studies). Home hasn't been drawn at 320 px yet.
- **Not checked yet:** 200% text on the new screens, and a real phone outdoors.

**Choices to know about:**
- The lake that was at the top of the tournament page is gone (Kayden, 29 Dec 2026). Lakes go in empty space instead. On Home, Kayden picked option 2, the big lake off the edge; pictures are `directions/a/EVT-01a-options-light-390.png` and `-dark-390.png`.
- NOT SENT is a black band with the no-signal icon, not red as today, so red only ever means the judge rejected something (`brief.md` §6.2). Its title and the banner's title said the same words, so they are one now.
- The judge's review puts the weight above the species, because the weight is the number checked against the photo. Today the species comes first.
- The phone icon is deep blue `#083263` in both themes (`directions/a/phone-icon.png`). The badge inside the app stays black.
- The icon and the badge drop the depth lines at 48 px and below, where they blur.

## Refresh · A Weigh-in board · Dark (page 255:118)

The same screens in dark, on their own page so both are kept as options (Kayden, 29 Dec 2026). They are copies: a layout change on the light page has to be made here too. A color change doesn't, because both pages use the same color variables, one mode each.

| Frame | Node |
|---|---|
| LB-01a, phone, every row | 255:119 |
| LB-01a, phone, first screen (390 x 844) | 255:364 |
| LB-01a, desktop (1440 x 900) | 255:609 |
| SUB-01a, phone, empty | 255:942 |
| SUB-01a, phone, ready to send | 255:1005 |
| Gauge studies | 255:1072 |
| JDG-02a, phone | 271:978 |
| EVT-02d, phone | 271:1041 |
| EVT-01a (Home), phone, lake options 1 to 3 | 278:1227, 278:1311, 278:1395 |
| AUTH-01a, phone | 268:561 |
| SUB-01b, phone | 271:1117 |
| SUB-02c, phone | 271:1175 |
| Statuses side by side | 271:1222 |

## Shared by both A pages

**Added file-wide:** the color variables `Refresh A · Weigh-in board` (names start `a/`), with the modes Light and Dark, and the text styles in the folder `Refresh A/`. Since stage 3 they hold the final values from `tokens/tokens.json`, and both pages use them.

**Fonts:** Barlow and Barlow Condensed, SIL Open Font License 1.1 (checked in the `google/fonts` repo). Five files for Latin text come to about 119 KB with equal-width digits kept, against today's 352 KB. Both have equal-width digits, which the app would turn on; Figma's tools can't, so the totals on the leaderboards are spaced by hand. The code word is in Roboto Mono, standing in for the phone's own monospace font.

## Refresh · Colors and type (page 274:496)

The palette and type on one sheet (274:497). Kayden approved them on 29 Dec 2026. Picture: `tokens/colors-and-type.png`. The values come from `tokens/tokens.json`; if one changes there, change the variable here too.

## B, C and D

Draft 1, 29 Dec 2026: the phone leaderboard, light only, drawn so Kayden could compare all four. Pictures are in `directions/b/`, `c/` and `d/`; `directions/compare-LB-01a-390.png` has all four side by side, and `compare-LB-01a-390-gray.png` is the same in grayscale. If a direction isn't picked, delete its page and its color variables.

| Page | Every row | First screen (390 x 844) | Color variables |
|---|---|---|---|
| Refresh · B Lake chart (257:13) | 257:14 | 257:312 | `Refresh B · Lake chart`, names start `b/` |
| Refresh · C Calm and native (259:11) | 259:12 | 259:288 | `Refresh C · Calm and native`, names start `c/` |
| Refresh · D Instrument panel (258:14) | 258:15 | 258:286 | `Refresh D · Instrument panel`, names start `d/` |

**Fonts**, all SIL Open Font License 1.1:
- B: Source Serif 4 for the title, Source Sans 3 for the rest. About 50 KB for Latin text.
- C: Manrope for the numbers, about 25 KB, and the phone's own font for the words. Inter stands in for the phone's font in Figma, so an iPhone will show San Francisco instead.
- D: IBM Plex Sans and IBM Plex Mono. About 61 KB.

**Grayscale check** (`brief.md` §8.3): done on these four. None can be mistaken for another: A has the black band, B the framed box, circled places and striped bar, C no boxes at all, D the grid.

## Refresh · A+B Board and chart (page 261:16)

Draft 1, 29 Dec 2026, light, drawn because Kayden may want a mix of A and B. From A: the full-width bands, the heavy condensed numbers, the crown, the square corners. From B: the chart blue, the striped scale bar, the fine depth lines. The wordmark is ink above the waterline and blue below it.

| Frame | Node |
|---|---|
| LB-01a, phone, every row | 261:17 |
| LB-01a, phone, first screen (390 x 844) | 261:262 |
| AUTH-01a, phone | 261:851 |

Its colors are the variables `Refresh A+B · Board and chart`, names start `ab/`. Text on the blue band is 7.6:1 or better. Pictures are in `directions/ab/`.

## Sign-in and the lake lines

AUTH-01a on a phone was added to A (261:806) and B (261:829) as well. `directions/compare-a-mix-b-390.png` shows A, the mix and B side by side, leaderboard and sign-in.

The lakes are in `directions/lakes/`: `lake-1.svg` to `lake-3.svg` with fine lines, `-heavy` with two depth lines, and `all-three.png`. These first sign-in drafts use lake 2. Home's lakes came later, on the A pages.

**After Kayden's reaction, 29 Dec 2026:** the boxed lake and the cut-through wordmark are out. Four drafts with the lake behind the whole screen are on the A+B page, with the plain name as the logo. They're shown together in `directions/ab/AUTH-01a-light-390-backgrounds.png`.

| Draft | Node |
|---|---|
| 1. Whole lake, below the form | 262:259 |
| 2. Whole lake, turned to fill the screen | 262:286 |
| 3. Big lake, running off the edges | 262:313 |
| 4. Big lake, on blue | 262:340 |

Lowest text contrast measured on a lake line: 8.8:1 on white, 7.3:1 on blue.

## Refresh · Logo ideas (page 263:2)

Eight ideas on one sheet (263:49), each large and at sidebar size; the first is today's plain name. Picture: `directions/logos/logo-ideas.png`. A picked logo ships as a drawing, so it needs no extra font file. The older cut-through wordmark is now only on the first A+B sign-in.

## Round 2 with lake 1

Kayden asked to see lake 1 on sign-in and in the logo instead of lake 2 (29 Dec 2026). Lake 1 was redrawn first, with today's shoreline, its causeway, and north at the top.

| Draft | Node |
|---|---|
| Sign-in 1. Whole lake, logo A | 264:196 |
| Sign-in 2. Whole lake, turned, logo A | 264:229 |
| Sign-in 3. Big lake off the edges, logo C | 264:262 |
| Sign-in 4. Big lake on blue, logo A | 264:294 |
| Logos A to D, one sheet, on the Logo ideas page | 264:78 |

Pictures: `directions/ab/AUTH-01a-light-390-backgrounds-2.png` and `directions/logos/logo-ideas-2.png`. The colors are the same as in round 1, so the contrast figures above still hold.

**Kayden picked sign-in 2, logo A and the phone icon (logo D)**, and then direction A for the whole look. All three were redrawn in A's black on the A pages; the drafts here stay in blue as the record.

## Refresh · Sign-off (page 286:2)

Stage 7, 30 Dec 2026: every final picture of the new look on one page, for Kayden's comments. The pictures come from the full capture of the app at 9e8c02e, with demo data only. Each screen has a phone picture (390 x 844) and a computer picture (1440 x 900), each with dark on the left and light on the right. SUB-01e has only the computer one.

| Section | Node | Rows |
|---|---|---|
| Start here (how to comment, and the six main screens) | 288:50 | 6 |
| Home | 286:25 | 4 |
| Tournament | 286:98 | 14 |
| Leaderboard | 286:151 | 10 |
| Submit a catch | 286:203 | 10 |
| My catches | 286:316 | 22 |
| Judging | 286:439 | 24 |
| Organizer | 286:582 | 28 |
| Profile and club rules | 286:625 | 8 |
| Sign in | 286:663 | 7 |

The nine other rows in `screens.md` have no picture: the app has no such screen (EVT-02l, LB-02c, JDG-01d, SYS-01a, SYS-02a, SYS-03a), or it can't be reached with demo data (LB-01b, JDG-01e, SYS-04a).

Later fixes don't change these pictures. If a comment leads to a change, that row's picture gets replaced.

Replaced on 31 Dec 2026, from the app with main merged in: EVT-02a and EVT-02h at 1440 px (Join and Rejoin now show on a computer), and PRF-01g at both widths (the Look switch). The gate review's fixes (`review/gate-findings.md`) changed none of the screens compared at these two sizes, so the other pictures stay.
