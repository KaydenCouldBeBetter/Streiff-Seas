// screens.md 2.2 and 2.3 as Avery M. in the tournaments the fixtures make: one that has not
// started, one whose window closed an hour ago, a length tournament in its window.

import { fillCatch, openEvent, settled, tab, visibleButton } from "../nav.mjs";
import { NAMES } from "../fixtures.mjs";

export const averyEventsScene = {
  id: "avery-events",
  user: "avery",
  needs: ["events"],
  how: "Avery M. (angler) in tournaments an organizer (Sam O.) opened through the app with other dates: one not started, one whose fishing window closed an hour ago, a length tournament. The submit forms are only filled in as far as the row needs, never sent.",
  rows: ["EVT-01d", "EVT-02c", "EVT-02e", "LB-01d", "SUB-01a", "SUB-01b", "SUB-01c", "SUB-01d"],
  async run({ page, shoot, env }) {
    const pool = env.data.pool;
    await page.goto("/");
    await settled(page);

    await tab(page, "Home");
    await settled(page);
    await shoot("EVT-01d", { expect: [{ heading: "Tournaments" }, "Live now", "Fall Bass 2026", NAMES.late, NAMES.pre, NAMES.lenwin, /You're \d+(st|nd|rd|th)/], absent: ["New tournament"] });

    await openEvent(page, NAMES.pre);
    await shoot("EVT-02c", { expect: [{ heading: NAMES.pre }, "Fishing hasn't started", /The fishing window opens/, { button: /^My catches/ }, { button: /^Leaderboard/ }], absent: ["Join tournament", "You withdrew"] });
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await shoot("LB-01d", { expect: [{ heading: NAMES.pre }, "No catches yet", "Anglers show up here once they have a pending or verified catch."], absent: ["Reconnecting"] });

    await openEvent(page, NAMES.late);
    await shoot("EVT-02e", { expect: [{ heading: NAMES.late }, "Your standing", /Window closed at \w{3}, /, /You can still submit until/, "Submit by", "extended by 3 h after an outage", { button: /^My catches/ }, { button: /Submit a catch/ }], absent: ["Fishing hasn't started", "Submissions have closed"] });

    // SUB-01c: the form after the fishing window closed, on a tournament whose deadline was extended.
    await visibleButton(page, "Submit a catch").click();
    await settled(page);
    await shoot("SUB-01c", { expect: [{ heading: "Submit a catch" }, /Window closed at \w{3}, /, "Any fish caught after that is flagged and doesn't count.", "Fishing until", /submit by .*\(extended by 3 h after an outage\)/, "CODE WORD", "PIKE", "Proof photos", { button: "Send catch" }] });
    await visibleButton(page, /^Back/).click();
    await settled(page);

    // SUB-01b: the length form.
    await openEvent(page, NAMES.lenwin);
    await visibleButton(page, "Submit a catch").click();
    await settled(page);
    await shoot("SUB-01b", { expect: [{ heading: "Submit a catch" }, "2 · On the board", "Walleye", "Length", { button: /Eighths of an inch/ }, { button: "Send catch" }], absent: ["Decimal lb"] });
    await visibleButton(page, /^Back/).click();
    await settled(page);

    // SUB-01a and SUB-01d: the weight form on the main tournament, empty and then half filled.
    await openEvent(page, "Fall Bass 2026");
    await visibleButton(page, "Submit a catch").click();
    await settled(page);
    await shoot("SUB-01a", { expect: [{ heading: "Submit a catch" }, "CODE WORD", "OAK", "1 · Holding the fish", "2 · On the scale", "Largemouth bass", "Smallmouth bass", "Decimal lb", "lb + oz", { button: "Send catch" }], absent: ["Window closed"] });
    await fillCatch(page, pool, { photos: 1, only: "photos" });
    await settled(page);
    await shoot("SUB-01d", { expect: ["Required · add this to send", /To send, add: photo 2 \(on the scale\), the species and the weight\./, { button: "Send catch" }], check: async (p) => {
      if (!(await p.getByRole("button", { name: "Send catch" }).filter({ visible: true }).first().isDisabled())) throw new Error("Send catch is enabled with the form incomplete");
    } });
  },
};

const CATCHES = /\/api\/collections\/catches\/records(\?|$)/;
const isPost = (route) => route.request().method() === "POST";

/**
 * SUB-02: what the screen says while a catch is on its way. The network is the browser's own
 * (a request held, one cut after the server got it), and one real refusal (the entry withdrawn).
 */
export const sendScene = {
  id: "avery-send",
  user: "avery",
  serial: true,
  needs: ["events"],
  how: "Avery M. sending real catches to the length tournament from the form. Sending: the browser holds the request. NOT SENT and already received: the browser cuts the connection (after the server stored the catch, for the second). Not accepted: Avery withdrew from the tournament in another tab (through the app's own API as Avery) before sending.",
  rows: ["SUB-02a", "SUB-02b", "SUB-02c", "SUB-02d", "SUB-02e"],
  async run({ page, shoot, env, world, combo }) {
    const pool = env.data.pool;
    const event = env.data.events.lenwin;
    const form = async () => {
      await page.goto("/");
      await settled(page);
      await openEvent(page, NAMES.lenwin);
      await visibleButton(page, "Submit a catch").click();
      await settled(page);
      await fillCatch(page, pool, { species: "Walleye", length: 20 + (combo.width === 390 ? 0 : 3) + (combo.theme === "dark" ? 1 : 0) });
    };
    await page.goto("/");
    await settled(page);

    // SUB-02a and SUB-02b: the request is held, then let go.
    let release;
    const gate = new Promise((resolve) => (release = resolve));
    await page.route(CATCHES, async (route) => {
      if (!isPost(route)) return route.continue();
      await gate;
      await route.continue();
    });
    await form();
    await visibleButton(page, "Send catch").click();
    await shoot("SUB-02a", { expect: [{ heading: "Sending" }, "Sending your catch…", /keep this screen open/], absent: ["Received"], loading: true });
    release();
    await shoot("SUB-02b", { expect: [{ heading: "Received" }, "Walleye", { button: /View this catch/ }, { button: /Submit another/ }], absent: ["Not sent"] });
    await page.unroute(CATCHES);
    await settled(page);

    // SUB-02c and SUB-02d: the connection drops after the server has the catch; Retry finds it.
    await page.route(CATCHES, async (route) => {
      if (!isPost(route)) return route.continue();
      await route.fetch();
      await route.abort("connectionreset");
    });
    await form();
    await visibleButton(page, "Send catch").click();
    await shoot("SUB-02c", { expect: [{ heading: "Not sent" }, "NOT SENT", { button: "Retry" }] });
    await page.unroute(CATCHES);
    await visibleButton(page, "Retry").click();
    await shoot("SUB-02d", { expect: [{ heading: "Received" }, /already/i, { button: /View this catch/ }], absent: ["Not sent"] });

    // SUB-02e: the entry was withdrawn while the form was open, so the server refuses the catch.
    await form();
    const entry = await world.api("avery", "GET", `/api/collections/entries/records?filter=${encodeURIComponent(`event = "${event.id}" && angler = "${world.users.avery.id}"`)}`);
    const entryId = entry.items[0].id;
    await world.api("avery", "PATCH", `/api/collections/entries/records/${entryId}`, { withdrawn: true });
    try {
      await visibleButton(page, "Send catch").click();
      await shoot("SUB-02e", { expect: [{ heading: "Not accepted" }, `You withdrew from ${NAMES.lenwin}. Rejoin it to submit catches.`], absent: ["Received", "Checking why"] });
    } finally {
      await world.api("avery", "PATCH", `/api/collections/entries/records/${entryId}`, { withdrawn: false });
    }
  },
};

export const SCENES = [averyEventsScene, sendScene];
