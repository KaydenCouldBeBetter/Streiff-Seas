# SUB-01 in the real app: findings and what happened to them

Stage 4 of `../redesign-playbook.md`, 29 Dec 2026. Two critics from another provider looked at Submit a catch (SUB-01) and what happens to a send (SUB-02) in the new look, without seeing each other's notes. GPT-6.1 Terra judged the pictures against the drawings and the brief. GPT-6.2 Sol judged accessibility, the rules and the code. Pictures: `../renders/`.

Severity: **block** (don't try it outdoors like this), **should** (fix before the refresh ships).

## Before the critics, found by the lead

| ID | Finding | Outcome |
|---|---|---|
| L-1 | Ounces were cut off at 320 px and at 200% text, and the eighths arrow ran out of its box | Fixed: less padding on small phones; the two boxes stack when a number wouldn't fit in half the width |
| L-2 | At 200% text the code word's note was squeezed into a narrow column, "Cancel" touched the sheet's title, the back link was cut to "Tourname…" and "Back to the tournament" was cut off | Fixed: each one wraps or gets more room |
| L-3 | At 320 px the lock icon stayed behind when "Locked until sent" moved to the next line | Fixed: they move together |

## Visual critic

It noticed the code word and the two photo targets first on SUB-01a, and the NOT SENT band first on SUB-02c, and named the right next step on both. It found no unintended difference from the drawings.

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| V-1 | block | NOT SENT says the catch "didn't reach the club", but after a timeout the app can't know that | Not changed here: the refresh keeps every word, and Retry already handles a catch that did arrive. Kayden kept the words, 29 Dec 2026 (Open item 34) |
| V-2 | should | After fishing closes, the line saying a later fish is flagged and doesn't count is missing | Confirmed, and missing in the original look too. It adds words, so it isn't part of the refresh. Added to both looks on 30 Dec 2026, on its own branch (Open item 33) |
| V-3 | question | With the weight field focused, the help line sits partly behind the pinned bar. Can it be scrolled clear? | Yes: the page scrolls above the bar, so its last line always clears it |

## Accessibility, rules and code critic

| ID | Severity | Finding | Outcome |
|---|---|---|---|
| A-1 | block | On a page that isn't https, Send in the try-out page fails without a word, because browsers offer `crypto.randomUUID` only on https | Fixed in the try-out page. The app itself is always served over https |
| A-2 | should | In Windows high contrast, the focus ring and the buttons' edges disappear | Fixed for the new look: real lines instead of shadows and fills. The original look still has the gap |
| A-3 | should | "Leave without sending" can be cut off at 320 px with 200% text, and it sits 4 px from Retry where the brief asks for 8 | Fixed, both |
| A-4 | should | All fonts together are 471 KB; the brief's limit is 352 KB, and a phone in the new look still loads Inter | Accepted for now: it's the trimming left for build-out (`../tokens/build-notes.md`, Fonts). It has to be done before the refresh ships |
| A-5 | should | SUB-01c's after-window line and SUB-02e's reason are missing | Confirmed, in both looks. Both added on 30 Dec 2026, on their own branch (Open item 33) |
| A-6 | should | When the phone won't store the choice, `?look=new` came off the address anyway, so a reload lost it | Fixed: the address keeps it. The start-up step now has its own tests |
| A-7 | should | Phones in the original look fetched the new look's NOT SENT icons | Fixed: only the new look fetches them |
| A-8 | should | `test/tokens.test.ts` changed without a matching doc row (`CLAUDE.md`) | Reported to Kayden. The test is part of this refresh and isn't on main; only the path of the file it reads changed, because `tokens.css` moved into `web/src/` |

It confirmed from the pictures and the code that status never rests on color alone, that the focus ring is clear in normal use, that Send and Retry are at least 48 px tall, that the result's title is still read first, and that the original look can't change through the new styles.

**Not checked by anyone yet:** Safari, VoiceOver and real sunlight. Those are Kayden's, on an iPhone.
