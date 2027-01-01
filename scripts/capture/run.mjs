#!/usr/bin/env node
// npm run capture: builds the app, boots a throwaway PocketBase, seeds it, drives the real app
// and writes the baseline screenshots, axe results and coverage to docs/design/baseline/.

import { spawn } from "node:child_process";
import { mkdir, rm, readdir, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chromium, webkit } from "playwright";
import { AXE_REQUIRED_RULES, Recorder, THEMES, WIDTHS, analyzeAxe, pictureProblems } from "./capture.mjs";
import { installSignalHandlers, onCleanup, runCleanup } from "./cleanup.mjs";
import { startPocketBase, api, REPO_ROOT } from "./pb.mjs";
import { startFakeSmtp } from "./smtp.mjs";
import { makePhotoPool } from "./photos.mjs";
import { seedDemo } from "./seed.mjs";
import { COMBOS, NEWCOMER, PROFILER, World } from "./world.mjs";
import { Env, rowSelector, runScenes } from "./runner.mjs";
import { readRows } from "./rows.mjs";
import { RESTRICTED, UNREACHABLE } from "./unreachable.mjs";
import { classify, writeAxe, writeCoverage, writeReadme } from "./report.mjs";
import { fixtures } from "./fixtures.mjs";
import { preSeedScenes, scenes } from "./scenes/index.mjs";

const started = Date.now();
const log = (...args) => console.log(`[${((Date.now() - started) / 1000).toFixed(0).padStart(3)} s]`, ...args);

function parseArgs(argv) {
  const options = { rows: [], themes: THEMES, widths: Object.keys(WIDTHS).map(Number), out: path.join(REPO_ROOT, "docs", "design", "baseline"), look: "original", phone: 390, text: 100, build: true };
  for (let i = 0; i < argv.length; i++) {
    const [flag, inline] = argv[i].split("=");
    const value = () => inline ?? argv[++i];
    if (flag === "--rows") options.rows = value().split(",").map((s) => s.trim()).filter(Boolean);
    else if (flag === "--themes") options.themes = value().split(",").map((s) => s.trim());
    else if (flag === "--widths") options.widths = value().split(",").map((s) => Number(s.trim()));
    else if (flag === "--out") options.out = path.resolve(value());
    else if (flag === "--look") options.look = value();
    else if (flag === "--phone") options.phone = Number(value());
    else if (flag === "--text") options.text = Number(value());
    else if (flag === "--no-build") options.build = false;
    else throw new Error(`unknown option ${flag} (use --rows, --themes, --widths, --out, --look, --phone, --text, --no-build)`);
  }
  for (const theme of options.themes) if (!THEMES.includes(theme)) throw new Error(`--themes: ${theme} is not light or dark`);
  for (const width of options.widths) if (!WIDTHS[width]) throw new Error(`--widths: ${width} is not 390 or 1440`);
  if (!["original", "new"].includes(options.look)) throw new Error(`--look: ${options.look} is not original or new`);
  if (!(options.phone >= 280 && options.phone < 600)) throw new Error(`--phone: ${options.phone} is not a phone's width`);
  if (!(options.text >= 100 && options.text <= 300)) throw new Error(`--text: ${options.text} is not from 100 to 300`);
  // The files are still named -390, so such a run must not land on the baseline's pictures.
  const special = options.look !== "original" || options.phone !== 390 || options.text !== 100;
  if (special && options.out === path.join(REPO_ROOT, "docs", "design", "baseline")) throw new Error("--look, --phone and --text need --out: the baseline is today's look at 390 px");
  return options;
}

function build() {
  return new Promise((resolve, reject) => {
    const child = spawn("npm", ["run", "build"], { cwd: REPO_ROOT, stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (c) => (output += c));
    child.stderr.on("data", (c) => (output += c));
    child.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`npm run build failed (${code}):\n${output.slice(-3000)}`))));
  });
}

const home = (text) => String(text).replaceAll(os.homedir(), "~").replace(/\/tmp\/[^\s'"]+/g, "<tmp>");

/** The phone engine: WebKit if it starts, otherwise Chromium with the same iPhone profile. */
async function launchBrowsers() {
  const desktop = await chromium.launch();
  const meta = { desktop: `Chromium ${desktop.version()} (Playwright)` };
  onCleanup("close Chromium", () => desktop.close());
  let phone = desktop;
  try {
    const wk = await webkit.launch();
    onCleanup("close WebKit", () => wk.close());
    phone = wk;
    meta.phone = `WebKit ${wk.version()} (Playwright), iPhone 15 profile.`;
  } catch (error) {
    const lines = home(error.message).split("\n").filter((l) => l.trim() && !/BEWARE|downloading fallback|^\s*$/.test(l)).slice(0, 14);
    meta.webkitError = lines.join("\n");
    meta.phone = `Chromium ${desktop.version()} (Playwright) with the iPhone 15 profile, because WebKit did not start here (below).`;
  }
  return { browsers: { 390: phone, 1440: desktop }, desktop, meta };
}

/** The checks must be able to fail: a blank page must be refused, and axe must flag a bad page. */
async function selfTest(browser) {
  const results = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  try {
    await page.setContent('<html><body style="margin:0;background:#fff"></body></html>');
    const blank = pictureProblems(await page.screenshot({ type: "png" }), 390, 2, 844);
    results.push({ name: "blank page is refused by the blank check", ok: blank.length > 0, detail: blank.join("; ") });
    await page.setContent('<html><body style="margin:0;background:#fff"><p style="font:16px sans-serif;margin:20px">Not blank: some text, <button>and a button</button></p></body></html>');
    const fine = pictureProblems(await page.screenshot({ type: "png" }), 390, 2, 844);
    results.push({ name: "a page with content passes the blank check", ok: fine.length === 0, detail: fine.join("; ") });
    const wrong = pictureProblems(await page.screenshot({ type: "png" }), 1440, 1, 900);
    results.push({ name: "a picture of the wrong size is refused", ok: wrong.some((p) => p.startsWith("size")), detail: wrong.join("; ") });
    await page.setContent('<!doctype html><html lang="en"><head><title>t</title></head><body><main><p style="color:#767676;background:#fff;font:14px sans-serif">Mid contrast text (4.5 to 7)</p><p style="color:#cccccc;background:#fff;font:14px sans-serif">Low contrast text</p><button style="width:12px;height:12px;padding:0;border:1px solid #000" aria-label="tiny one"></button><button style="width:12px;height:12px;padding:0;border:1px solid #000" aria-label="tiny two"></button></main></body></html>');
    const axe = await analyzeAxe(page);
    for (const rule of ["color-contrast", ...AXE_REQUIRED_RULES]) {
      results.push({ name: `axe flags a deliberately bad page under ${rule}`, ok: axe.violations.some((v) => v.id === rule), detail: "" });
    }
  } finally {
    await context.close();
  }
  return results;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const selected = rowSelector(options.rows);
  const combos = COMBOS.filter((c) => options.themes.includes(c.theme) && options.widths.includes(c.width));
  const partial = options.rows.length > 0 || combos.length !== COMBOS.length;
  installSignalHandlers();

  WIDTHS[390].width = options.phone;
  if (options.build) {
    log("building the app");
    await build();
  }

  const { browsers, desktop, meta } = await launchBrowsers();
  log(`engines: 1440 ${meta.desktop}; 390 ${meta.phone}`);

  const tests = await selfTest(desktop);
  for (const t of tests) log(`self-test ${t.ok ? "ok  " : "FAIL"} ${t.name}${t.detail ? ` (${t.detail})` : ""}`);
  if (tests.some((t) => !t.ok)) throw new Error("the self-test failed: the checks cannot be trusted, so nothing was captured");

  const tmp = await import("node:fs/promises").then((fs) => fs.mkdtemp(path.join(os.tmpdir(), "streiff-capture-out-")));
  onCleanup("remove scratch output folder", () => rm(tmp, { recursive: true, force: true }));
  const rec = new Recorder(tmp);

  const server = await startPocketBase();
  const smtp = await startFakeSmtp();
  onCleanup("stop fake SMTP", () => smtp.stop());
  meta.pocketbase = server.version;
  log(`PocketBase ${server.version} on a free port`);
  await api(server, "PATCH", "/api/settings", {
    meta: { senderName: "Streiff Seas", senderAddress: "codes@example.test" },
    smtp: { enabled: true, host: smtp.host, port: smtp.port, tls: false, authMethod: "PLAIN", username: "", password: "" },
  });
  const world = new World({ browsers, server, smtp, look: options.look, text: options.text });
  const env = new Env(world, fixtures);
  const pool = await makePhotoPool(desktop, path.join(server.dir, "photos"));
  env.data.pool = pool;

  log("creating accounts through Create an account");
  await world.signUp("nora", NEWCOMER);
  await world.signUp("pat", PROFILER);
  await runScenes({ scenes: preSeedScenes, world, env, rec, selected, combos, log });

  log("seeding (scripts/seed-demo)");
  await seedDemo(server, path.join(server.dir, "photos"));
  for (const key of ["avery", "casey", "riley", "dana", "sam"]) await world.signIn(key);
  await env.need("averyPending");
  if (selected("AUTH-02c")) await env.need("expiredCodes");
  log("signed in; running scenes");
  await runScenes({ scenes, world, env, rec, selected, combos, log });

  // Results.
  const rows = await readRows();
  const how = new Map();
  for (const scene of [...preSeedScenes, ...scenes]) for (const id of scene.rows) how.set(id, scene.rowHow?.[id] ?? scene.how ?? "");
  const table = classify({ rows, rec, unreachable: UNREACHABLE, restricted: RESTRICTED, selected, how, combos });

  // Move the pictures into place (only the rows run, so a partial run leaves the rest alone).
  await mkdir(path.join(options.out, "captures"), { recursive: true });
  const { cp } = await import("node:fs/promises");
  if (!partial) await rm(path.join(options.out, "captures"), { recursive: true, force: true });
  await cp(path.join(tmp, "captures"), path.join(options.out, "captures"), { recursive: true }).catch(() => {});
  meta.axe = rec.axe[0]?.engine ?? "?";
  meta.playwright = (await import("playwright/package.json", { with: { type: "json" } })).default.version;
  meta.node = process.version;
  await writeCoverage(options.out, table, { filtered: partial });
  const axe = await writeAxe(options.out, rec);
  if (!partial) await writeReadme(options.out, meta);

  const failed = table.filter((row) => row.status === "FAILED");
  const count = (s) => table.filter((r) => r.status === s).length;
  log(`rows: ${count("captured")} captured, ${count("not captured")} not captured, ${count("dropped")} dropped, ${failed.length} failed, of ${table.length}`);
  for (const row of failed) log(`  FAILED ${row.id}: ${row.note}`);
  log(`axe: ${axe.captures} captures, ${axe.violations.length} violating rules, ${axe.incomplete.length} incomplete rules; required rules: ${JSON.stringify(rec.axeRuleStatus)}`);
  return failed.length === 0 ? 0 : 1;
}

let code = 1;
try {
  code = await main();
} catch (error) {
  console.error(`capture: ${error?.stack ?? error}`);
} finally {
  await runCleanup();
}
log(`finished in ${((Date.now() - started) / 1000).toFixed(0)} s`);
process.exit(code);
