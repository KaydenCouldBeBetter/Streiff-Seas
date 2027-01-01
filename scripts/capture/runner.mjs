// Runs the scenes. A scene is the flow of one user through a few screens that share state; it
// calls shoot(row, ...) wherever a screens.md row is on screen. A scene runs once per theme x
// width combination (four), in its own browser context, and its combinations run side by side
// unless it says otherwise.

import { shoot as capture } from "./capture.mjs";
import { COMBOS } from "./world.mjs";
import { RESTRICTED } from "./unreachable.mjs";

/** --rows tokens: an ID matches itself and anything that starts with it ("MY-02" is MY-02a to MY-02i). */
export function rowSelector(tokens) {
  if (!tokens || tokens.length === 0) return () => true;
  return (id) => tokens.some((token) => id === token || id.startsWith(token));
}

export class Env {
  constructor(world, fixtures) {
    this.world = world;
    this.fixtures = fixtures;
    this.done = new Map();
    this.data = {};
  }

  /** Runs a named fixture once (it builds data through the real API as real users) and returns its result. */
  need(name) {
    if (!this.done.has(name)) {
      const fixture = this.fixtures[name];
      if (!fixture) throw new Error(`no fixture named ${name}`);
      const run = Promise.resolve().then(() => fixture(this));
      // A fixture that failed is tried again by the next scene that needs it.
      run.catch(() => this.done.delete(name));
      this.done.set(name, run);
    }
    return this.done.get(name);
  }
}

/** Rows a scene reaches only at some widths (RESTRICTED in unreachable.mjs) are not expected at the others. */
const appliesTo = (row, combo) => !RESTRICTED[row] || RESTRICTED[row].widths.includes(combo.width);

export async function runScenes({ scenes, world, env, rec, selected, combos = COMBOS, log = console.log }) {
  for (const scene of scenes) {
    const wanted = scene.rows.filter(selected);
    if (wanted.length === 0) continue;
    const started = Date.now();
    log(`scene ${scene.id}: ${wanted.length} row(s)`);
    try {
      for (const need of scene.needs ?? []) await env.need(need);
      if (scene.before) await scene.before(env);
      scene.resolvedUser = typeof scene.user === "function" ? scene.user(env) : scene.user;
    } catch (error) {
      for (const row of wanted) for (const combo of combos) rec.note(row, combo, { status: "failed", reason: `scene ${scene.id} setup failed: ${firstLine(error)}`, as: (scene.resolvedUser ?? scene.user ?? "anon") });
      log(`  scene ${scene.id} setup failed: ${firstLine(error)}`);
      continue;
    }
    const comboRun = async (combo) => {
      const seen = new Set();
      const wanted = scene.rows.filter(selected).filter((row) => appliesTo(row, combo));
      const ctx = {
        env,
        world,
        combo,
        scene,
        /** Another signed-in user in the same combination, for flows with two people in them. */
        other: (user, fn) => world.withPage(user, combo, fn),
      };
      try {
        await world.withPage(scene.resolvedUser ?? null, combo, async (page, context) => {
          ctx.page = page;
          ctx.context = context;
          ctx.shootOn = async (target, row, options = {}) => {
            if (!scene.rows.includes(row)) throw new Error(`scene ${scene.id} shot ${row}, which it doesn't list`);
            if (!selected(row)) return false;
            seen.add(row);
            return capture(rec, target, combo, row, { as: options.as ?? (scene.resolvedUser ?? scene.user ?? "anon"), ...options });
          };
          ctx.shoot = (row, options) => ctx.shootOn(page, row, options);
          await scene.run(ctx);
        });
      } catch (error) {
        log(`  scene ${scene.id} ${combo.theme}-${combo.width} stopped: ${firstLine(error)}`);
        for (const row of wanted) {
          if (!seen.has(row) || !rec.rows.get(row)?.has(`${combo.theme}-${combo.width}`)) {
            rec.note(row, combo, { status: "failed", reason: `scene ${scene.id} stopped before it: ${firstLine(error)}`, as: (scene.resolvedUser ?? scene.user ?? "anon") });
          }
        }
        return;
      }
      for (const row of wanted) {
        if (!rec.rows.get(row)?.has(`${combo.theme}-${combo.width}`)) {
          rec.note(row, combo, { status: "failed", reason: `scene ${scene.id} finished without reaching it`, as: (scene.resolvedUser ?? scene.user ?? "anon") });
        }
      }
    };
    if (scene.serial) for (const combo of combos) await comboRun(combo);
    else await Promise.all(combos.map(comboRun));
    if (scene.after) await scene.after(env).catch((error) => log(`  scene ${scene.id} cleanup: ${firstLine(error)}`));
    log(`  done in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  }
}

const firstLine = (error) => String(error?.message ?? error).split("\n").filter((l) => l.trim()).slice(0, 3).join(" ").slice(0, 400);
