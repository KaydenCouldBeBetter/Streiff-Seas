# The gate review: findings and what happened to them

Stage 8 of `../redesign-playbook.md`, 31 Dec 2026 and 1 Jan 2027. Three reviewers from three providers looked at the refresh with the current main merged in, each separately, and changed nothing. Everything marked Fixed is on this branch.

## Scores

| Reviewer | Round 1 | Round 2 | Round 3 | Round 4 | Last check |
|---|---|---|---|---|---|
| Claude Opus 5.5 | 8.5, ready | 7.5, not ready | not asked | 9, ready | 9, ready |
| GPT-6.3 Astra | 7.5, not ready | 7.5, not ready | 8, not ready | 8, not ready | 9, ready |
| Third seat, a free model | no score | 8.5, ready | not asked | 9, ready | 9, ready |

The third seat was Muse Ember in round 1. It hung and was stopped, and it keeps what it's sent for 30 days, which the playbook doesn't allow. DeepSeek V4.1 Flash, which keeps nothing, took the seat from round 2.

## Findings

Every one was reproduced before it was fixed. Most only show with large text or zoom; G-4, G-6 and G-11 also show at normal size.

| ID | Round | Severity | Finding | Outcome |
|---|---|---|---|---|
| G-1 | 1 | block | At 200% text on a 320 or 360 px phone, the place and the total printed over each other on the leaderboard | Fixed: pounds and ounces take a line each when both don't fit |
| G-2 | 1, 2 | block | A long tournament name in large text left almost nothing of the page between the pinned title and the bars: at 200% first, then at 150% on 360 px | Fixed in the new look: under 17em of width the whole page scrolls |
| G-3 | 1 | should | A catch retracted while the judge's approval was NOT SENT still said "until Retry gets through", with no Retry | Fixed in both looks |
| G-4 | 1 | should | At 1024 to 1100 px, a species on two lines touched the gauge in the leaderboard's table | Fixed: the row grows |
| G-5 | 2 | block | Where the page scrolls (G-2's fix), Tab could stop on a field hidden behind the bottom bar | Fixed: a field stops above the bar |
| G-6 | 2 | block | "T-12" ran over the angler's name | Fixed: the column grows with the place, and is as wide as before for the others |
| G-7 | 2 | should | Switching looks with large text left the Look switch off screen | Fixed: it stays in view |
| G-8 | 2 | block | Zoomed to 200% on a 320 px phone, Submit's bar took 63% of the window | Fixed: under 13em of width, Submit's bar scrolls with the page. The tallest bar that stays put is the judge's, at 47% |
| G-9 | 3 | block | With large text, the arrow keys could pick a species that was hidden behind the Send bar | Fixed: the whole row scrolls into view. The organizer's tick boxes work the same way |
| G-10 | 3 | should | A font that loaded late pulled the page back to the Look switch after the member had moved on | Fixed |
| G-11 | 4 | block | On Profile, the heaviest and the longest fish ran into each other at 320 and 360 px with normal text, and at 390 px with 125% | Fixed: they share a row only while each number fits its half, and stack if not. At 390 px the demo's fish still fit, as in the sign-off pictures; a much heavier one stacks |
| G-12 | 4 | should | G-8's first fix left the judge's Retry far off screen after an approval that wasn't sent. With large text, the message itself landed above the screen too | Fixed: both are on screen |
| G-13 | Last check | should | With wide text spacing (WCAG 1.4.12) a heavy fish lost its unit on Profile on a small phone, and at 200% text a tournament name that's one long word lost its last letter | Fixed after the last check, by two small changes to `look.css` that no reviewer has seen. Tested before and after, at five sizes |

## Checked

- Tabbed through the tournament, Submit, Profile and the judge's review at 14 combinations of window and text size, from 160 x 422 px at 100% to 430 x 932 px at 150% and 390 x 844 px at 200%. No focused control is covered.
- Looked for text printed over other text on the 123 screens the capture tool reached, at 320 and 360 px with normal text and 390 px at 125%: none. The same check catches G-11's old layout.
- Measured the bottom bar on Edit catch, Add photos, Withdraw, Correct and Change decision at 160 x 422 px: 45% of the window at most, and no focused control behind it.
- At normal text size nothing moved on a 390 px phone, a tablet or a computer: 15 screens at 390, 820 and 1440 px are the same, pixel for pixel, with the stylesheet from before this review and with today's.
- Typecheck, build and the token checks are green, and 1453 tests pass, with main merged in.

## Not changed

| What | Why |
|---|---|
| A name near the 120-letter limit, with text at 130% or more on a wide phone, still leaves a small page | Main has the same limit, and organizers choose the names |
| The original look's bars with large text | It works as it does in main today, on purpose |
| In a "T-12" row the angler's name starts a few pixels further right than in the others | It only happens with ties at 10th place or lower |
| A late font could still move the page back to the Look switch once, after a key pressed in the same instant or a scrollbar dragged with the mouse | Rare and harmless |

## Not checked

iPhone Safari, VoiceOver and the on-screen keyboard on a real phone. They are Kayden's checks.
