# Data sheet for the leaderboard mockups

Every direction draws LB-01a with exactly this data (`brief.md` §8.2, step 1), so the only thing that differs between them is the look. The names are made up. Places and totals come from `computeStandings` in `web/src/lib/scoring.ts`, given only each angler's best 5 verified fish, because the app itself still adds up the best 10 (`decisions.md` Open item 29).

**Tournament:** Fall Bass 2026. Subtitle: "Weight · best 5 · Week 5 of 7 · 11 anglers". Badge: Live. Window closes Sun, Jan 10, 8:00 PM. Submit by Mon, Jan 11, 8:00 PM.

**Viewer:** Avery Montgomery-Lee, the tournament's judge. So the tab bar and sidebar include Judge, and the viewer's row has the Judge tag and "(you)".

| Place | Angler | Counted | Biggest fish | Pending | Total | In lb + oz | Gauge | Verified fish, lb |
|---|---|---|---|---|---|---|---|---|
| 1, crown | Finley T. | 5 of 5 | 4.50 lb Largemouth | | 19.41 lb | 19 lb 6.6 oz | 100% | 4.50, 4.12, 3.88, 3.61, 3.30 (not counted: 3.02, 2.75) |
| T-2 | Casey L. | 5 of 5 | 6.31 lb Largemouth | 2 | 17.59 lb | 17 lb 9.4 oz | 90.6% | 6.31, 3.40, 3.02, 2.61, 2.25 |
| T-2 | Jesse K. | 5 of 5 | 6.31 lb Largemouth | | 17.59 lb | 17 lb 9.4 oz | 90.6% | 6.31, 3.40, 3.02, 2.61, 2.25 |
| 4 | Morgan D. | 3 of 5 | 6.17 lb Largemouth | | 15.88 lb | 15 lb 14.1 oz | 81.8% | 6.17, 5.21, 4.50 |
| 5 | Blake R. | 4 of 5 | 3.99 lb Smallmouth | | 13.77 lb | 13 lb 12.3 oz | 70.9% | 3.99, 3.71, 3.22, 2.85 |
| 6 | Logan P. | 5 of 5 | 6.21 lb Largemouth | | 13.22 lb | 13 lb 3.5 oz | 68.1% | 6.21, 2.40, 1.88, 1.51, 1.22 |
| 7 | Harper W. | 4 of 5 | 5.11 lb Largemouth | 2 | 13.22 lb | 13 lb 3.5 oz | 68.1% | 5.11, 3.40, 2.66, 2.05 |
| 8, you | Avery Montgomery-Lee | 2 of 5 | 5.99 lb Largemouth | 1 | 10.60 lb | 10 lb 9.6 oz | 54.6% | 5.99, 4.61 |
| 9 | Devin H. | 2 of 5 | 5.63 lb Largemouth | 1 | 6.83 lb | 6 lb 13.3 oz | 35.2% | 5.63, 1.20 |
| 10 | Emery S. | 2 of 5 | 3.45 lb Smallmouth | | 5.79 lb | 5 lb 12.6 oz | 29.8% | 3.45, 2.34 |
| 11 | Quinn B. | 0 of 5 | none | 1 | 0.00 lb | 0 lb 0.0 oz | no value | |

**The hard cases in it**
- Casey and Jesse share 2nd: every counted fish is equal. The next place is 4.
- Logan and Harper have the same total and different places, because Logan's biggest fish is bigger. Their gauges are the same length.
- Quinn has nothing verified and one pending fish, so the row shows ticks and no value.
- The viewer's name is 20 characters, on the row that also carries "(you)", a Judge tag and a pending chip.
- The lb + oz column is for the "Your place" card, whose longest total is "10 lb 9.6 oz".

**Gauge ticks** (`brief.md` §5.1), with a leader at 19.41 lb: every 1 lb on a phone, every ¼ lb on the desktop table.

## Rows that fit

Full rows on a 390 x 844 phone, between the column heads and the pinned button. The aim is 7 (`brief.md` §6.4).

| Look | Full rows | Row height |
|---|---|---|
| Today | 5 | 87 px, 119 with a pending chip |
| A. Weigh-in board, draft 1 | 7, exactly | 74 px, pending chip included; 102 for the viewer's row with its long name and tag |
| A+B. Board and chart, draft 1 | 7, exactly | Same as A |
| B. Lake chart, draft 1 | 7 | 72 px, pending chip included |
| C. Calm and native, draft 1 | 7 | 71 px, pending mark included; 96 for the viewer's row |
| D. Instrument panel, draft 1 | 7 | 75 px, pending chip included |

On the 1440 x 900 desktop, today's table shows 10 rows and direction A shows all 11.
