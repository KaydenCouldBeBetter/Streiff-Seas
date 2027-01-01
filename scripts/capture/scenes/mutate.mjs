// screens.md 2.4 for a catch that is changed: the edit, the photos and the retract, each refused
// (the judge decided meanwhile) or NOT SENT (the browser is offline when the button is tapped).
// Every combination makes its own catches, as Avery through the API, in the tournament whose
// fishing window has closed but whose deadline has not (its catches can still be changed).

import { COMBOS } from "../world.mjs";
import { Api, NAMES, lb } from "../fixtures.mjs";
import { openEvent, settled, visibleButton } from "../nav.mjs";

const comboIndex = (combo) => COMBOS.findIndex((c) => c.theme === combo.theme && c.width === combo.width);
const weightText = (hoz) => (hoz / 1600).toFixed(2);

export const mutateScene = {
  id: "avery-change-catch",
  user: "avery",
  needs: ["events"],
  how: "Avery M. changing their own pending catches (made through the API for the purpose). Refused: the judge (Dana F., through the API) decided the catch while the form was open. NOT SENT: the browser goes offline just before the button is tapped.",
  rows: ["MY-02b", "MY-03b", "MY-03c", "MY-04b", "MY-04c", "MY-05b", "MY-05c"],
  async run({ page, shoot, env, combo, context }) {
    const api = new Api(env);
    const pool = env.data.pool;
    const phone = combo.width < 600;
    const entry = await api.entryOf("avery", env.data.events.late.id);
    const n = comboIndex(combo);
    let k = 0;
    const make = async (photos = 2) => {
      const hoz = lb(5 + n * 0.31 + ++k * 0.07);
      const record = await api.submit("avery", entry.id, { weightHoz: hoz, at: Date.now() - 4 * 3600_000 - k * 60_000, photos });
      return { record, text: weightText(hoz) };
    };
    const openCatch = async (text) => {
      await page.goto("/");
      await settled(page);
      await openEvent(page, NAMES.late);
      await visibleButton(page, /^My catches/).click();
      await settled(page);
      await page.locator("button", { hasText: `${text}` }).first().click();
      await settled(page);
    };
    const refusedBy = async (record) => api.decide("dana", record, { status: "verified" });

    // MY-02b: four photos, so Add photos is not offered.
    const four = await make(4);
    await openCatch(four.text);
    await shoot("MY-02b", { expect: ["Pending", { button: /Edit species or weight/ }, { button: /Retract this catch/ }], absent: [{ button: /Add photos/ }] });

    // MY-03b: Edit, refused because the judge approved it while the form was open.
    const edit = await make();
    await openCatch(edit.text);
    await visibleButton(page, /Edit species or weight/).click();
    await settled(page);
    await page.locator('input[aria-label^="Weight"]').filter({ visible: true }).first().fill((Number(edit.text) + 0.5).toFixed(2));
    await refusedBy(edit.record);
    await visibleButton(page, "Save changes").click();
    await shoot("MY-03b", { expect: ["Not saved", /The judge approved this catch while you were editing/], absent: [{ button: "Save changes" }] });

    // MY-03c: Edit, NOT SENT.
    const edit2 = await make();
    await openCatch(edit2.text);
    await visibleButton(page, /Edit species or weight/).click();
    await settled(page);
    await page.locator('input[aria-label^="Weight"]').filter({ visible: true }).first().fill((Number(edit2.text) + 0.5).toFixed(2));
    await context.setOffline(true);
    await visibleButton(page, "Save changes").click();
    await shoot("MY-03c", { expect: ["NOT SENT"] });
    await context.setOffline(false);

    // MY-04b: Add photos, NOT SENT.
    const add = await make();
    await openCatch(add.text);
    await visibleButton(page, /Add photos/).click();
    await settled(page);
    await page.locator("input[type=file]").first().setInputFiles(pool[4]);
    await page.waitForTimeout(400);
    await context.setOffline(true);
    await visibleButton(page, /^Upload 1 photo$/).click();
    await shoot("MY-04b", { expect: ["NOT SENT"] });
    await context.setOffline(false);

    // MY-04c: Add photos, refused because the judge decided the catch meanwhile.
    const add2 = await make();
    await openCatch(add2.text);
    await visibleButton(page, /Add photos/).click();
    await settled(page);
    await page.locator("input[type=file]").first().setInputFiles(pool[5]);
    await page.waitForTimeout(400);
    await refusedBy(add2.record);
    await visibleButton(page, /^Upload 1 photo$/).click();
    await shoot("MY-04c", { expect: [/The judge approved this catch/], absent: [{ button: /^Upload/ }] });

    // MY-05b: Retract, refused.
    const retract = await make();
    await openCatch(retract.text);
    await visibleButton(page, /Retract this catch/).click();
    await settled(page);
    await refusedBy(retract.record);
    await visibleButton(page, "Retract catch").click();
    await shoot("MY-05b", { expect: ["Not retracted", /The judge approved this catch before your retract arrived/] });

    // MY-05c: Retract, NOT SENT.
    const retract2 = await make();
    await openCatch(retract2.text);
    await visibleButton(page, /Retract this catch/).click();
    await settled(page);
    await context.setOffline(true);
    await visibleButton(page, "Retract catch").click();
    await shoot("MY-05c", { expect: ["NOT SENT"] });
    await context.setOffline(false);
    void phone;
  },
};

export const SCENES = [mutateScene];
