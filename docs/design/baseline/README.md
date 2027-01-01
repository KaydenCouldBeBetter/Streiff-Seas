# Baseline screenshots

What the app looked like before the visual refresh: every screen state in `docs/screens.md` section 2 that a real user can reach, in light and dark, at 390 px (phone) and 1440 px (desktop), with an axe-core accessibility check on each capture. The app is the one at v0.9.0, before any refresh change.

## Run it

```
npm run capture                                  # everything, into docs/design/baseline/
npm run capture -- --rows MY-02,LB-01a           # some rows (an ID, or a prefix such as MY-02)
npm run capture -- --themes dark --widths 390    # some combinations
npm run capture -- --out /some/other/folder      # somewhere else (a scratch run)
npm run capture -- --look new --out <folder>      # the new look; also --phone 320, --text 200 (percent), --no-build
```

A full run replaces everything in `captures/`. Once screens start to change, use `--out` so these "before" pictures survive.

It builds the app, starts its own throwaway PocketBase on a free port with a fresh temporary folder, fakes the mail server, seeds it with the unmodified `scripts/seed-demo`, signs in through the real emailed-code screen, and drives the real app. It never touches 127.0.0.1:8090 or :5173, and removes everything it started when it ends or is interrupted. The exit code is non-zero if a row it should reach fails its check, is blank or is the wrong size. axe violations do not fail it.

## Files

- `captures/<ROW>-<light|dark>-<390|1440>.png`: the viewport (phone 390x844 at 2x, desktop 1440x900 at 1x). `...-full.png` (light only) is the whole screen when it is longer than the viewport; below 600 px the content scrolls inside the page, so it is taken with a taller viewport.
- `captures/` and `axe/` are not in git (67 MB). `key/` holds the 14 screens the refresh is judged against, copied from `captures/` as lossless WebP. For the rest, run the harness on the commit you want to see.
- `current-look.md`: today's colors, type, spacing and components in one page. `accessibility-audit.md`: what the captures and the code show.
- `coverage.md`: every row of section 2, captured or not, as which user, how it was reached or what it would need.
- `axe-summary.md` and `axe/`: accessibility findings (trimmed: rule, impact, help link, selector, a short summary; no page HTML).

## Engines

- 1440 px: Chromium 161.0.8219.4 (Playwright).
- 390 px: Chromium 161.0.8219.4 (Playwright) with the iPhone 15 profile, because WebKit did not start here (below).

WebKit would not start on this machine. The error Playwright gave:

```
browserType.launch:
╔══════════════════════════════════════════════════════╗
║ Host system is missing dependencies to run browsers. ║
║ Please install them with the following command:      ║
║                                                      ║
║     sudo npx playwright install-deps                 ║
║                                                      ║
║ Alternatively, use apt:                              ║
║     sudo apt-get install libicu74\                   ║
║         libjpeg-turbo8                               ║
║                                                      ║
║ <3 Playwright Team                                   ║
╚══════════════════════════════════════════════════════╝
```

- axe-core 4.14.1, Playwright 1.66.1, PocketBase 0.40.4, Node v24.22.3.
- Phone width means the iPhone 15 profile (390x844, 2x, touch, mobile user agent). With Chromium that is an emulation of the size, touch and user agent; fonts and form controls are Chromium's, not Safari's. Treat the phone pictures as the layout at that width, not as how Safari draws it.

## Checks on every capture

- The row's own assertion passes first (the heading, the copy and the controls that row describes are on screen, the ones that must not be are not); a capture that fails it is not saved and the row fails.
- The page is ready: fonts loaded, visible images decoded, no "Loading…", no running transition.
- The picture is the right size and is not blank (a single or near-single colour fails). The run proves this check first, against a deliberately blank page and a deliberately low-contrast page (see `axe-summary.md`).
- Theme is set the way the app reads it (`localStorage` key `cf-theme`) before the page loads.

## What is synthetic

- All data is the demo data of `scripts/seed-demo`, plus what the run makes through the app's own screens and API as the people who would: two new members (Nora V., Pat P.), and tournaments the organizers open with other dates (Spring Warm-up 2027, Autumn Classic 2026, Winter Walleye 2026, Early Fall Open 2026, four Closing Tests, a draft), with catches in them. Everyone is `@example.com`.
- The photos are drawn by the harness (flat shapes labelled DEMO PHOTO, taken in pairs: holding the fish, on the scale). No real photo is used.
- Mail goes to a fake SMTP server inside the harness; the codes typed are the mailed ones.
- Nothing is mocked, injected or edited in the page. States that need a failed network (NOT SENT, Sending, Reconnecting) use the browser's own offline mode or blocked and delayed requests. States that depend on dates (a window that closed, a deadline that passed) are reached by an organizer creating a tournament with past dates through the app, which the app allows.

## Things noticed while capturing (not fixed; this harness changes no app code)

- At 1440 px the tournament page has no Join tournament button (EVT-02a, member who has not joined) and no Rejoin tournament button (EVT-02h, member who withdrew); the phone page has both. The capture shows an empty gap where it would sit.
- LB-01a: Finley T. shows "7 of 5 counted" in a best-5 tournament (the count goes past the number that counts). The total is wrong too: scoring always adds up the best 10 (`docs/decisions.md` Open item 29).
- Copy that `docs/screens.md` describes and the app does not show: EVT-02e and SUB-01c ("Window closed at ..."; the page says "Window closes <time>" and the form "Fishing until <time>"), EVT-02i ("Rejoining has closed"). SYS-01a, SYS-02a and SYS-03a have no screen at all (see `coverage.md`).
- `docs/screens.md` section 2 lists 137 row IDs; its count line says 136 state rows including the dropped EVT-02n.

## Known limits

- Times on screen follow the clock of the run (the seed stamps catches with the time it ran), so those vary from run to run; everything else is the same each time.
- The footer shows "Build dev" because the app is built without a release tag.
- The Profile rows (PRF-01a, PRF-01e, PRF-01g) are pictures of one part of one long screen, scrolled to that part (Settings, Finishes, Appearance); PRF-01c is the top of the screen.
- Rows that need a clock the harness may not move, an edit the superuser would have to make after the seed, or a screen the app does not have are listed in `coverage.md` as not captured, with what each would need.
- No 200% text, 320 px, grayscale or reduced-motion captures: not part of this baseline.
