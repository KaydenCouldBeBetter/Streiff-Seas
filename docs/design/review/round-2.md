# Round 2: brief for the critics

Stage 6 of `../redesign-playbook.md`, 30 Dec 2026, the last of its two rounds. Round 1's findings and what was done about each are in `round-1-findings.md`. This round looks only at what changed since: whether each fix works, and whether it broke something else. Nobody changes anything.

| Critic | Looks at |
|---|---|
| Visual, three parts (GPT-6.3 Astra) | Part 1: before and after pictures of every finding. Parts 2 and 3: the new captures of every screen, phone and desktop, for anything a fix broke |
| Accessibility, rules and code (GPT-6.2 Sol) | A-1 to A-5 again, in a real browser where it can, and every changed line of code |

The rubric and the list of things already known are in `round-1.md`; both still apply. So do these decisions made in round 1: leaderboard names aren't underlined, and ruled rows and joined boxes stay without gaps.

## What to report

- **For each finding:** fixed, partly fixed or not fixed, with the picture that shows it.
- **Anything new:** severity (**block** or **should**), the picture, the rule it breaks and a fix concrete enough to build. Only things that are really there, worst first.
- **What you couldn't check.** Don't guess at it.

## What changed, by place

| Place | Change |
|---|---|
| Every screen on a phone | Title 8 px shorter where it has a tag beside it, tab bar 4 px shorter. A window under 26em tall scrolls as a page, without pinned bars |
| Every screen from 600 px | The sidebar's Submit a catch is an outline when the page has its own main button. Back arrows line up with titles. The reason a button is off is above it |
| Leaderboard | Seven rows on the first screen, crown on Your place, bolder names on desktop, totals keep their units |
| Judging | Messages beside the buttons from 600 px, one Retracted band, filters stack at large text, Correct opens over the queue, Correct as tall as Approve |
| Catches | Caption under the photo at large text, frame and size of the small photos, photo above the words at large text |
| Submit a catch | Two wide photo targets on a tablet. The ruled edge is only here |
| Organizer | Build line under the form, date text that fits, Manage's load error, stacked export buttons, entries in line with the title |
| Profile | Charts that grow with the text, counts beside their status, labels clear of the lines |
| Words everywhere | A time keeps its AM or PM, a weight its unit, a day its month |
| High contrast | Lines for the open tab, page and filter; nothing painted over small words |
