// One capture: wait until the page is really ready, check the row's own assertions, take the
// picture, check the picture is not blank and is the size it should be, and run axe-core on the
// same page state. Results are collected by the Recorder, which the run writes out at the end.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { decodePng, describePicture, encodePng } from "./png.mjs";

export const WIDTHS = { 390: { width: 390, height: 844, scale: 2 }, 1440: { width: 1440, height: 900, scale: 1 } };
export const THEMES = ["light", "dark"];

/** Pictures with a smaller share of non-dominant pixels than this count as blank. */
const BLANK_SHARE = 0.002;
const MAX_FULL_HEIGHT = 9000;

export const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
export const AXE_REQUIRED_RULES = ["color-contrast-enhanced", "target-size"];

export class Recorder {
  constructor(outDir) {
    this.outDir = outDir;
    /** rowId -> comboKey -> { status, reason?, files, as } */
    this.rows = new Map();
    /** every axe result: { row, theme, width, violations, incomplete, ran } */
    this.axe = [];
    this.axeRuleStatus = {};
  }

  note(rowId, combo, result) {
    if (!this.rows.has(rowId)) this.rows.set(rowId, new Map());
    this.rows.get(rowId).set(`${combo.theme}-${combo.width}`, result);
  }
}

/** Playwright locators for the small description language the rows use. */
export function locate(page, item) {
  if (typeof item === "string" || item instanceof RegExp) return page.getByText(item).filter({ visible: true }).first();
  if (item.button) return page.getByRole("button", { name: item.button }).filter({ visible: true }).first();
  if (item.radio) return page.getByRole("radio", { name: item.radio }).filter({ visible: true }).first();
  if (item.switch) return page.getByRole("switch", { name: item.switch }).filter({ visible: true }).first();
  if (item.link) return page.getByRole("link", { name: item.link }).filter({ visible: true }).first();
  if (item.heading) return page.getByRole("heading", { name: item.heading }).filter({ visible: true }).first();
  if (item.label) return page.getByLabel(item.label).filter({ visible: true }).first();
  if (item.role) return page.getByRole(item.role, { name: item.name }).filter({ visible: true }).first();
  throw new Error(`unknown expectation ${JSON.stringify(item)}`);
}

const describe = (item) => {
  if (typeof item === "string" || item instanceof RegExp) return String(item);
  return Object.entries(item).map(([kind, value]) => `${kind} ${String(value)}`).join(" ");
};

/** Every `expect` item visible, every `absent` item not. Throws one error naming what is wrong. */
export async function assertRow(page, { expect = [], absent = [], check, timeout = 8000 }) {
  const problems = [];
  for (const item of expect) {
    try {
      await locate(page, item).waitFor({ state: "visible", timeout });
    } catch {
      problems.push(`expected ${describe(item)}`);
    }
  }
  for (const item of absent) {
    if (await locate(page, item).isVisible()) problems.push(`did not expect ${describe(item)}`);
  }
  if (check) {
    try {
      await check(page);
    } catch (error) {
      problems.push(String(error.message ?? error).split("\n")[0]);
    }
  }
  if (problems.length > 0) {
    const text = (await page.evaluate(() => document.body.innerText).catch(() => "")).replace(/\s+/g, " ").slice(0, 240);
    throw new Error(`${problems.join("; ")} (page says: "${text}")`);
  }
}

export async function waitReady(page, { loading = false } = {}) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    (allowLoading) => {
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
      };
      if (!allowLoading && /\bloading[ a-z]*(?:…|\.\.\.)/i.test(document.body.innerText)) return false;
      for (const img of document.images) {
        if (visible(img) && (!img.complete || img.naturalWidth === 0)) return false;
      }
      for (const a of document.getAnimations()) {
        if (a.playState !== "running") continue;
        const end = a.effect?.getComputedTiming().endTime;
        if (Number.isFinite(end)) return false; // a running transition or finite animation
      }
      return true;
    },
    loading,
    { timeout: 20_000 },
  );
  await page.evaluate(async () => {
    const shown = [...document.images].filter((img) => img.getBoundingClientRect().width > 0);
    await Promise.all(shown.map((img) => img.decode().catch(() => {})));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

/** True when the content scrolls: below 600 px it is .screen-content, wider it is the page. */
async function overflow(page) {
  return page.evaluate(() => {
    const pageExtra = document.documentElement.scrollHeight - window.innerHeight;
    let extra = Math.max(0, pageExtra);
    for (const el of document.querySelectorAll(".screen-content, .pane, [data-scroll]")) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const style = getComputedStyle(el);
      if (/(auto|scroll)/.test(style.overflowY)) extra = Math.max(extra, el.scrollHeight - el.clientHeight);
    }
    return extra;
  });
}

function checkPicture(buffer, expected) {
  const picture = describePicture(decodePng(buffer));
  const problems = [];
  if (picture.width !== expected.width * expected.scale || picture.height !== expected.height * expected.scale) {
    problems.push(`size ${picture.width}x${picture.height}, expected ${expected.width * expected.scale}x${expected.height * expected.scale}`);
  }
  if (picture.colors <= 1 || picture.otherShare < BLANK_SHARE) problems.push(`blank (${picture.colors} colors, ${(picture.otherShare * 100).toFixed(3)}% not the main color)`);
  return problems;
}

/** The blank check, exported for the self-test. Returns the problems found (empty is fine). */
export function pictureProblems(buffer, width, scale = 1, height = 844) {
  return checkPicture(buffer, { width, height, scale });
}

const trimTarget = (target) => (Array.isArray(target) ? target.join(" ") : String(target)).slice(0, 200);

function trimAxe(items) {
  return items.map((rule) => ({
    rule: rule.id,
    impact: rule.impact ?? null,
    help: rule.help,
    helpUrl: rule.helpUrl,
    nodeCount: rule.nodes.length,
    nodes: rule.nodes.slice(0, 12).map((node) => ({
      target: trimTarget(node.target),
      summary: (node.failureSummary ?? node.any?.[0]?.message ?? "").replace(/\s+/g, " ").replace(/^Fix (any|all) of the following: ?/, "").slice(0, 220),
    })),
  }));
}

/**
 * Takes one capture of the page as it is now. `row` is the screens.md row ID. Never throws for a
 * failed assertion or a bad picture: it records the failure and returns false.
 */
export async function shoot(rec, page, combo, row, options = {}) {
  const spec = WIDTHS[combo.width];
  const base = `${row}-${combo.theme}-${combo.width}`;
  const dir = path.join(rec.outDir, "captures");
  try {
    await mkdir(dir, { recursive: true });
    await page.waitForLoadState("domcontentloaded");
    await assertRow(page, options);
    await waitReady(page, { loading: options.loading });
    // The state may have moved on while we waited (a late refresh); check it still holds.
    await assertRow(page, { ...options, timeout: 2000 });
    const files = [];
    // A screen can flash "Loading..." again between the readiness check and the picture (a reload
    // after a refusal, say); if the text is on screen after the picture, wait and take it again.
    let raw;
    for (let attempt = 0; ; attempt++) {
      raw = await page.screenshot({ type: "png", caret: "hide", animations: "disabled" });
      const stillLoading = !options.loading && (await page.evaluate(() => /\bloading[ a-z]*(?:…|\.\.\.)/i.test(document.body.innerText)));
      if (!stillLoading) break;
      if (attempt >= 4) throw new Error("still says Loading… after 5 pictures");
      await waitReady(page, { loading: options.loading });
    }
    const problems = checkPicture(raw, spec);
    if (problems.length > 0) throw new Error(`picture check failed: ${problems.join("; ")}`);
    await writeFile(path.join(dir, `${base}.png`), encodePng(decodePng(raw)));
    files.push(`${base}.png`);

    await runAxe(rec, page, combo, row);

    // A light-theme picture of everything, when the screen is longer than the viewport.
    if (combo.theme === "light" && !options.noFull) {
      const extra = await overflow(page);
      if (extra > 4) {
        const height = Math.min(spec.height + extra + 8, MAX_FULL_HEIGHT);
        await page.setViewportSize({ width: spec.width, height });
        await waitReady(page, { loading: options.loading });
        const full = await page.screenshot({ type: "png", caret: "hide", animations: "disabled" });
        const fullProblems = checkPicture(full, { ...spec, height });
        if (fullProblems.length > 0) throw new Error(`full picture check failed: ${fullProblems.join("; ")}`);
        await writeFile(path.join(dir, `${base}-full.png`), encodePng(decodePng(full)));
        files.push(`${base}-full.png`);
        await page.setViewportSize({ width: spec.width, height: spec.height });
        await waitReady(page, { loading: options.loading });
      }
    }
    rec.note(row, combo, { status: "captured", files, as: options.as ?? null });
    return true;
  } catch (error) {
    rec.note(row, combo, { status: "failed", reason: String(error.message ?? error).split("\n")[0].slice(0, 400), as: options.as ?? null });
    console.error(`  FAIL ${base}: ${String(error.message ?? error).split("\n")[0].slice(0, 300)}`);
    // Put the viewport back if a full-height attempt was interrupted.
    await page.setViewportSize({ width: spec.width, height: spec.height }).catch(() => {});
    return false;
  }
}

/**
 * Two passes, merged: the tagged rules (WCAG 2.0 to 2.2, A and AA), and the two rules that are not in
 * those tags or need switching on by name. axe-core's withTags() and withRules() replace each
 * other, so they cannot be combined in one call. Note that color-contrast-enhanced only reports
 * text between 4.5:1 and 7:1; below 4.5 the AA rule (color-contrast) reports it instead.
 */
export async function analyzeAxe(page) {
  const tagged = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const named = await new AxeBuilder({ page }).withRules(AXE_REQUIRED_RULES).analyze();
  const merged = { testEngine: tagged.testEngine };
  for (const list of ["violations", "passes", "incomplete", "inapplicable"]) {
    const seen = new Set(tagged[list].map((r) => r.id));
    merged[list] = [...tagged[list], ...named[list].filter((r) => !seen.has(r.id))];
  }
  return merged;
}

async function runAxe(rec, page, combo, row) {
  const results = await analyzeAxe(page);
  const ran = {};
  for (const rule of AXE_REQUIRED_RULES) {
    const where = ["violations", "passes", "incomplete", "inapplicable"].find((list) => results[list].some((r) => r.id === rule));
    ran[rule] = where ?? "missing";
    rec.axeRuleStatus[rule] ??= { violations: 0, passes: 0, incomplete: 0, inapplicable: 0, missing: 0 };
    rec.axeRuleStatus[rule][where ?? "missing"]++;
  }
  rec.axe.push({
    row,
    theme: combo.theme,
    width: combo.width,
    engine: results.testEngine?.version ?? null,
    ran,
    violations: trimAxe(results.violations),
    incomplete: trimAxe(results.incomplete),
  });
}
