# Brief review: findings and what happened to them

Stage 1 of `../redesign-playbook.md`. The brief went through the Elephant-Goldfish review first (reviewers with no chat history, all on Claude), then two critics from another provider. Each row says what the lead did with the finding. Section numbers are the brief's at v0.7 unless noted.

Severity: **block** (the brief contradicted itself or a project rule), **should**, **nit**.

## Elephant-Goldfish review, 28 Dec 2026

Run without stops, on drafts v0.1 to v0.4. There is no implementation plan in a design brief, so the readiness stage (9) was skipped.

| ID | Stage | Severity | Finding | Outcome |
|---|---|---|---|---|
| E-1 | 5 zoom out, catalyst | block | The rule was a gauge on screens with nothing to measure against, and "a frame, not a gauge" contradicted "shows no value when empty" | Fixed: two named forms. The gauge is only on the leaderboard; submit, review and tournament use a frame that plots nothing (5.1) |
| E-2 | 5 zoom out | should | The tournament page's place and total aren't in the EVT-02d row | Kept, corrected: the app does show them, in the standing card. The `screens.md` row leaves them out. The frame adds no data |
| E-3 | 5 zoom out | should | The leaderboard was drawn on desktop only, but its goals are about a phone in sunlight | Fixed: LB-01a on a phone in every direction (8.1) |
| E-4 | 5 zoom out | should | A sheet opening isn't "data changing" | Declined: the option Kayden picked named it. Section 3 now spells the three out |
| E-5 | 5 zoom out | should | NOT SENT and the connection states had no visual rule, so they could read as a judge's decision | Fixed (6.2) |
| E-6 | 5 catalyst | should | Huge numbers, a rule on every row and more rows compete for the same height | Fixed: only the "Your place" card is huge, and the gauge replaces the row's divider (5.1, 5.3) |
| E-7 | 5 catalyst | should | A true scale hides close races | Fixed: every row shares one end point, so the empty part shows the gap; the totals show the rest (5.1) |
| E-8 | 6 comprehension | should | Screen codes, "total", "shared place", the code word and six states weren't explained | Fixed: word list (1.1) and state table (6.2) |
| E-9 | 7 design | block | Direction A, B and D's rules broke the gauge's own drawing rules | Fixed: what is fixed and what each direction may change (5.1) |
| E-10 | 7 design | block | Today's app would pass the sameness test, because the words pass it | Fixed: words covered, today's screen beside it (9.3) |
| E-11 | 7 design | should | Three of four primaries were blues, and A's feedback would pull the others toward it | Fixed: ink, chart blue, junebug, blue-leaning teal; only fixes to how things work carry over (8.1, 8.2) |
| E-12 | 7 design | should | The gauge had no rule for an early tournament, one angler at zero, equal totals split by the tie-break, or a leader change | Fixed (5.1), and "shared place" now matches `scoring.md` §8 |
| E-13 | 7 design | should | A 40 px total overflows at 200% text | Fixed: it may stack or break, never shrink or clip (6.3) |
| E-14 | 7 design | should | A ticked frame beside a length could pass for a real scale | Fixed: equal ticks, no numerals, no marker (5.1) |
| E-15 | 7 design | nit | The demo data has no shared place or long name | Fixed: one shared data sheet with the hard cases (8.2) |
| E-16 | 7 structure, style | should | Rules were hard to cite, repeated, or filed in the wrong section | Fixed: numbered subsections, sources moved beside the rules |
| E-17 | 8 zoom out | should | 52 mockups for stage 2, with three directions to be thrown away | Cut to six light screens and one dark per direction; the hard conditions wait for the picked one (8.3) |
| E-18 | 8 zoom out | should | Working values failed a mockup as hard as real rules | Fixed: only sourced rules and a short list fail; the rest are notes (3, 9.2) |
| E-19 | 8 zoom out | should | The status-fill numbers solved what the icon and the word already solve, and forced a solid red chip on everyone | Cut to an aim that stage 3 reports on (6.1) |
| E-20 | 8 zoom out | should | The look-alike letter rule narrowed "anything goes" | Narrowed to the code word (6.3) |
| E-21 | 8 zoom out | should | The contour band adds empty height to the tournament page | Kept in part: the header was in the option Kayden picked. It uses empty space first and adds 40 px at most (5.2) |

## Accessibility and rules critic, 28 Dec 2026

GPT-6.2 Sol, high effort, read-only, on draft v0.5. The lead checked each cited line against the docs and the code before acting. A-1 and A-3 showed the brief contradicting `decisions.md`; the brief now follows it.

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| A-1 | block | The crown and the pinned Submit a catch were required everywhere. `decisions.md` shows the crown only once the leader has a verified fish (2026-10-05), and the button only while submitting is open (2026-11-18) | Fixed (5.3, 9.2 rule 9) |
| A-2 | block | The sending states left out Received and the retry that finds the catch already stored, and didn't say the inputs stay locked | Fixed in the state table (6.2); announced status changes added to section 7. Not taken: drawing all five SUB-02 states in every direction. They belong to stage 4 (8.3) |
| A-3 | block | The code word was allowed in any photo, not either of the two required ones. Catches on someone else's withdrawn entry weren't ruled out of member views. History lines were told to use the status words | Fixed (1.1, 6.2, 7). The rest of the finding repeats `screens.md` rows, which the brief already defers to |
| A-4 | block | Once large text hides the tab labels, the selected tab is shown by color alone, because its bold label is gone. The focus rule covered only the pinned bar | Fixed (7), with WCAG text spacing added. Today's app doesn't hide the labels at all yet, so the refresh builds that rule for the first time. Whether people recognize the icons without labels stays `decisions.md` 2026-10-03's own question |
| A-5 | block | A redesign could keep the look and lose the table headers, field labels, error text or Choose file button | Fixed: one row in section 7 |
| A-6 | block | The gauge used exact totals while the text is rounded, had no scale with no leader, and had no legal tick size for a 2 lb leader on a phone | Fixed: drawn from the rounded total on screen, a plain divider before the first verified fish, and one tick rule that always gives an answer (5.1) |
| A-7 | block | A 20 px target or a 2:1 control edge would only have been a note, while the playbook fails both | Fixed (9.2 rule 4) |
| A-8 | should | The outdoor check had no repeatable task | Fixed: the sun test (9.3), as part of the outdoor try-out the playbook already plans at stage 4 |

## Visual critic, 28 Dec 2026

GPT-6.1 Terra, high effort, read-only, on draft v0.6 with today's screenshots beside it. Its first impression, before it opened the brief: "clear and usable, but it feels like a generic utility: the same blue, rounded panels and heavy headings appear everywhere."

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| V-1 | block | The four directions differed in fonts and colors only, so B and D could meet as blue technical charts, and C could be today's app in purple | Fixed: a layout row in 8.1, required on every anchor screen |
| V-2 | block | Seven rows on the phone leaderboard was an aim nobody had checked | Checked: the rows have about 531 px, so 75 px each. It fits only if the pending chip shares a line. The brief now says so, asks each direction for its count, and bars shrinking or hiding content (6.4) |
| V-3 | should | Fine ticks under every row could turn into noise, and the frame had no size | Fixed: ticks 12 px or more apart, a 2 px minimum for the value, the frame 8 to 12 px tall and once per screen (5.1). The phone leaderboard is drawn full length (8.3). Not taken: a fixed 2 to 3 px line for everyone, since how the value is marked is each direction's own |
| V-4 | should | B's italic serif risks quaint, D's narrow readouts risk glare, and colors were only going to be tried in sunlight at stage 4 | Fixed: starting fonts changed (8.1), and Kayden looks at the four phone leaderboards outdoors before picking (8.2) |
| V-5 | should | The pinned area at the bottom takes a lot of the submit and review screens | Fixed (6.4) |
| V-6 | should | The two-second test could pass a giant card that drowns the standings, and the sameness test could pass a few ticks | Fixed (9.3) |
