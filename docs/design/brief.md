# Visual refresh brief

**Status:** v1.4. Signed off by Kayden on 29 Dec 2026 as v1.0. Changes the same day: v1.1 lets the sign-in lake sit behind the screen, and v1.2 records the pick, direction A, and its logo (both Kayden's, `decisions.md`). v1.3 is the lead's: section 6.1 leaves Retracted out of the primary-color distance. v1.4 is Kayden's: section 5.2 takes the lake off the tournament page and puts it in empty space, Home first. Reviewed by two critics, at v0.5 and v0.6 (`review/brief-findings.md`); v0.8 added only the decision on the lakes, and v1.0 is v0.8 unchanged. Stage 1 of `redesign-playbook.md`. Author: the design lead (Claude), from Kayden's answers on 28 and 29 Dec 2026.

Every screen in the refresh is judged against this file. If it conflicts with `docs/decisions.md`, follow `decisions.md`. If it conflicts with `docs/screens.md` on a flow, a state or wording, follow `screens.md`.

## 1. The problem

Streiff Seas is a members-only scoreboard for a fishing club of about 15 anglers who compete in six-week tournaments. Anglers submit catches from a phone, often outdoors with wet hands. A judge approves or rejects each one. Everyone watches the standings change.

The app works, and its structure is sound. Two things are wrong with how it looks:

1. **It looks generic.** Inter, one blue, white space and stacks of rounded cards. Change the name and it could be any app. Nothing in the design comes from this club or from fishing.
2. **It looks a step behind.** Spacing, type sizes and components were built screen by screen, so they don't line up as one system.

The refresh fixes both without changing what any screen does.

### 1.1 Words used in this brief

| Word | Meaning |
|---|---|
| Screen codes, like LB-01a | One row of the table in `docs/screens.md` §2: the screen, then a letter for its state. Read the row before drawing the screen |
| Total | The sum of an angler's best verified fish. The tournament sets how many count: 10 under the club's rules, 5 in the demo's live tournament |
| Shared place | Anglers who are still level after the tie-break, which compares their biggest fish, then the next, and so on. Each shows the same place ("T-2"). Equal totals alone don't mean a shared place |
| "Your place" card | At the top of the leaderboard: the viewer's own place and total |
| Standing card | The same two numbers on the tournament page |
| Code word | An optional word the organizer sets. It must be on a card in either of the two required photos. It shows on the submit screen and the judge's review |
| Demo data | What `scripts/seed-demo` creates: 12 made-up anglers, one live tournament and two finished ones. Captures of it are in `docs/design/baseline/` |
| Tokens | The one shared list of named colors, sizes and spacing that every screen uses |
| Contrast, like 7:1 | How strongly text or a shape stands out from its background. 1:1 is invisible, 21:1 is black on white |
| Color distance | A CIEDE2000 score for how different two colors look. 0 is identical |

## 2. Goals and limits

**Goals**
- Someone who sees one screenshot with the words covered can tell it's a fishing tournament, not a template.
- On a phone in sunlight, at arm's length, your own place and total are the first things you read on the leaderboard.
- Submitting a catch is at least as easy as today: no added step, no smaller target, no weaker contrast.
- One system: every color, size and spacing on every screen comes from the tokens.

**Out of scope:** new screens, changed flows, changed wording, changed rules, new runtime dependencies. If a look seems to need one of these, it goes to `decisions.md` Open items and the look is redrawn without it.

**Deadline:** merged before the practice tournament, or it waits until after tournament #1 (`decisions.md` 2026-12-28).

## 3. What Kayden decided

| Topic | Decision (28 Dec 2026, the lakes 29 Dec) |
|---|---|
| What to fix | It looks generic; modernize it. The bones are fine |
| Primary color | Reopened. A direction may leave the deep-water blue of "Clear Water" (`decisions.md` 2026-10-03) |
| Directions | Four, one per feel: sports scoreboard, outdoors and water, calm and native, instrument panel. In Figma only |
| Club character | From four places: the home water, the gear, the rivalry, the Streiff Seas name |
| Signature | The bump-board rule leads. Depth contours back it up |
| Lakes | The contours are drawn from the club's real home lakes. The lakes are never named |
| Density | Split by job: roomy where you act, tight where you read |
| Motion | Only when data changes: a row moving, a status changing, a sheet opening. About 200 ms |
| Typeface | Anything goes. Each direction picks its own fonts |
| Keep | The crown on 1st place. The layout skeleton: tab bar on phones, sidebar on desktop, pinned Submit a catch, the leaderboard as a table on wide screens. Amber, green and red for pending, verified and rejected |
| Free to change | Dark mode's current look. Each direction redraws it from its own palette |
| Banned | AI-app defaults, clip-art fishing, the corporate dashboard (section 9.1) |
| How to work | Show a working draft and adjust it. No reference boards |

Kayden has picked three lakes, and all three are drawn from sources we may use (`directions/lakes/README.md`).

Every number below that isn't in this table or credited to a source is the lead's working value. Missing one is a note, not a failure, and stage 3 may change it with the reason written down.

## 4. Principles

Each has a cost, so a reviewer can tell whether the work followed it.

1. **The measurement is the hero.** A fishing tournament is numbers off a scale or a board. Fish weights, lengths and places stand out most on every screen that shows them, through bolder type and stronger contrast first, and larger type where there's room. *Cost:* titles, names and labels get quieter.
2. **Character comes from the gear, drawn plainly.** Tick marks, scales and chart lines, not pictures of fish. *Cost:* nobody gets a mascot, and the look needs precise drawing to work.
3. **Sun first.** Light theme is designed first and checked outdoors. Dark follows. *Cost:* some subtle, low-contrast ideas that look good on a desk monitor are out.
4. **Roomy to act, tight to read.** *Cost:* two spacing scales to keep straight instead of one.
5. **Decoration stays off the data.** Texture lives where there's nothing to read. *Cost:* the busiest screens have the least decoration, so their character has to come from type and the rule.

## 5. The signature

### 5.1 The bump-board rule

A bump board is the measuring board an angler lays a fish on: a ruled edge with tick marks and a stop at zero. The rule is that edge, drawn flat. It has two forms:

- **The gauge** draws a value as a length from zero. Only the leaderboard uses it, because only there does the screen show something to measure against: the leader's total.
- **The frame** is the ticked edge with its zero stop and a number sitting on it. It plots nothing.

| Screen | Form | What it does |
|---|---|---|
| Leaderboard (LB-01) | Gauge | The bottom edge of each angler's row, in place of the divider line. Full width is the leader's total |
| Submit a catch (SUB-01) | Frame | The edge of the measurement field |
| Judge's review (JDG-02) | Frame | The edge under the claimed weight or length, the number the judge checks against the photo |
| Tournament (EVT-02) | Frame | The edge under your place and total, on the standing card |

No other screen uses the rule. The rest carry the look through type, color and ruled rows.

**The gauge: fixed in every direction**
- It starts at zero and is never stretched to make a gap look bigger. Every row starts and ends at the same two points, so the empty part at the right is how far behind the leader that angler is. A close race can be under a pixel apart; the totals show it.
- It sits inside the row's height and is 6 px tall at most. The value is at least 2 px thick, and the zero stop is easy to see.
- The value stands out from the empty part without relying on hue: 3:1 contrast or better between them, or a height difference of 3 px or more. It has 3:1 against the background too.
- A tick is a round number of pounds or inches: the smallest of ¼, ½, 1, 5, 10 and 25 that keeps ticks 12 px or more apart. No numerals.
- Only verified fish count. An angler with none shows ticks and no value. Before the first verified fish there is no leader to measure against, so rows keep a plain divider line.
- It's drawn from the total as the viewer sees it, rounded the same way. Totals that read the same draw the same gauge, even when they get different places. The place number shows the order.
- When there's no room, at 320 px or 200% text, the gauge gives way before any text does.
- When the leader's total changes, every gauge redraws at once, with no animation.
- The highlight on the viewer's own row, and the focus ring, never move or cover it.

**The gauge: free for each direction:** how the value is marked (a solid line, alternating blocks, a line ending in a pointer), the weight of the ticks, and the color.

**The frame: fixed in every direction**
- It is 8 to 12 px tall, so it carries more of the character than the gauge can. It appears once per screen, on the one measurement named in the table.
- It can't be mistaken for a scale. Its ticks are all the same height and evenly spaced, with no numerals and no marker, and it doesn't move while you type.

**Both** only repeat numbers already on the screen as text. They add no number, label or word, and screen readers skip them.

### 5.2 Depth contours

Lines like those on a lake map. They are quiet background for places with nothing to read: sign-in, the empty space at the bottom of Home, and empty states. Not the tournament page: Kayden saw a lake at the top of it and found it awkward.

- Never behind text, a control, a number or a photo. Keep 8 px clear of all of them.
- **Sign-in is the one exception.** There the lake is a faint background behind the whole screen, not a picture in its own box. Text still measures 7:1 or better against the lines themselves, and the email field and button stay solid. The lake may run off the edges.
- On Home the lake sits below the last thing on the screen and adds no height. If there isn't enough room for it, it isn't shown. It can't be tapped. There and on empty screens it may run off the edges.
- Flat lines in one color. No fills that fade.
- The shapes are the club's real home lakes: the shoreline, plus depth lines where a source we may use has them. Members can recognize them.
- No lake is named: not on screen, not to a screen reader, and not in a file name, a Figma layer, the code or a commit. Nothing marks a spot on the water.
- Which lake appears on which screen is fixed. It never changes by tournament, catch or angler, because that would hint at where someone fished. The app promises that no location is stored or shown.

### 5.3 The rivalry and the name

- **The rivalry** shows in how the standings are set. The "Your place" card is the one huge thing on the page. In the rows, places and totals stand out through bolder type, contrast and aligned figures, so more anglers still fit. The crown stays on every row in 1st place, a shared 1st included, and on the viewer's own "Your place" card when they're 1st. It appears once the leader has a verified fish (`decisions.md` 2026-10-05).
- **The name** shows as a logo on sign-in and in the desktop sidebar, where it is plain text today: a square badge with a lake in it, beside the name in plain bold lettering. Where there's no room for words, the badge stands alone. It reads "Streiff Seas" to a screen reader (the name: `decisions.md` 2026-11-18).

## 6. Color, type, space, motion

### 6.1 Color
- All text is 7:1 or better on its background, disabled text included (`decisions.md` 2026-10-05). Icons, control edges and focus rings are 3:1 or better. Both hold at rest, on hover and when pressed, in light and dark.
- The primary color can't be mistaken for a status. Amber, green and red primaries are out, and a teal has to lean blue. Stage 3 checks it: a color distance of 20 or more from the text color of Pending, Verified and Rejected, in each theme. Retracted is left out (v1.3), because it is gray on purpose and the picked look's primary is ink; its chip is a pale box with an edge, an icon and its word, and a button is a solid block.
- Statuses are told apart by icon and word first, color second. Their fills should differ in lightness as well as hue, because today's three look nearly the same to someone with red-green color blindness. Stage 3 reports how each pair looks in simulation. A close pair is a note, not a failure.
- Dark mode is designed, not inverted. Everything here is checked again on dark.

### 6.2 Statuses and states

Every state shows its word, always. The catch statuses, NOT SENT, Not accepted, Live and Reconnecting each have their own icon too. The screen has to work in grayscale. Kinds can't be mistaken for each other: a sending problem never looks like a judge's rejection.

| Kind | States | Where |
|---|---|---|
| Catch status | Pending (amber), Verified (green), Rejected (red), Retracted (neutral) | Every catch card and chip. History lines keep their own words, such as Approved and Corrected |
| Sending | Sending. Received, also when a retry finds the catch had already arrived. NOT SENT: no answer from the server, so the inputs stay locked and Retry shows. Not accepted: the server refused it, for example after the deadline, no judge ever saw it, and there is no Retry | Submission status (SUB-02), and NOT SENT on every other change |
| Connection | Live, Reconnecting, Updated 9:05 AM: whether the numbers on screen are current | Leaderboard, judge queue, Manage |
| Tournament status | Draft, Live, Closed, Final | Tournament list and page |

### 6.3 Type
- The "Your place" card sets the place and the total at 40 px or more, up from 32 px today. They may stack, and a pounds-and-ounces total may break between lb and oz. They are never shrunk or cut off.
- Floors: body text and form fields 17 px, secondary text 13 px, tab labels and small capitals 11 px. These are today's sizes. No weight under 400. Sizes are at default text size and grow with the phone's setting.
- Density comes from spacing and layout, never from text below those floors.
- Numbers use digits that are all the same width, so columns line up. The code word is set in a font where 1, l and I look different, and so do 0 and O. The phone's built-in monospace is fine.
- Any font the app ships is open-licensed and self-hosted. The license is checked before anyone draws with it.
- Shipped fonts together weigh no more than today's one file, 352 KB, because members load this on weak signal at the water. A numbers-only font can be cut down to the characters it needs if its license allows. Text shows at once in a fallback font.

### 6.4 Space
- **Where you act** (sign-in, submit, edit, the judge's decision, organizer forms): every button that sends, saves, retries or decides is 48 px tall or more, for wet hands (`dev-lifecycle-guide.md`, Phase 3), with 8 px or more between targets. Only one button per screen has the primary style; on the judge's review that is Approve, and Reject and Correct are just as tall. Forms aren't split into steps.
- **Where you read** (leaderboard, queue, history, lists): tighter. Tappable rows stay 48 px or taller. On a 390 x 844 phone, today's LB-01a shows 5 full rows (`docs/design/baseline/current-look.md`). The aim is 7. That leaves about 75 px a row: enough for the name, two lines of detail and 12 px of padding, but only if the pending chip shares a line with something else. Each direction reports its count on the shared data sheet. Never shrink or hide content to reach it.
- The pinned area at the bottom of a phone screen is as short as its content allows and has a clear edge. Every field and list item can be scrolled fully clear of it. Today it takes 167 of 844 px on SUB-01a and 141 px on JDG-02a.
- Nothing is under 24 x 24 px to tap.
- Lists are ruled rows, not stacks of separate cards.

### 6.5 Icons
- Icons keep their shapes and change color through the existing color map (`web/src/lib/darkIcons.ts`). There are 68 of them, so only the crown and the icons named in 6.2 may be redrawn.

### 6.6 Motion
- Three things move: a leaderboard row sliding to its new place, a status changing, and a sheet or dialog opening. Each takes about 200 ms.
- The Sending spinner stays. Nothing else loops, the Live badge included.
- With Reduce Motion on, nothing moves and the new state just appears.
- Motion never holds up a tap. No animation library: CSS and the browser's own tools only.

## 7. Outdoor and access rules

No direction may trade these away, or the 7:1 and 48 px rules in section 6.

| Rule | Source |
|---|---|
| Light is the default. Dark is one switch on Profile, per phone | `decisions.md` 2026-11-12 |
| A disabled control shows it by fill, border and a helper line, not by faded text | `decisions.md` 2026-10-05 |
| Above about 150% text size, the tab bar hides its labels and keeps its icons and their accessible names. The selected tab needs a sign other than color there, because its bold label is gone | `decisions.md` 2026-10-03; WCAG 2.2, 1.4.1 |
| 200% text, a 320 px wide screen and wider text spacing all work, with nothing cut off and no sideways scroll | WCAG 2.2, 1.4.4, 1.4.10 and 1.4.12 |
| Visible focus on every control. No pinned bar, sticky header or sheet footer covers the focused one | WCAG 2.2, 2.4.7 and 2.4.11 |
| Nothing depends on hover | Phones have none |
| What screen readers and keyboards get today stays: table headers, field labels, an error in words beside its field, announced status changes, and a Choose file button wherever a photo can be dragged | WCAG 2.2, 1.3.1, 2.5.7, 3.3.1 and 4.1.3 |
| No other angler's rejected or retracted catch, and no catch on someone else's withdrawn entry, ever appears in a mockup of a member's view | `screens.md` §0 |
| Demo names only. No real member, email or catch photo in Figma or in any capture | `redesign-playbook.md` §3 |

## 8. The four directions

**Kayden picked A, Weigh-in board, on 29 Dec 2026.** This section stays as the record of what was compared.

### 8.1 The assignment

Every direction draws the playbook's four anchor screens, plus two additions marked below, all in light:

| Code | Screen and state | Size |
|---|---|---|
| LB-01a | Leaderboard, tournament live | Desktop, and a phone (added: that's where it's read in the sun) |
| SUB-01a | Submit a catch, by weight | Phone |
| JDG-02a | Judge's review of a pending catch | Phone |
| EVT-02d | Tournament page, fishing window open, angler joined | Phone |
| AUTH-01a | Sign in, email step (added, as a small sketch, for the wordmark and contours) | Phone |

The fonts and colors below are starting points: a direction can change them if it keeps sections 5 to 7. The layout row is fixed, because it's what keeps the four apart. It has to show on every anchor screen, inside the skeleton Kayden is keeping (section 3). Where this table and section 5 differ, section 5 wins.

| | A. Weigh-in board | B. Lake chart | C. Calm and native | D. Instrument panel |
|---|---|---|---|---|
| **Feel** | Sports scoreboard | Outdoors and water | Calm and native | Instrument panel |
| **Idea** | The board at the ramp when the last boat is in. Heavy numerals run the show; everything else gets out of the way | A folded lake map: chart lines, soundings, a legend. Quiet and a bit old-fashioned | A well-made phone app that happens to measure fish. Little decoration, exact spacing | A good scale or sonar: a fixed grid, small labels, the reading in the middle |
| **Layout** | Full-width horizontal bands, rows packed edge to edge, figures in one strong column | An open page with wide margins. Titles set like a map's title, details like the notes beside a sounding | No boxes at all: spacing and type do the grouping | A strict grid you can see: thin lines, the screen's own labels set small above each reading, everything lined up |
| **The rule** | The heaviest: a solid bar, like a painted board edge | A map's scale bar, in alternating blocks | A fine line with fine ticks | A graduated scale. The gauge's line ends in a pointer |
| **Contours** | A few heavy lines | At their fullest: many fine lines | Two or three faint lines | Evenly spaced, like a sonar grid |
| **Type** | A condensed face for numbers and places (Archivo or Barlow Condensed), plain body | An upright serif for titles only (Source Serif 4), a clear sans for everything else | The phone's own system font for text. Perhaps one small shipped font for measurements | IBM Plex Sans with same-width figures, and Plex Mono only for short readouts |
| **Primary** | Ink: near-black in light, pale in dark | A true chart blue | Junebug, the near-black purple of a bass worm. Flat, never a gradient | A teal that leans blue |
| **Biggest risk** | It shouts, and the submit form gets lost | It turns quaint, or a paper tint costs contrast in the sun | It still looks generic, the problem we started with | It turns into a dashboard, or only works in dark |

### 8.2 Order of work

1. The lead writes one data sheet for LB-01a, used by all four. It starts from the demo data, with each total adding up only the fish the tournament counts (today's app gets that wrong: `decisions.md` Open item 29), and adds the hard cases: a shared 2nd place, two equal totals split by the tie-break, an angler at zero with one pending fish, a total in pounds and ounces, and a made-up 20-character name on the viewer's own row with a Judge tag.
2. Direction A comes first: LB-01a at both sizes and SUB-01a, light only. It also settles how the gauge copes at 320 px, at 200% text, with a 2 lb leader and in a length tournament.
3. Kayden reacts and the draft is adjusted. Only fixes to how things work carry over to the others: legibility, the gauge's scale, target sizes. A's styling and row layout don't.
4. A is finished, and B, C and D are drawn.
5. Kayden compares all four on one page, then looks at the phone leaderboards on a phone outdoors, and picks one, or a blend.

### 8.3 What gets drawn when

- **Every direction, before Kayden compares them:** the screens in 8.1 in light, and LB-01a on a phone in dark. The phone leaderboard is drawn full length, every row, because ticks that look good on three rows can turn to noise on eleven. Text meets 7:1.
- **The lead's own check first:** the four phone leaderboards side by side in grayscale. If two could be mistaken for each other, the later one is redrawn.
- **Only the picked direction, before stage 3:** the rest of dark, grayscale, 320 px, a length measurement in SUB-01's field, and the NOT SENT banner (SUB-02c) beside a rejected chip.

## 9. What fails a mockup

Any one of these sends a screen back.

### 9.1 Banned looks
1. AI-app defaults: gradients, glass blur, glowing shadows, a pill around everything, the same rounded card repeated down the page.
2. Clip-art fishing: cartoon fish, hooks, bobbers, wood grain, camo, rope borders, fish emoji.
3. The corporate dashboard: a gray-on-white admin template, rows of stat tiles, charts for decoration.

Today's app already has some of these. Profile's personal bests are a row of tiles, and the catch and tournament lists are stacks of the same card. The refresh redraws them with the same content.

### 9.2 Broken rules
4. Text under 7:1. An icon, control edge or focus ring under 3:1. A target under 24 px, or a button that sends or decides under 48 px. Any rule in section 7 broken.
5. A state shown by color alone.
6. A gauge that doesn't start at zero, or that counts pending fish. Contours behind text, a control or a photo, except the faint lake on sign-in (section 5.2).
7. A word, number, control or piece of data that isn't in the `screens.md` row or on today's screen.
8. A missing state or action that is.
9. The crown, the tab bar, the sidebar, the pinned Submit a catch or the desktop table gone from a state where today's app shows it. The pinned button shows only while submitting is open (`decisions.md` 2026-11-18).

Anything else in sections 5 and 6 is a note for the lead to fix or answer.

### 9.3 Three tests

**The two-second test.** The critic looks at the screen for two seconds and writes down the first two things noticed. On LB-01a, the first is the viewer's own place or total. A second look must then be enough to name the leader and say who is just ahead of the viewer, so the big card can't win by drowning the standings. On the other screens, the main action or the key number is one of the two.

**The sameness test.** Cover every word on the phone leaderboard, the new one and today's, side by side. Kayden names what in the new one comes from fishing or from this club. If the answer is "nothing", or only things today's already has, or just a decoration added to today's layout, the direction fails, even when every other rule passes.

**The sun test.** Kayden does this at stage 4, before any other screen changes: old app and new on the same phone, light theme, direct sun, one hand, damp fingers. Read your place and total. Fill in a catch and send it, then send another in airplane mode to see NOT SENT and Retry. A label they can't read, a missed tap or an added step that the old app didn't have is a failure.

## 10. How this brief gets used

- **Stage 2, directions:** section 8 is the assignment. Sections 5 to 7 and 9 are the check.
- **Stage 3, tokens:** section 6 becomes the token file and its contrast and color tables.
- **Stages 4 and 5, screens:** each `screens.md` row is checked against sections 5 to 7 and 9.
- **Stage 6, critique:** the critics score against this file. A finding that contradicts it is dropped with a reason. If a finding shows this brief contradicting `SPEC.md`, `security.md` or `decisions.md`, it goes to Kayden so the brief can be fixed; until then the other document applies.

Changes after sign-off need Kayden's OK and a line in the status at the top. The lead's working values are the exception (section 3).
