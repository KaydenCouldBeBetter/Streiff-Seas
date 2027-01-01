# Round 1: brief for the critics

Stage 6 of `../redesign-playbook.md`, 30 Dec 2026. Every screen is now in the new look. Two critics from another provider look at all of it, separately, and change nothing. Findings and what happened to them: `round-1-findings.md`. There are two rounds at most; round 2 only re-checks what changed.

| Critic | Looks for |
|---|---|
| Visual, GPT-6.1 Terra | Order of importance on each screen, sameness, drift from the drawings, the list of what fails a mockup |
| Accessibility and rules, GPT-6.2 Sol | `screens.md` rows and §0's visibility facts, the outdoor and access rules, WCAG 2.2 AA, and the code behind the look |

## What to look at

| Set | What it is |
|---|---|
| Captures | Every `screens.md` row the screenshot tool can reach, at 390 and 1440 px, light and dark, plus its axe results and coverage list |
| Conditions | One typical layout of each screen at 320 px wide, at 200% text, at 320 px and 200% together, at 800 px, and in grayscale |
| Drawings | `../directions/a/`, the five anchor screens and Home as Kayden approved them |
| Today's look | The same rows in `../baseline/` |

The captures are too many for the repo, so only the sheets that a finding needs are committed.

## The rubric

1. `../brief.md` sections 5 to 7, and section 9: banned looks, broken rules and the two-second test.
2. `../../screens.md`: each row's states, controls and words, and §0.
3. `../tokens/build-notes.md`: how the look is built, and the choices the drawings didn't settle. Disagreeing with one is a fair finding; say why.
4. The design-critique checklist: hierarchy, grouping, alignment, consistency between screens, feedback, error prevention.

`../../decisions.md` wins over all of these.

## What to report

- **First look:** for each anchor screen (LB-01a, SUB-01a, JDG-02a, EVT-02d, AUTH-01a, EVT-01a), the first two things noticed in two seconds, and what you think you should do next there.
- **At most five problems, worst first.** Each one has a severity (**block**: can't ship like this; **should**: fix before it ships), the picture it's in, the rule it breaks, and a fix concrete enough to build.
- **Smaller notes,** one line each, only if they're real.
- **What you checked and found right,** in a few lines, so nobody checks it again.
- Say what you couldn't check. Don't guess at it.

## Already known, not findings

| What | Where it stands |
|---|---|
| Join and Rejoin are hidden from 600 px up | In the original look too; a bug of its own, not part of the refresh |
| "6 of 5 counted": the Fish counted setting is ignored | Open item 29 |
| EVT-02i's "Rejoining has closed" is missing | In the original look too |
| All fonts together are over the 352 KB limit | Trimming Inter is left for build-out |
| The Profile control that switches looks isn't there | Its words come first (`../../decisions.md` 2026-12-29) |
| Retract is a bottom sheet on a wide window too | The same as today's app |
| Which screen has which lake, black and white, the logo, the blue phone icon | Kayden's decisions |
| axe's `label-content-name-mismatch`, `aria-prohibited-attr` on the export's hash, `heading-order` on Change decision | In the original look too |
| Real sunlight, iPhone Safari, VoiceOver | Kayden's checks. Kayden chose to skip the outdoor test before building |

## Found by the lead before the critics

| ID | Finding | Outcome |
|---|---|---|
| L-1 | On a tablet, the build line on Home sat on top of "Club rules" when the list filled the screen | Fixed: the space for the lake never takes less than it covers |
| L-2 | With a sheet or dialog open, Tab moved on to the buttons hidden behind it (WCAG 2.4.11). The original look did the same | Fixed for both looks: everything outside the pop-up is inert while it's open (`web/src/lib/useModal.ts`) |
| L-3 | At 200% text, the photo time ran off the screen on an angler's catches, "My catches" was cut short beside History, and so was the photo's label at 320 px | Fixed: each one wraps |

The captures were taken just before these fixes. The condition pictures were taken after them.
