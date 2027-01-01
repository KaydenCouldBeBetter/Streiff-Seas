// screens.md 2.6 for the cases that need two people at once or an event with its own history:
// a catch changed or retracted while the judge has it open, the code word changed, the backup
// judge's view of the judge's own catches, and catches that were rejected or retracted.

import { COMBOS } from "../world.mjs";
import { Api, NAMES, lb } from "../fixtures.mjs";
import { openEvent, queueButton, settled, tab, visibleButton } from "../nav.mjs";

const comboIndex = (combo) => COMBOS.findIndex((c) => c.theme === combo.theme && c.width === combo.width);
const weightText = (hoz) => (hoz / 1600).toFixed(2);

async function openQueue(page, name) {
  await page.goto("/");
  await settled(page);
  await tab(page, "Judge");
  await settled(page);
  await queueButton(page, name).click();
  await settled(page);
}

const openCatchByWeight = async (page, text) => {
  await page.locator("button", { hasText: text }).first().click();
  await settled(page);
};

/** Dana F. reviewing catches in the tournament whose fishing window has closed (Autumn Classic). */
export const reviewScene = {
  id: "judge-review-late",
  user: "dana",
  needs: ["events", "codeChanged"],
  how: "Dana F. (judge) in Autumn Classic 2026 (an organizer-made tournament with its window closed). Changed or retracted since loaded: Avery M. (through the API) edits or retracts the catch while Dana has it open. Code word: Sam O. changed the tournament's code word after Avery's catch came in.",
  rows: ["JDG-02b", "JDG-02c", "JDG-02e", "JDG-02i"],
  async run({ page, shoot, env, combo }) {
    const api = new Api(env);
    const entry = await api.entryOf("avery", env.data.events.late.id);
    const n = comboIndex(combo);
    let k = 0;
    const make = async () => {
      const hoz = lb(7 + n * 0.31 + ++k * 0.07);
      return { record: await api.submit("avery", entry.id, { weightHoz: hoz, at: Date.now() - 5 * 3600_000 - k * 60_000 }), text: weightText(hoz) };
    };

    // JDG-02i: the catch that was submitted under the old code word.
    await openQueue(page, NAMES.late);
    await openCatchByWeight(page, weightText(lb(3.3)));
    await shoot("JDG-02i", { expect: ["The word changed from PIKE to HERON", { button: "Approve" }] });

    // JDG-02b: Avery edits the catch while Dana has it open.
    const changed = await make();
    await openQueue(page, NAMES.late);
    await openCatchByWeight(page, changed.text);
    await api.edit("avery", changed.record, { weight_hoz: lb(Number(changed.text) + 0.5) });
    await visibleButton(page, "Approve").click();
    await shoot("JDG-02b", { expect: [/changed|edited|updated/i] });

    // JDG-02c: Avery retracts the catch while Dana has it open.
    const retracted = await make();
    await openQueue(page, NAMES.late);
    await openCatchByWeight(page, retracted.text);
    await api.retract("avery", retracted.record);
    await visibleButton(page, "Approve").click();
    await shoot("JDG-02c", { expect: ["Retracted"] });
    // JDG-02e: the same review once it has reloaded; the app has no other way to open a retracted catch as the judge.
    await shoot("JDG-02e", { expect: ["Retracted"], absent: [{ button: "Approve" }] });
  },
};

/** The judge fishes too: their own catch is read only, and the backup judge decides it. */
export const ownCatchScene = {
  id: "judge-own-catch",
  user: "dana",
  needs: ["events", "danaCatch"],
  how: "Dana F. (judge) opening their own pending catch in Autumn Classic 2026 from the leaderboard.",
  rows: ["JDG-02f"],
  async run({ page, shoot, env }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.late);
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await page.getByText("Dana F. (you)").first().click();
    await settled(page);
    await openCatchByWeight(page, weightText(lb(3.61)));
    await shoot("JDG-02f", { expect: ["Dana F.", "Pending"], absent: [{ button: "Approve" }, { button: /^Reject/ }] });
    void env;
  },
};

/** Sam O. is the backup judge: the judge's own catches are his queue, everyone else's are read only. */
export const backupScene = {
  id: "judge-backup-late",
  user: "sam",
  needs: ["events", "danaCatch"],
  how: "Sam O. (backup judge) in Autumn Classic 2026, where the judge (Dana F.) has a pending catch.",
  rows: ["JDG-01b", "JDG-02g"],
  async run({ page, shoot, env }) {
    await openQueue(page, NAMES.late);
    await shoot("JDG-01b", { expect: [{ heading: "Judge queue" }, "Autumn Classic 2026", "Dana F.", { radio: /^Pending/ }, "the judge's catches"], absent: ["Nothing pending"] });
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.late);
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await page.getByText("Avery M.").first().click();
    await settled(page);
    await openCatchByWeight(page, weightText(lb(3.3)));
    await shoot("JDG-02g", { expect: ["Avery M.", "Pending"], absent: [{ button: "Approve" }, { button: /^Reject/ }] });
    void env;
  },
};

export const SCENES = [reviewScene, ownCatchScene, backupScene];
