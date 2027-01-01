# Round 2: findings and what happened to them

Stage 6 of `../redesign-playbook.md`, 30 Dec 2026, the last of its two rounds. The brief is `round-2.md`. Everything marked Fixed is on this branch, in the commit that adds this file.

**Who looked.** GPT-6.3 Astra did the visual review in three parts and opened every picture it was given: 26 before-and-after sheets, 252 phone pictures and 196 wide ones, plus full-size pictures of anything unclear. GPT-6.2 Sol tested round 1's accessibility fixes in Chromium and read every changed line.

**The result.** No block from anyone. All 18 of round 1's visual findings are fixed, and no fix broke a screen. Four "should" findings, all about behavior rather than looks, and all fixed.

## Findings

| ID | Severity | Where | Finding | Outcome |
|---|---|---|---|---|
| B-1 | should | JDG-01, JDG-02, wide window | A message such as "This catch changed" was drawn twice, and followed the judge to another catch when the filter changed. A screen reader wasn't told about it. After NOT SENT, the keyboard's focus was lost | Fixed in both looks: a message belongs to its catch and goes away with it, "Approved" is said once, above the list, every outcome is announced once, and Retry takes the focus Approve had |
| B-2 | should | JDG-04, wide window | Closing Correct with Escape scrolled the page to the top, which left the button that opened it off screen. Today's app does it too | Fixed in both looks: opening or closing a form over the page leaves the page where it was |
| B-3 | should | LB-01, high contrast | The crown was white on white | Fixed, in light and dark high contrast |
| B-4 | should | PRF-01 | A chart that was already open didn't follow a change in text size | Fixed in both looks |

## Smaller notes, all fixed

- At 200% text Cancel now has its own line above a sheet's title, also at 390 px.
- The code word's explanation, past results, a catch's history and the "Join first" pop-up keep a time with its AM or PM and a weight with its unit.
- A retracted catch says so once. "Avery M. retracted this catch, so it can't be judged." is enough.
- An archived photo that's picked keeps its gray.
- On a wide window, what's missing is above Send catch, and why Save changes is off is above it on Profile, in both looks.
- The original look got two of round 1's fixes too: the judge's filters and the export buttons stack at large text, and in high contrast the open page and the picked filter are underlined.
- Manage could show "Couldn't load the tournament" because of a request it had already replaced.
- The screenshot tool didn't wait for LOADING in capitals or for "Loading the queue…", and it mistook "Uploading…" for loading.

## Not changed

| Note | Why |
|---|---|
| In the original look at 320 px and 200% text, the tab bar's labels run into each other | Today's app does the same. The new look, which will be the default, hides them at that size |

## How the fixes were checked

- The judging messages: 12 runs in Chromium at 390, 800 and 1440 px with made-up server replies, so nothing was judged. Each one looked at where the message is, what's announced, where the focus is and whether it's on screen.
- The rest: before-and-after pictures, in both looks where both changed, at 320 and 390 px, 100% and 200% text, and in light and dark high contrast.
- Typecheck, 1432 tests, the build and the token checks.

Round 2 is the last round, so nobody outside has looked at these last fixes.

## Not checked by anyone yet

Safari on an iPhone, VoiceOver and real sunlight. Those are Kayden's.
