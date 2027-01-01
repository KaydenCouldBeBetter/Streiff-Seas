# Accessibility audit of today's app

28 Dec 2026, at v0.9.0, before the visual refresh. Checked against WCAG 2.2 A and AA, plus this project's own 7:1 text and 48 px button rules. Sources: axe-core on 506 captures (`axe-summary.md`), the captures themselves, and the code.

**Result:** the look is in good shape. Color, contrast and target size have no failures. What's left is about how screens are announced and named, plus one rule that was decided and never built. None of it stops someone finishing a task, as far as captures and code can show.

This is not a full audit: nobody has used the app with a keyboard, a screen reader or enlarged text for it. See "Not checked".

## Findings

| ID | Severity | Rule | What | Fix | When |
|---|---|---|---|---|---|
| B-1 | Moderate | `decisions.md` 2026-10-03; WCAG 1.4.4 | The tab bar was meant to hide its labels above about 150% text size. Nothing in the code does that | Build it, with a selected sign that isn't only color | Refresh, tab bar |
| B-2 | Moderate | WCAG 2.4.3 | When one screen replaces another, focus isn't moved. The button just pressed is gone, so keyboard and screen reader users can land back at the top of the page. Sheets and dialogs do handle it | Move focus to the new screen's title | Its own item |
| B-3 | Moderate | WCAG 2.4.2 | After sign-in the browser tab keeps the sign-in page's title. Only Manage sets its own | Set a title on every screen | Its own item |
| B-4 | Moderate | WCAG 4.1.2 | The phone tab bar is announced as a set of tabs but doesn't work like one: no arrow keys and no linked panels. The desktop sidebar already does it right | Plain buttons with "current page", as in the sidebar | Refresh, tab bar |
| B-5 | Low | WCAG 2.5.3 | The back button on the sign-in code screen reads "Email" but is named "Back to Sign in", so a voice command for "Email" may miss. AUTH-01b, AUTH-02a to 02c | Make the name contain the visible word | Its own item |
| B-6 | Low | WCAG 2.5.3 | Leaderboard and Entries rows have spoken names worded differently from the visible text. Entries also says "Blake R.. Withdraw", with two full stops | Start the spoken name with the visible words | Its own item |
| B-7 | Low | WCAG 4.1.2 | The export hashes (ORG-07a) and the "None" cells on the desktop leaderboard carry labels a screen reader may ignore | Use hidden text instead | Its own item |
| B-8 | Low | WCAG 2.1.1 | Two long phone pages (ORG-08d, RULES-01a) have nothing focusable in the part that scrolls, so some browsers can't scroll them by keyboard | Make the scrolling area focusable | Its own item |

axe reported B-5 to B-8. B-1 to B-4 come from reading the code; confirm B-2 with a real screen reader before fixing it.

axe also couldn't decide the contrast of the build footer (364 captures) or some chart labels, because something overlaps them. By calculation the footer's text is 10.2:1 in light and 10.5:1 in dark. The chart labels weren't calculated.

## What already works, and has to survive

- Every text and background pair in the color list is 7:1 or better by calculation, in both themes. axe's strictest contrast rule found no failure either, though it allows 4.5:1 for large text.
- No target axe could measure is under 24 px. Buttons that send or decide are 48 or 56 px.
- NOT SENT and refusals are announced at once; Received is announced too. Field errors sit beside the field, in words.
- Every status has an icon and a word. The selected tab is bold as well as colored.
- The desktop leaderboard is a real table with headings. Phone rows read out place, name, total and pending.
- Photos can be dragged in, and there is always a Choose file button.
- A skip link, a page language, and Reduce Motion support.

## Not checked

200% text, 320 px width, wider text spacing, a full keyboard walk-through, VoiceOver, Safari (the phone captures are Chromium's), direct sun, and the Reconnecting badge (LB-01b couldn't be captured). The playbook's section 6 covers these from stage 4 on; VoiceOver and sun are Kayden's.
