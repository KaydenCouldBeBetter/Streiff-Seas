# Round 1: findings and what happened to them

Stage 6 of `../redesign-playbook.md`, 30 Dec 2026. The brief is `round-1.md`. Every screen was looked at, in the new look: 506 captures at 390 and 1440 px, light and dark, and one typical layout of each at 320 px, at 200% text, at both together, at 800 px and in grayscale.

Severity: **block** (can't ship like this), **should** (fix before it ships). Everything marked Fixed is on this branch, in the commit that adds this file, unless it says otherwise.

**Who looked.** The visual critic was to be GPT-6.1 Terra, but it stopped after a sample three times (13 of 81 sheets, then 9 of 84), so those reviews don't count. GPT-6.3 Astra did it instead, in four parts, and opened every sheet; the playbook allows Astra when a stage stalls. GPT-6.2 Sol judged accessibility, the rules and the code. None of them saw another's notes.

**The two-second test passed.** On all six anchor screens, the four critics who were given them noticed first what the brief asks for, and named the right next step.

## Visual critics

| ID | Severity | Where | Finding | Outcome |
|---|---|---|---|---|
| V-1 | block | ORG-03a, 03b, phone | "Build dev" printed through the organizer's form | Fixed in both looks: when the button bar scrolls with the form, the build line goes under the form |
| V-2 | block | JDG-02b, 02j, from 600 px | After a catch changed, or an approval wasn't sent, the message was above the photos and the buttons far below. A judge could press Approve or Retry without seeing it | Fixed in both looks: the message is right above the buttons and scrolls into view. Cancel sits next to Retry. On a phone the buttons are always on screen, so it stays at the top |
| V-3 | block | ORG-02, 03, 200% text | The end date's AM or PM was cut off | Fixed: the field's text stops growing before it runs out of room |
| V-4 | block | JDG-01, 200% text | Pending, Verified and Rejected were cut off | Fixed: they go one under the other, 48 px each, and the picked one keeps its thick bar. Also A-2 |
| V-5 | block | PRF-01, 200% text | The weekly and finishes charts cut off their labels | Fixed in both looks: the chart grows with the text |
| V-6 | block | MY-02, LB-02, 320 px and 200% text | The photo's caption covered part of the fish. It came from the lead's own fix, L-3 | Fixed: at that size the caption goes under the photo |
| V-7 | should | LB-01, phone | Six full rows fit; the approved drawing fits seven | Fixed: seven, with 13 px less above the rows, 2 px less per row and 4 px less in the tab bar |
| V-8 | should | JDG-02c, 02e | "Retracted" twice, in two gray bands | Fixed in both looks: one band, both sentences |
| V-9 | should | MY-03, JDG-04 | The ruled edge spread to screens the brief doesn't list | Fixed: only Submit a catch has it. The other two have a plain edge |
| V-10 | should | PRF-01 | A line ran through "6th" on the finishes chart | Fixed: a point's label sits on the page's own color |
| V-11 | should | ORG-01 | "Couldn't load the tournament" was plain gray text, and no offline band | Fixed. It also showed while the page was still loading, in both looks; now it says Loading… until it has failed. The same words on an angler's catches are a band too |
| V-12 | should | MY-02, LB-02, dark | The frame on the picked small photo disappeared against a light photo, and two photos stretched across a wide page became strips | Fixed: a gap between frame and photo, and from 600 px small photos of 112 by 80 px |
| V-13 | should | LB-01, desktop | Names were smaller and lighter than in the approved drawing | Fixed |
| V-14 | should | SUB-01, tablet | The two photo targets took half the width | Fixed: two wide columns |
| V-15 | should | JDG-04a, desktop | Correct covered the scale's photo while asking what it shows | Fixed: it opens over the queue instead, with the photos and facts in view beside it |
| V-16 | should | PRF-01, desktop | Each count sat closer to the next status than to its own | Fixed |
| V-17 | should | Desktop and tablet | The sidebar's black Submit a catch competed with the page's own main button | Fixed: it's an outline when the page has one |
| V-18 | should | LB-01, EVT-02, 200% text | "oz" was left alone on its own line | Fixed |

Smaller notes, all fixed: Correct is as tall as Reject and Approve. A time keeps its AM or PM, a weight its unit and a day its month. At large text the arrow no longer crosses "Largemouth", Download fits its button, Cancel has its own line in a sheet, the photo targets have room at the top, `late_submit` stays whole and example text isn't cut off. On a wide window "Nothing pending" has space beside the sidebar, the reason a button is off is above it, entries start in line with their title, the judge's review shows its status once, Open queue is centered in its row, and every back arrow lines up with its title. The gray of Final is also used for "Closed" on Manage.

**Not changed, and why**

| Note | Why |
|---|---|
| Underline the names on the leaderboard, because they open something | The drawing Kayden approved has none, and the whole row is the button |
| 8 px between species rows, and between the two weight formats | The approved drawings have ruled rows and joined boxes. Each target is at least 48 px tall |

## Accessibility, rules and code critic

| ID | Severity | Where | Finding | Outcome |
|---|---|---|---|---|
| A-1 | block | SUB-01, 400% zoom | In a window 320 by 256 px, the title and the pinned bar left 20 px for the form (WCAG 1.4.10) | Fixed in both looks, for every phone screen: in a window less than 416 px tall (at normal text size) the page scrolls, and the bars scroll with it |
| A-2 | block | JDG-01, ORG-07, 320 px and 200% text | Cut-off filters and Download | Fixed, with V-4 |
| A-3 | should | JDG-03a | Making the window wider or narrower than 1024 px while Reject is open loses the reason that was typed | Not changed: it's in the original look too, and isn't about looks. Reported to Kayden |
| A-4 | should | Every phone tab | In Windows high contrast, nothing marked the open tab | Fixed: a real line, and the same for the sidebar and the judge's filters. Checking it showed the browser painting over the words above the huge numbers; fixed too |
| A-5 | should | LB-01 | Your place had no crown when you lead (decisions.md 2026-10-05) | Fixed in both looks. It's beside the words "Your place", so pounds and ounces still fit |

Smaller notes, both fixed: a leaderboard row could slide from the wrong spot when a row had changed height just before. Club rules, a catch's history, a final tournament's entries and the two sending screens can now be scrolled with a keyboard in Safari too, in both looks.

## Confirmed as right

- Dark keeps the same order of importance as light, and no problem was found only in dark.
- Every status can be told apart in grayscale, by its words and its icon.
- Another angler's page showed only their verified catch and no flag codes, and a withdrawn entry stayed off the board.
- Sign-in text over the lake's lines has at least 7:1 contrast in both themes; the lowest measured was 7.10:1.
- Focus goes into a sheet or dialog, stays in it and returns to the button that opened it.
- A sheet opens in 200 ms, and in none with Reduce Motion.
- No banned look came back: no stat tiles, no clip art, no stacks of rounded cards.

## Not checked by anyone yet

Safari on an iPhone, VoiceOver and real sunlight. Those are Kayden's. The nine rows the screenshot tool can't reach are listed with its captures. One capture was wrong (MY-02g at 1440 px showed a verified catch); the tool now opens the rejected one, for round 2.
