// Writes what a run found: coverage.md, axe/*.json, axe-summary.md and README.md.

import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { AXE_REQUIRED_RULES, AXE_TAGS } from "./capture.mjs";

const KEY = (theme, width) => `${theme}-${width}`;

/** Rows are reachable unless unreachable.mjs says why not. Returns the classified table. */
export function classify({ rows, rec, unreachable, restricted = {}, selected, how, combos: allCombos }) {
  const table = rows.map((row) => {
    const combos = allCombos.filter((c) => !restricted[row.id] || restricted[row.id].widths.includes(c.width));
    const results = rec.rows.get(row.id);
    const shown = { ...row };
    if (row.dropped) return { ...shown, status: "dropped", note: "Dropped in screens.md (v0.8); nothing to show." };
    if (!selected(row.id)) return { ...shown, status: "not run", note: "Left out by --rows." };
    const captured = combos.filter((c) => results?.get(KEY(c.theme, c.width))?.status === "captured");
    const failed = combos.filter((c) => results?.get(KEY(c.theme, c.width))?.status === "failed");
    const users = [...new Set([...(results?.values() ?? [])].map((r) => r.as).filter(Boolean))];
    if (unreachable[row.id] && captured.length === 0 && failed.length === 0) return { ...shown, status: "not captured", note: unreachable[row.id] };
    if (captured.length === combos.length && failed.length === 0) return { ...shown, status: "captured", users, note: `${how.get(row.id) ?? ""}${restricted[row.id] ? ` Only at ${restricted[row.id].widths.join(", ")} px: ${restricted[row.id].why}` : ""}` };
    const first = failed.map((c) => results.get(KEY(c.theme, c.width))).find(Boolean);
    const reason = first ? first.reason : "no scene reached it";
    return { ...shown, status: "FAILED", users, note: `${reason}${captured.length ? ` (captured in ${captured.map((c) => KEY(c.theme, c.width)).join(", ")})` : ""}` };
  });
  return table;
}

const cell = (text) => String(text ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

export async function writeCoverage(outDir, table, { filtered }) {
  const count = (status) => table.filter((row) => row.status === status).length;
  const reachable = table.filter((row) => !["dropped", "not run"].includes(row.status));
  const lines = [
    "# Coverage: docs/screens.md section 2",
    "",
    `- Rows in section 2: **${table.length}** (${count("dropped")} dropped, so ${table.length - count("dropped")} to show).`,
    `- Captured in every theme and width it exists in (SUB-01e only at 1440 px): **${count("captured")}**.`,
    `- Not captured, with the reason: **${count("not captured")}**.`,
    `- Failed (reachable, but a check failed): **${count("FAILED")}**.`,
    ...(filtered ? [`- Left out by --rows: ${count("not run")}. This is a partial run.`] : []),
    "",
    "Users: `avery`, `casey` and so on are the seeded demo anglers (`demo-<name>@example.com`); `dana` is the live tournament's judge and an organizer, `sam` its backup judge and an organizer; `nora` and `pat` are members created through the Create an account screen. \"anon\" is signed out.",
    "",
    "| Row | Screen | Status | As | How it was reached, or what it would need |",
    "|---|---|---|---|---|",
    ...table.map((row) => `| ${row.id} | ${cell(row.screen)} | ${row.status} | ${(row.users ?? []).join(", ") || ""} | ${cell(row.note)} |`),
    "",
  ];
  void reachable;
  await writeFile(path.join(outDir, "coverage.md"), lines.join("\n"));
}

export async function writeAxe(outDir, rec) {
  const dir = path.join(outDir, "axe");
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  const sorted = [...rec.axe].sort((a, b) => `${a.row}-${a.theme}-${a.width}`.localeCompare(`${b.row}-${b.theme}-${b.width}`));
  for (const item of sorted) {
    const file = `${item.row}-${item.theme}-${item.width}.json`;
    await writeFile(path.join(dir, file), JSON.stringify({ row: item.row, theme: item.theme, width: item.width, axeCore: item.engine, requiredRules: item.ran, violations: item.violations, incomplete: item.incomplete }, null, 1) + "\n");
  }

  const group = (kind) => {
    const map = new Map();
    for (const item of sorted) {
      for (const rule of item[kind]) {
        const entry = map.get(rule.rule) ?? { rule: rule.rule, impact: rule.impact, captures: 0, rows: new Set(), example: null, nodes: 0 };
        entry.captures++;
        entry.nodes += rule.nodeCount;
        entry.rows.add(item.row);
        entry.example ??= `${rule.nodes[0]?.target ?? ""} (${item.row}-${item.theme}-${item.width})`;
        map.set(rule.rule, entry);
      }
    }
    return [...map.values()].sort((a, b) => b.captures - a.captures || a.rule.localeCompare(b.rule));
  };
  const table = (entries) =>
    entries.length === 0
      ? ["None.", ""]
      : [
          "| Rule | Impact | Captures | Rows affected | Example selector |",
          "|---|---|---|---|---|",
          ...entries.map((e) => `| ${e.rule} | ${e.impact ?? ""} | ${e.captures} | ${[...e.rows].join(", ")} | \`${cell(e.example)}\` |`),
          "",
        ];
  const status = rec.axeRuleStatus;
  const lines = [
    "# axe-core summary",
    "",
    `${sorted.length} captures were checked with axe-core ${sorted[0]?.engine ?? "?"}, tags ${AXE_TAGS.map((t) => `\`${t}\``).join(", ")}, plus the rules ${AXE_REQUIRED_RULES.map((r) => `\`${r}\``).join(" and ")} switched on explicitly. Violations do not fail a run. The per-capture JSON is in \`axe/\`.`,
    "",
    "## Proof that the two extra rules ran",
    "",
    "Every capture records in which list axe put each rule. A rule that ends up in \"missing\" did not run.",
    "",
    "| Rule | In violations | In passes | In incomplete | In inapplicable | Missing |",
    "|---|---|---|---|---|---|",
    ...AXE_REQUIRED_RULES.map((rule) => {
      const s = status[rule] ?? { violations: 0, passes: 0, incomplete: 0, inapplicable: 0, missing: 0 };
      return `| ${rule} | ${s.violations} | ${s.passes} | ${s.incomplete} | ${s.inapplicable} | ${s.missing} |`;
    }),
    "",
    "## Violations",
    "",
    ...table(group("violations")),
    "## Incomplete (axe could not decide; a person has to look)",
    "",
    ...table(group("incomplete")),
  ];
  await writeFile(path.join(outDir, "axe-summary.md"), lines.join("\n"));
  return { captures: sorted.length, violations: group("violations"), incomplete: group("incomplete") };
}

export async function listCaptureBytes(outDir) {
  const dir = path.join(outDir, "captures");
  const files = await readdir(dir).catch(() => []);
  return files.length;
}

export async function writeReadme(outDir, meta) {
  const lines = [
    "# Baseline screenshots",
    "",
    "What the app looked like before the visual refresh: every screen state in `docs/screens.md` section 2 that a real user can reach, in light and dark, at 390 px (phone) and 1440 px (desktop), with an axe-core accessibility check on each capture. The app is the one at v0.9.0, before any refresh change.",
    "",
    "## Run it",
    "",
    "```",
    "npm run capture                                  # everything, into docs/design/baseline/",
    "npm run capture -- --rows MY-02,LB-01a           # some rows (an ID, or a prefix such as MY-02)",
    "npm run capture -- --themes dark --widths 390    # some combinations",
    "npm run capture -- --out /some/other/folder      # somewhere else (a scratch run)",
    "npm run capture -- --look new --out <folder>      # the new look; also --phone 320, --text 200 (percent), --no-build",
    "```",
    "",
    "A full run replaces everything in `captures/`. Once screens start to change, use `--out` so these \"before\" pictures survive.",
    "",
    "It builds the app, starts its own throwaway PocketBase on a free port with a fresh temporary folder, fakes the mail server, seeds it with the unmodified `scripts/seed-demo`, signs in through the real emailed-code screen, and drives the real app. It never touches 127.0.0.1:8090 or :5173, and removes everything it started when it ends or is interrupted. The exit code is non-zero if a row it should reach fails its check, is blank or is the wrong size. axe violations do not fail it.",
    "",
    "## Files",
    "",
    "- `captures/<ROW>-<light|dark>-<390|1440>.png`: the viewport (phone 390x844 at 2x, desktop 1440x900 at 1x). `...-full.png` (light only) is the whole screen when it is longer than the viewport; below 600 px the content scrolls inside the page, so it is taken with a taller viewport.",
    "- `captures/` and `axe/` are not in git (67 MB). `key/` holds the 14 screens the refresh is judged against, copied from `captures/` as lossless WebP. For the rest, run the harness on the commit you want to see.",
    "- `current-look.md`: today's colors, type, spacing and components in one page. `accessibility-audit.md`: what the captures and the code show.",
    "- `coverage.md`: every row of section 2, captured or not, as which user, how it was reached or what it would need.",
    "- `axe-summary.md` and `axe/`: accessibility findings (trimmed: rule, impact, help link, selector, a short summary; no page HTML).",
    "",
    "## Engines",
    "",
    `- 1440 px: ${meta.desktop}.`,
    `- 390 px: ${meta.phone}`,
    ...(meta.webkitError ? ["", "WebKit would not start on this machine. The error Playwright gave:", "", "```", meta.webkitError, "```", ""] : [""]),
    `- axe-core ${meta.axe}, Playwright ${meta.playwright}, PocketBase ${meta.pocketbase}, Node ${meta.node}.`,
    "- Phone width means the iPhone 15 profile (390x844, 2x, touch, mobile user agent). With Chromium that is an emulation of the size, touch and user agent; fonts and form controls are Chromium's, not Safari's. Treat the phone pictures as the layout at that width, not as how Safari draws it.",
    "",
    "## Checks on every capture",
    "",
    "- The row's own assertion passes first (the heading, the copy and the controls that row describes are on screen, the ones that must not be are not); a capture that fails it is not saved and the row fails.",
    "- The page is ready: fonts loaded, visible images decoded, no \"Loading…\", no running transition.",
    "- The picture is the right size and is not blank (a single or near-single colour fails). The run proves this check first, against a deliberately blank page and a deliberately low-contrast page (see `axe-summary.md`).",
    "- Theme is set the way the app reads it (`localStorage` key `cf-theme`) before the page loads.",
    "",
    "## What is synthetic",
    "",
    "- All data is the demo data of `scripts/seed-demo`, plus what the run makes through the app's own screens and API as the people who would: two new members (Nora V., Pat P.), and tournaments the organizers open with other dates (Spring Warm-up 2027, Autumn Classic 2026, Winter Walleye 2026, Early Fall Open 2026, four Closing Tests, a draft), with catches in them. Everyone is `@example.com`.",
    "- The photos are drawn by the harness (flat shapes labelled DEMO PHOTO, taken in pairs: holding the fish, on the scale). No real photo is used.",
    "- Mail goes to a fake SMTP server inside the harness; the codes typed are the mailed ones.",
    "- Nothing is mocked, injected or edited in the page. States that need a failed network (NOT SENT, Sending, Reconnecting) use the browser's own offline mode or blocked and delayed requests. States that depend on dates (a window that closed, a deadline that passed) are reached by an organizer creating a tournament with past dates through the app, which the app allows.",
    "",
    "## Things noticed while capturing (not fixed; this harness changes no app code)",
    "",
    "- LB-01a: Finley T. shows \"7 of 5 counted\" in a best-5 tournament (the count goes past the number that counts). The total is wrong too: scoring always adds up the best 10 (`docs/decisions.md` Open item 29).",
    "- Copy that `docs/screens.md` describes and the app does not show: EVT-02i (\"Rejoining has closed\"). SYS-01a, SYS-02a and SYS-03a have no screen at all (see `coverage.md`).",
    "- `docs/screens.md` section 2 lists 137 row IDs; its count line says 136 state rows including the dropped EVT-02n.",
    "",
    "## Known limits",
    "",
    "- Times on screen follow the clock of the run (the seed stamps catches with the time it ran), so those vary from run to run; everything else is the same each time.",
    "- The footer shows \"Build dev\" because the app is built without a release tag.",
    "- The Profile rows (PRF-01a, PRF-01e, PRF-01g) are pictures of one part of one long screen, scrolled to that part (Settings, Finishes, Appearance); PRF-01c is the top of the screen.",
    "- Rows that need a clock the harness may not move, an edit the superuser would have to make after the seed, or a screen the app does not have are listed in `coverage.md` as not captured, with what each would need.",
    "- No 200% text, 320 px, grayscale or reduced-motion captures: not part of this baseline.",
    "",
  ];
  await writeFile(path.join(outDir, "README.md"), lines.join("\n"));
}
