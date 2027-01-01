# Visual refresh playbook

**Status:** v0.3, 28 Dec 2026. Accepted by Kayden on 27 Dec 2026, with Playwright and axe-core allowed (`decisions.md` 2026-12-27). On 28 Dec 2026 Kayden skipped the Stitch trial for now, so directions are explored in Figma only. The refresh runs now, alongside M0, and must be merged before the practice tournament (`decisions.md` 2026-12-28).

This playbook covers how the Streiff Seas visual refresh gets done: the design loop, the agent harness, and every skill, plugin and app it uses. It adapts a loop that took another project's desktop UI from brief to sign-off in two critique rounds and a two-round gate council. That project was GTK; this one is React on the web, so the tools change and the loop stays.

`decisions.md` wins over this file, as it does over every other doc.

## 1. Scope

**In:** the visual direction, the tokens (color, type, spacing, radius, elevation, motion), the look of every component, and both themes. Every row in `screens.md` §2 gets redrawn in the real app.

**Out:** new screens, changed flows, changed rules, and changed copy. `screens.md` keeps its rows, states and words. If a new look seems to need a flow or copy change, it goes to `decisions.md` Open items, not into the refresh.

**Rules that carry over unchanged:**

| Rule | Source |
|---|---|
| 7:1 contrast on all text, disabled text included | `dev-lifecycle-guide.md`, Phase 3 |
| Primary buttons about 48 px tall, for wet hands | `dev-lifecycle-guide.md`, Phase 3 |
| Light is the default theme and must work in direct sun. Dark is one switch on Profile, per phone (PRF-01g) | `decisions.md` 2026-11-12 |
| Above about 150% text size, the tab bar hides its labels and keeps its icons with their accessible names | `decisions.md` 2026-10-03 |
| Times in club time, 12-hour; units follow each member's setting | `screens.md` §0 |
| Fonts are self-hosted, so no third party sees members' IPs | `web/src/index.css` |
| Runtime dependencies stay `react`, `react-dom` and `pocketbase`. Any new dependency, dev ones included, needs Kayden's OK | `CLAUDE.md` |
| Token names keep the `--cf-*` prefix that matches the Figma variables, so components don't churn | `web/src/index.css` |

## 2. Principles

Each one has a cost, so a reviewer can tell when the work is following it.

1. **Brief before pixels.** Kayden's calls go in a short brief first, and every screen is judged against it. Cost: a day of writing before anything looks different.
2. **React to drafts.** Kayden skips annotated reference boards and reacts to a working draft instead. Build one, show it, adjust. Cost: some drafts get thrown away.
3. **The real app is the mockup.** Screens are the React app on a branch with demo seed data, captured by a script, not drawings of it. Figma holds the explorations and the sign-off page. When Figma and the app disagree, the app wins. Cost: direction work has to reach code sooner.
4. **Tokens are the only source of a value.** One token file feeds the CSS, the Figma variables and the contrast checks. Cost: a token script to maintain.
5. **Color is never the only sign.** Pending, verified, rejected, live and offline each get a shape and a word. The design must still work in grayscale and under the color-vision simulations. Cost: busier status chips.
6. **Two critique rounds, then stop.** More rounds mostly sand off the character. Anything serious still open after round 2 goes to Kayden with the options. Cost: some small findings ship as known issues.

## 3. Harness

### Apps

| App | Job |
|---|---|
| T3 Code | The orchestrator. It runs the lead, hands work to other providers with `delegate_task`, and gives each builder its own git worktree |
| Claude Code | The lead and the builders |
| Codex | The visual and accessibility critics and the second opinion (GPT-6.x) |
| OpenCode | The free third council seat |
| Figma, through its MCP server | The only design tool: direction studies, the Figma variables and components, and the sign-off page Kayden comments on. The work happens on new pages in the app's existing Figma file |
| Playwright with Chromium and WebKit | The screenshot harness and the axe-core checks. WebKit stands in for iPhone Safari. Allowed as dev dependencies on 27 Dec 2026 |
| A real iPhone, outdoors | Kayden's own checks: daylight, VoiceOver, wet-hand taps |

### Roles

| Role | Model | Job | Can edit |
|---|---|---|---|
| Lead and designer | Claude Opus (5.6 was the pick for the earlier design work) | Holds the brief, designs every screen, merges the critics' findings, talks to Kayden | `docs/design/`, Figma |
| Builder | Claude Sonnet 5.5, high effort | The token script, the screenshot harness, the CSS and component changes | Its own worktree, on an `item/` branch |
| Visual critic | GPT-6.1 Terra, high | Screenshots against the brief: hierarchy, sameness, the brief's failure list | Nothing |
| Accessibility and rules critic | GPT-6.2 Sol, high | Screens against `screens.md` rows, the visibility facts in `screens.md` §0, the outdoor rules, and WCAG 2.2 AA | Nothing |
| Second opinion | GPT-6.3 Astra | Only when the critics disagree or a stage stalls | Nothing |
| Scout | Claude Haiku 5.5 or GPT-6 Luna | Reads long docs and summarizes them for the lead | Nothing |
| Gate council | Opus 5.5, GPT-6.3 Astra, and a free model with zero retention in the third seat | Scores the refresh out of 10 and lists blocking issues | Nothing |

**Rules for every delegate:**
- Briefs are self-contained. A delegate has no chat history, so the brief gives the repo, the goal, what's in and out of scope, the `screens.md` row IDs, and the output format.
- Builders never review their own work. Every review uses a different provider from the builder.
- Seed data only. Nothing from prod (`CLAUDE.md`: no production access), and no real member names, emails or catch photos go to any cloud model or to Figma.
- This repo's rules hold. Work happens on `item/<id>` branches from main. Kayden runs the dev servers, pushes, opens the pull request and merges. New dependencies need Kayden's OK.
- Never a Fable model. The third council seat is always free and never a paid model.

## 4. The loop

| # | Stage | Output | Kayden decides |
|---|---|---|---|
| 0 | Baseline | Every `screens.md` row captured in light and dark; an axe-core run; a one-page summary of today's look | Nothing; it's the before picture |
| 1 | Brief | `docs/design/brief.md` | Sign-off on the brief |
| 2 | Directions | Three or four directions on four anchor screens, in Figma | Pick one, or a blend |
| 3 | Tokens | The token file, the generated CSS, the Figma variables, contrast and color-vision tables | The final palette and type |
| 4 | First screen | SUB-01 Submit a catch, in the real app, in every state | Whether it feels right on a phone outdoors, before anything else changes |
| 5 | Screens | Every row redrawn, in every condition in section 6 | Nothing until the review |
| 6 | Critique | Two rounds, findings and fixes recorded in `docs/design/review/` | Anything still serious after round 2 |
| 7 | Sign-off page | Every final capture on one Figma page, in sections | Comments, then "signed off" |
| 8 | Gate | Council scores, Kayden's checks, a `decisions.md` row | Approval to build it out |
| 9 | Build-out | The refresh lands through `features.json` items, one per session | Merges each pull request |

**Stage 0, baseline.** The harness captures every row ID in light and dark at phone and desktop widths and runs axe-core on each. The lead reads `web/src/index.css`, `responsive.css` and the components, and writes `docs/design/baseline/current-look.md`: a one-page summary of today's colors, type, spacing and components. `design-skills:accessibility-audit` reads the captures and the summary and lists what fails today.

**Stage 1, brief.** The lead interviews Kayden, at most four questions at a time, each one self-contained: direction, density, references Kayden likes, hard bans, the signature element, and motion. The brief has an owner-decisions table, the principles with their costs, the visual language, color and type rules, the outdoor rules, and a "what fails a mockup" list. It's drafted with `/egm:egm-draft`, reviewed with `/egm:egm-review` (section 8), then read by both critics. Kayden signs it off.

**Stage 2, directions.** The four anchor screens are LB-01 Leaderboard on desktop, SUB-01 Submit a catch and the judge's review on a phone, and EVT-02 Tournament. `figma:figma-generate-design` builds editable frames of those four screens from the code, filled with the demo seed's names, so each direction starts from the real layout. The lead then draws three or four directions on a new page in the app's Figma file, beside today's captures. Where a direction differs only in color or type, it's a new mode on the existing variables rather than a redraw. Kayden compares them on one page and picks one direction or a blend. Exploration output never becomes code.

**Stage 3, tokens.** The token source is a DTCG-format JSON file. A Node 24 script that uses only the standard library (so it needs no new dependency) writes the CSS with the `--cf-*` names. It refuses a token type it doesn't know and an alias that doesn't resolve. It writes the contrast table (7:1 for text, 3:1 for icons and control edges, at rest, on hover and when pressed, in both themes) and the color-vision table (Machado 2009 simulation, CIEDE2000 differences). With `--strict` it exits 1 on a failure. `figma:figma-generate-library` builds the matching Figma variables and components. A failure is fixed before any critic sees it.

**Stage 4, first screen.** SUB-01 exercises nearly every rule: the two required photo slots, species, both weight formats, the "to send, add…" hint, NOT SENT with Retry, locked inputs, and closed. It goes through the critique loop alone, and Kayden tries it on a real phone outdoors before any other screen changes.

**Stage 9, build-out.** Each step is a `features.json` item with its row IDs. `npm run check` passes and the captures of the item's rows are refreshed in the same branch. `figma:figma-design-to-code` loads before any `get_design_context` call. `/egm:egm-drift-report` checks the brief and token docs against the code before the last merge.

## 5. Critique loop

1. The designer finishes a screen and captures every state in light and dark. SUB-01, the leaderboard row, the status chips and the tab bar also get every condition in section 6. Every other screen gets one typical layout in each condition.
2. The scripts run: token checks, axe-core, the blank-capture check. A failure is fixed before any critic looks.
3. Both critics review on their own, read-only. Each reports what it noticed first, what it thinks should happen next, and at most five ranked problems, each with a proposed fix. The rubric is the brief, the `screens.md` rows and `design-skills:design-critique`.
4. The lead merges the findings. A finding that contradicts the brief is dropped with a reason. A finding that shows the brief contradicting `SPEC.md`, `security.md` or `decisions.md` is never dropped; it goes to Kayden.
5. The designer fixes, and the same critics re-check only what changed. Two rounds at most.

Each round has a brief (`review/round-N.md`) and a findings file (`review/round-N-findings.md`). Each finding carries an ID (V-n for visual, A-n for accessibility), a severity (block or should), the capture, the rule, the fix and the fixing commit.

## 6. Conditions every key screen is checked in

| Condition | How |
|---|---|
| Light and dark | `data-theme` set by the harness |
| Direct sun | Kayden, on a phone outdoors, light theme |
| 200% text | Harness zoom. The tab bar must drop its labels above about 150% |
| 320 px wide | Harness viewport. No sideways scroll (WCAG 1.4.10) |
| Grayscale and color-vision simulations | Harness filter, plus the token script's table |
| Reduced motion | `prefers-reduced-motion` emulation |
| Keyboard | Visible focus on every control, in a sensible order, on desktop |
| iPhone Safari | WebKit in the harness, then Kayden's own iPhone |
| VoiceOver | Kayden, on SUB-01 and the judge's review, before the gate |
| Targets | Primary buttons about 48 px; nothing under 24 px (WCAG 2.5.8) |

## 7. Skills and plugins

| Skill or plugin | Stage | Use |
|---|---|---|
| `design-skills:accessibility-audit` | 0, 3, 8 | WCAG 2.2 audit of the baseline, the tokens and the final screens |
| `design-skills:design-systems` | 3 | Token structure, naming, component states |
| `design-skills:interaction-design` | 4, 5 | The states the refresh must keep: pending, NOT SENT, reconnecting, locked, archived |
| `design-skills:ux-writing` | 4, 5 | Only where a new look forces new words. Otherwise the copy stays |
| `design-skills:design-critique` | 6 | The critics' rubric |
| `design:design-critique` | 8 | The gate review |
| `design:design-handoff` | 9 | Spec sheets for the build-out items |
| `dataviz` | 5 | The Profile stats chart (`statsChart.tsx`) |
| `figma:figma-use` | 2, 3, 7 | Loaded before every `use_figma` call |
| `figma:figma-generate-design` | 2 | Editable Figma frames of the four anchor screens, built from the code |
| `figma:figma-generate-library` | 3 | Figma variables and components from the tokens |
| `figma:figma-design-to-code` | 9 | Loaded before any `get_design_context` call |
| Elephant-Goldfish Model (`egm`) | 1, 3, 8, 9 | Section 8 |
| Claude in Chrome (`anthropic-skills:chrome-browser`) | 5 | Interactive checks against the local app only |
| `unslop` | 1, 8 | The brief's final prose, if Kayden installs it here |

**Skipped on purpose:**
- `design-skills:design-elevation` applies generic polish automatically, which is how screens end up looking alike.
- `design:accessibility-review` covers WCAG 2.1 only.
- `claude2figma` stays off until someone has read its hook.
- Third-party "anti-slop" skills overlap with the brief's failure list.
- Google Stitch and its skills, for now (section 9).

## 8. Elephant-Goldfish Model

Google's EGM plugin (`google/elephant-goldfish-model`, Apache-2.0) is installed at version 0.2.0, user scope, in Claude Code and Codex. It is Markdown skills and agents only, with no hooks. The **elephant** is the lead, who holds the context and drafts. The **goldfish** are reviewer agents with no chat history, so they catch assumptions the lead never wrote down. Its review phases are zoom out, comprehension, design critique and implementation readiness. The reviewers all run on Claude, so a review costs less than a cross-provider round and comes before one.

| Command | Where |
|---|---|
| `/egm:egm-draft` | Stage 1: drafts the brief section by section. Always pass `docs/design/brief.md`; the plugin defaults to `docs/designs/` |
| `/egm:egm-review` | Stages 1 and 3: the brief and the token spec, before the critics see them |
| `/egm:egm-lite` | Small revisions after a critique round |
| `/egm:egm-drift-report` | Stages 8 and 9: the brief and token docs against `index.css` and the components |

`egm-brainstorm` is skipped, because the interview in stage 1 covers it.

## 9. Google Stitch (skipped for now)

On 28 Dec 2026 Kayden skipped the Stitch trial and chose to explore directions in Figma only (`decisions.md`). No Stitch account, API key, MCP server or skills are set up. This section stays as a reference in case it's reopened. A reason to reopen it would be that direction work in Figma stalls or runs slow at stage 2.

Stitch is Google Labs' AI UI design tool (stitch.withgoogle.com). It generates screens from text or images, edits them, makes variants, and keeps a design system as a `DESIGN.md` file. It exports to Figma and to code. Agents reach it through a remote MCP server, `https://stitch.googleapis.com/mcp`, authenticated with an API key.

Google publishes agent skills for it in `google-labs-code/stitch-skills` (Apache-2.0): 16 skills in three plugins. The verdicts below were made on 27 Dec 2026.

| Plugin | Skills | Verdict |
|---|---|---|
| `stitch-design` | `extract-design-md`, `generate-design`, `manage-design-system`, `extract-static-html`, `upload-to-stitch`, `code-to-design` | Use the first three. `code-to-design` is optional: it uploads built pages (seed data only) so Stitch edits real layouts instead of inventing them |
| `stitch-utilities` | `enhance-prompt`, `design-md`, `site-md`, `stitch-loop`, `taste-design` | Use `enhance-prompt` and `design-md`. Skip `stitch-loop`, an autonomous build loop that skips the critique and sign-off gates. Skip `taste-design`: its asymmetric layouts and constant micro-motion fight the outdoor rules and reduced motion |
| `stitch-build` | `react-components`, `shadcn-ui`, `react-vite-dashboard`, and two more | Skip. They generate code with their own structure and libraries, and this app allows only three runtime dependencies |

**Setup**, if it's reopened:
- Read the skills before installing, including their scripts (`extract-design-md` and `extract-static-html` ship JavaScript and TypeScript). Install only from `google-labs-code/stitch-skills`, at user scope, never into this repo. The README's installers run through `npx`, which needs Kayden's OK here.
- Create the API key in Stitch's settings and add the server at user scope: `claude mcp add --transport http stitch https://stitch.googleapis.com/mcp --header "X-Goog-Api-Key: <key>" --scope user`. The key never goes in the repo, a brief or a log. This repo is public.
- Check the "Allow AI model training" setting before the first upload. Reviews of Stitch's privacy notice say training is off by default; confirm it in the app. Exports to Figma fall under Figma's terms.
- Free use has limits, and the reviews disagree on the numbers. Check them in the app.

**A spike comes first (S-1, half a day).** Connect the MCP server, write the baseline `DESIGN.md`, generate three variants of SUB-01 from the brief, and export one to Figma. Keep Stitch if its variants beat a Figma-only direction study on speed and quality. Record the result in `decisions.md`.

## 10. Files

```
docs/design/
  redesign-playbook.md   this file
  brief.md               stage 1
  baseline/              stage 0: captures, axe results, current-look.md
  tokens/                stage 3: tokens.json, the tables scripts/tokens.ts makes from it, and build-notes.md
                         (the script writes tokens.css into web/src/)
  renders/               captures named <row-id>-<theme>[-<condition>].png
  review/                round briefs, findings, council brief and results
  figma.md               the Figma file's page and node map
```

The screenshot harness boots its own throwaway PocketBase on another port, seeds it with `scripts/seed-demo`, and never touches the dev servers Kayden runs. Kayden chose the repo as the home of the refresh's design records on 27 Dec 2026 (`decisions.md`); earlier Figma passes' files stay in the Claude Project.

## 11. Open items

Items 24 (the playbook and where design files live) and 25 (Playwright and axe-core) closed on 27 Dec 2026, and 26 (the Stitch spike, skipped for now) on 28 Dec 2026. 27 closed on 28 Dec 2026 too: the refresh runs now, alongside M0, and must be merged before the practice tournament, or it waits until after tournament #1.

## Sources

- Elephant-Goldfish Model: https://github.com/google/elephant-goldfish-model
- Stitch agent skills and MCP setup: https://github.com/google-labs-code/stitch-skills
- Stitch docs: https://stitch.withgoogle.com/docs/
- Stitch features and privacy, as reviewed by third parties (check against the app): https://agentdock.ai/academy/what-is-google-stitch-the-ai-design-tool-that-has-figma-worried, https://moda.app/blog/google-stitch-review, https://www.bestonline.tools/ai-tools/google-stitch
- WCAG 2.2 target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
