// Named pieces of data that scenes need, made once through the real API as the people who would
// make them (an organizer creating a tournament, an angler joining or submitting, a judge
// deciding). Nothing here uses the superuser to change a record: the superuser only seeded.
//
// Dates: the app lets an organizer create a tournament with any dates, so a window that has
// already closed is made by creating the tournament that way. A tournament whose deadline passes
// during the run is made with a deadline a few minutes ahead, and the scene that needs it
// waits for the real clock.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { COMBOS, demoAngler } from "./world.mjs";
import { api as pbApi } from "./pb.mjs";

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;
const iso = (ms) => new Date(ms).toISOString();
/** Pounds to weight_hoz (hundredths of an ounce, so 1 lb is 1600). */
export const lb = (pounds) => Math.round(pounds * 1600);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** How long after the fixtures start the "over" tournament's submit deadline passes. */
export const OVER_AFTER_MS = 6 * MIN;

export class Api {
  constructor(env) {
    this.env = env;
    this.world = env.world;
  }

  async species() {
    if (!this.env.data.species) {
      const list = await this.world.api("sam", "GET", "/api/collections/species/records?perPage=100");
      this.env.data.species = Object.fromEntries(list.items.map((s) => [s.name.toLowerCase(), s.id]));
    }
    return this.env.data.species;
  }

  /** Signs in a demo angler (the real emailed-code screens) the first time they are needed. */
  async as(key) {
    if (!this.world.users[key]) await this.world.signIn(key, key === "avery" ? undefined : demoAngler(key));
    return key;
  }

  /** A live tournament made by `maker` (an organizer): draft, then opened. Dana judges, Sam backs up. */
  async event({ maker = "sam", name, metric = "weight", best = 3, starts, ends, species = ["Largemouth bass", "Smallmouth bass"], code = "" }) {
    const ids = await this.species();
    const body = {
      name,
      status: "draft",
      metric,
      best_n: best,
      judge: this.world.users.dana.id,
      backup_judge: this.world.users.sam.id,
      starts_at: iso(starts),
      ends_at: iso(ends),
      species: species.map((s) => ids[s.toLowerCase()]),
      code_word_on: code !== "",
      code_word: code,
    };
    const created = await this.world.api(maker, "POST", "/api/collections/events/records", body);
    return this.world.api(maker, "PATCH", `/api/collections/events/records/${created.id}`, { status: "live" });
  }

  async draft({ maker = "dana", name, starts, ends }) {
    const ids = await this.species();
    return this.world.api(maker, "POST", "/api/collections/events/records", {
      name,
      status: "draft",
      metric: "weight",
      best_n: 3,
      judge: this.world.users[maker].id,
      backup_judge: this.world.users[maker === "dana" ? "sam" : "dana"].id,
      starts_at: iso(starts),
      ends_at: iso(ends),
      species: [ids["largemouth bass"]],
      code_word_on: false,
      code_word: "",
    });
  }

  async join(user, eventId) {
    return this.world.api(user, "POST", "/api/collections/entries/records", { event: eventId, angler: this.world.users[user].id });
  }

  async entryOf(user, eventId) {
    const list = await this.world.api(user, "GET", `/api/collections/entries/records?filter=${encodeURIComponent(`event = "${eventId}" && angler = "${this.world.users[user].id}"`)}`);
    return list.items[0];
  }

  /** A catch as the angler: weight_hoz (sixteenths of an ounce... hundredths of a pound x 16) or length_q (quarter inches). */
  async submit(user, entryId, { species = "Largemouth bass", weightHoz, lengthQ, at = Date.now() - 2 * HOUR, photos = 2 }) {
    const ids = await this.species();
    const pool = this.env.data.pool;
    const form = new FormData();
    form.set("entry", entryId);
    form.set("species", ids[species.toLowerCase()]);
    if (weightHoz !== undefined) form.set("weight_hoz", String(weightHoz));
    if (lengthQ !== undefined) form.set("length_q", String(lengthQ));
    form.set("client_uuid", crypto.randomUUID());
    form.set("captured_at", iso(at));
    form.set("photo_captured_at", JSON.stringify(Array.from({ length: photos }, (_, i) => iso(at + i * 90_000))));
    const start = (this.env.data.photoNext = ((this.env.data.photoNext ?? -2) + 2) % pool.length);
    for (let i = 0; i < photos; i++) {
      const file = pool[(start + i) % pool.length];
      form.append("photo", new Blob([await readFile(file)], { type: "image/jpeg" }), `photo-${i + 1}.jpg`);
    }
    return this.world.api(user, "POST", "/api/collections/catches/records", form);
  }

  /** The angler changes their own pending catch (what the Edit form sends). */
  async edit(user, record, fields) {
    return this.world.api(user, "PATCH", `/api/collections/catches/records/${record.id}`, { rev: record.rev, ...fields });
  }

  async retract(user, record) {
    return this.world.api(user, "PATCH", `/api/collections/catches/records/${record.id}`, { rev: record.rev, status: "retracted" });
  }

  async decide(user, record, body) {
    return this.world.api(user, "PATCH", `/api/collections/catches/records/${record.id}`, { rev: record.rev, ...body });
  }

  async patchEvent(user, eventId, body) {
    return this.world.api(user, "PATCH", `/api/collections/events/records/${eventId}`, body);
  }

  async withdraw(user, entryId, reason) {
    return this.world.api(user, "PATCH", `/api/collections/entries/records/${entryId}`, reason ? { withdrawn: true, withdraw_reason: reason } : { withdrawn: true });
  }

  async waitUntil(ms, why) {
    const left = ms - Date.now();
    if (left > 0) {
      console.log(`  waiting ${Math.ceil(left / 1000)} s for ${why}`);
      await pause(left + 1500);
    }
  }
}

export const NAMES = {
  pre: "Spring Warm-up 2027",
  late: "Autumn Classic 2026",
  lenwin: "Winter Walleye 2026",
  over: "Early Fall Open 2026",
  draft: "Winter Opener 2027",
};

export const fixtures = {
  /**
   * The tournaments the date-dependent rows need, all opened by Sam (an organizer) through the API:
   * one that has not started, one whose window closed an hour ago (submissions still open), a
   * length tournament in its window, and one whose final deadline passes OVER_AFTER_MS from now.
   * Avery joins all four; Casey and Blake fish the last one (Casey withdraws himself, Dana
   * withdraws Blake), so that tournament has every kind of entry.
   */
  async events(env) {
    const api = new Api(env);
    const now = Date.now();
    const E = (env.data.events = {});
    E.pre = await api.event({ name: NAMES.pre, starts: now + 3 * DAY, ends: now + 24 * DAY });
    E.late = await api.event({ name: NAMES.late, starts: now - 6 * DAY, ends: now - HOUR, code: "PIKE" });
    // An outage moved its final deadline, so SUB-01c shows the extension note too.
    await api.patchEvent("sam", E.late.id, { deadline_ext_min: 180 });
    E.lenwin = await api.event({ name: NAMES.lenwin, metric: "length", species: ["Walleye"], starts: now - 2 * DAY, ends: now + 10 * DAY });
    E.over = await api.event({ name: NAMES.over, starts: now - 6 * DAY, ends: now - 24 * HOUR + OVER_AFTER_MS });
    env.data.overDeadline = Date.parse(E.over.submit_deadline.replace(" ", "T"));
    await api.as("casey");
    await api.as("blake");
    for (const event of Object.values(E)) await api.join("avery", event.id);
    const entry = {};
    for (const user of ["avery", "casey", "blake"]) entry[user] = user === "avery" ? await api.entryOf("avery", E.over.id) : await api.join(user, E.over.id);
    const inWindow = Date.parse(E.over.ends_at.replace(" ", "T")) - 2 * HOUR;
    env.data.overCatches = {
      avery: await api.submit("avery", entry.avery.id, { weightHoz: lb(3.12), at: inWindow }),
      casey: await api.submit("casey", entry.casey.id, { weightHoz: lb(2.95), at: inWindow - HOUR }),
      blake: await api.submit("blake", entry.blake.id, { weightHoz: lb(3.86), at: inWindow - 2 * HOUR }),
    };
    await api.withdraw("casey", entry.casey.id);
    await api.withdraw("dana", entry.blake.id, "Entered by mistake for another club's event.");
    // Avery's first catch in the tournament whose window has closed: a late submission, flagged.
    const lateEntry = await api.entryOf("avery", E.late.id);
    env.data.lateCatch = await api.submit("avery", lateEntry.id, { weightHoz: lb(3.3), at: now - 3 * HOUR });
    // Their deadlines pass on the same clock as the "over" tournament's, so nothing waits twice.
    await env.need("closing");
  },

  /** The "over" tournament's submit deadline has passed (waits for the real clock). */
  async overPassed(env) {
    await env.need("events");
    const api = new Api(env);
    await api.waitUntil(env.data.overDeadline, "the Early Fall Open deadline");
  },

  /** Dana closes the "over" tournament (the API call the Close screen makes). */
  async closed(env) {
    await env.need("overPassed");
    const api = new Api(env);
    await api.patchEvent("dana", env.data.events.over.id, { status: "closed" });
  },

  /** The judge decides everything pending in the "over" tournament, so it can be finalized. */
  async judged(env) {
    await env.need("closed");
    const api = new Api(env);
    for (const who of ["avery", "casey", "blake"]) {
      const list = await env.world.api("dana", "GET", `/api/collections/catches/records?filter=${encodeURIComponent(`id = "${env.data.overCatches[who].id}"`)}`);
      const record = list.items[0];
      await api.decide("dana", record, who === "blake" ? { status: "rejected", reason: "The scale in the photo can't be read." } : { status: "verified" });
    }
  },

  /** The tournament code word changes after Avery's late catch was submitted (JDG-02i). */
  async codeChanged(env) {
    await env.need("events");
    const api = new Api(env);
    await api.patchEvent("sam", env.data.events.late.id, { code_word: "HERON" });
  },

  /** Dana, the judge, fishes too: a pending catch of Dana's in the "late" tournament (the backup judge's queue). */
  async danaCatch(env) {
    await env.need("events");
    const api = new Api(env);
    const entry = await api.entryOf("dana", env.data.events.late.id);
    env.data.danaCatch = await api.submit("dana", entry.id, { weightHoz: lb(3.61), at: Date.now() - 4 * HOUR });
  },

  /**
   * Which seeded angler has a rejected, a retracted and a corrected catch in the live tournament.
   * Only reads (as the superuser, for the lookup); they then sign in through the real screens.
   */
  async found(env) {
    const server = env.world.server;
    const query = async (route) => (await pbApi(server, "GET", route)).items;
    const live = (await query(`/api/collections/events/records?filter=${encodeURIComponent('name = "Fall Bass 2026"')}`))[0];
    const first = async (status) => {
      const items = await query(`/api/collections/catches/records?perPage=50&expand=entry.angler&filter=${encodeURIComponent(`status = "${status}" && entry.event = "${live.id}" && entry.withdrawn = false`)}`);
      const hit = items[0];
      if (!hit) throw new Error(`no ${status} catch in the live tournament`);
      return hit.expand.entry.expand.angler.email.replace(/^demo-(.*)@example\.com$/, "$1");
    };
    const corrected = await query(`/api/collections/audit_log/records?perPage=200&filter=${encodeURIComponent('action = "correct"')}`);
    let correctedUser = null;
    for (const row of corrected) {
      const hit = (await query(`/api/collections/catches/records?perPage=1&expand=entry.angler&filter=${encodeURIComponent(`id = "${row.catch}" && entry.event = "${live.id}"`)}`))[0];
      if (hit) {
        correctedUser = hit.expand.entry.expand.angler.email.replace(/^demo-(.*)@example\.com$/, "$1");
        break;
      }
    }
    if (!correctedUser) throw new Error("no corrected catch in the live tournament");
    const found = { rejected: await first("rejected"), retracted: await first("retracted"), corrected: correctedUser };
    const api = new Api(env);
    for (const key of new Set(Object.values(found))) await api.as(key);
    env.data.found = found;
  },

  /** Nora joins Fall Bass 2026 (what the Join tournament button sends). */
  async noraJoined(env) {
    const api = new Api(env);
    const live = (await env.world.api("nora", "GET", `/api/collections/events/records?filter=${encodeURIComponent('name = "Fall Bass 2026"')}`)).items[0];
    await api.join("nora", live.id);
  },

  /** Four more tournaments whose deadline passes soon, one per theme and width, for the refused Close (ORG-05b). */
  async closing(env) {
    const api = new Api(env);
    const now = Date.now();
    env.data.closing = [];
    for (const letter of ["A", "B", "C", "D"]) {
      env.data.closing.push(await api.event({ name: `Closing Test ${letter}`, starts: now - 6 * DAY, ends: now - 24 * HOUR + OVER_AFTER_MS }));
    }
    env.data.closingDeadline = Date.parse(env.data.closing[0].submit_deadline.replace(" ", "T"));
  },

  async closingPassed(env) {
    await env.need("closing");
    await new Api(env).waitUntil(env.data.closingDeadline, "the Closing Test deadlines");
  },

  /**
   * Avery always has a pending catch in the live tournament. The seed's catches shift with the
   * time of day (it moves a catch that would be under an hour old), so some days Avery has none.
   */
  async averyPending(env) {
    const api = new Api(env);
    const read = async (route, filter) => (await env.world.api("avery", "GET", `${route}?filter=${encodeURIComponent(filter)}`)).items;
    const live = (await read("/api/collections/events/records", 'name = "Fall Bass 2026"'))[0];
    const entry = await api.entryOf("avery", live.id);
    const pending = await read("/api/collections/catches/records", `entry = "${entry.id}" && status = "pending"`);
    if (pending.length === 0) await api.submit("avery", entry.id, { weightHoz: lb(4.84) });
  },

  /** Dana drafts a tournament (what Save draft sends); it stays a draft. */
  async draft(env) {
    const api = new Api(env);
    const now = Date.now();
    env.data.draft = await api.draft({ maker: "dana", name: NAMES.draft, starts: now + 20 * DAY, ends: now + 62 * DAY });
  },

  /**
   * Four sign-in code screens left open (one per theme and width), each with a code that was really
   * mailed. The codes expire 10 real minutes later; AUTH-02c types them then.
   */
  async expiredCodes(env) {
    const held = [];
    const people = ["blake", "devin", "emery", "finley"];
    for (const [i, combo] of COMBOS.entries()) {
      const { email } = demoAngler(people[i]);
      const context = await env.world.context(null, combo);
      const page = await context.newPage();
      await page.goto("/");
      await page.locator("#signin-email").fill(email);
      const since = Date.now() - 50;
      await page.getByRole("button", { name: "Send code" }).click();
      const code = await env.world.mailedCode(email, since);
      await page.locator("#signin-code").waitFor();
      held.push({ combo, context, page, code });
    }
    env.data.expired = { held, at: Date.now() + 10 * MIN + 20_000 };
  },
};
