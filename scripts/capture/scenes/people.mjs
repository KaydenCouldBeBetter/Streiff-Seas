// screens.md 2.2, 2.4 and 2.8 for members the seed did not make a story for: a newcomer, a
// member who changes their name, and the seeded anglers who have a rejected, retracted or
// corrected catch (found through the data, then signed in through the real screens).

import { COMBOS } from "../world.mjs";
import { Api, NAMES } from "../fixtures.mjs";
import { openEvent, settled, tab, visibleButton } from "../nav.mjs";

const comboIndex = (combo) => COMBOS.findIndex((c) => c.theme === combo.theme && c.width === combo.width);

/** Nora V. has not joined anything: the tournament page offers Join, Submit says join first. */
export const newcomerScene = {
  id: "nora-before-join",
  user: "nora",
  needs: ["overPassed"],
  how: "Nora V. (a member who made an account through Create an account and has not joined any tournament).",
  rows: ["EVT-02a", "EVT-02b", "SUB-01e", "PRF-01f"],
  async run({ page, shoot, combo }) {
    const phone = combo.width < 600;
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Fall Bass 2026");
    await shoot("EVT-02a", { expect: [{ heading: "Fall Bass 2026" }, "Window closes", "Submit by", { button: /Join tournament/ }, { button: /^Leaderboard/ }], absent: ["Your standing", "You withdrew", { button: /Withdraw from tournament/ }] });

    if (!phone) {
      await visibleButton(page, "Submit a catch").click();
      await settled(page);
      await shoot("SUB-01e", { expect: ["Join first", "Join Fall Bass 2026 to submit catches to it.", { button: "OK" }, { button: /Go to Fall Bass 2026/ }] });
      await visibleButton(page, "OK").click();
      await settled(page);
    }

    await openEvent(page, NAMES.over);
    await shoot("EVT-02b", { expect: [{ heading: NAMES.over }, { button: /^Leaderboard/ }], absent: ["Your standing", { button: /Withdraw from tournament/ }] });

    await tab(page, "Profile");
    await settled(page);
    await shoot("PRF-01f", { expect: [{ heading: "Your stats" }, "None yet", "Catches submitted"], absent: ["Couldn't load"] });
  },
};

/** Nora joins from the tournament page (the Join button), then has nothing submitted. */
export const newcomerJoinedScene = {
  id: "nora-joined",
  user: "nora",
  needs: ["noraJoined"],
  how: "Nora V. after joining Fall Bass 2026 (through the app's own join request), with nothing submitted yet.",
  rows: ["MY-01a"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Fall Bass 2026");
    await visibleButton(page, /^My catches/).click();
    await settled(page);
    await shoot("MY-01a", { expect: [{ heading: "My catches" }, /Nothing submitted/], absent: [{ button: /lb/ }] });
  },
};

/** Pat P. changes the name on the leaderboard, and tries to save while offline. */
export const profileScene = {
  id: "pat-profile",
  user: "pat",
  serial: true,
  how: "Pat P. (member) on Profile: saves a new board name; then goes offline and taps Save again. Each width and theme uses its own new name.",
  rows: ["PRF-01b", "PRF-01d"],
  async run({ page, shoot, combo, context }) {
    const names = ["Pat Q.", "Pat R.", "Pat S.", "Pat T."];
    const name = names[comboIndex(combo)];
    await page.goto("/");
    await settled(page);
    await tab(page, "Profile");
    await settled(page);
    await page.getByLabel("Your name").fill(name);
    await visibleButton(page, "Save changes").click();
    await settled(page);
    await shoot("PRF-01b", { expect: [/Your board name updates in live/, name], noFull: true });
    await page.getByLabel("Your name").fill(`${name.slice(0, -1)}${String.fromCharCode(name.charCodeAt(name.length - 2) + 1)}.`);
    await context.setOffline(true);
    await visibleButton(page, "Save changes").click();
    await shoot("PRF-01d", { expect: ["NOT SENT"], noFull: true });
    await context.setOffline(false);
  },
};

const status = (found) => ({ rejected: found.rejected, retracted: found.retracted, corrected: found.corrected });

/** One catch of each kind a judge can leave on an angler's catch, seen by that angler. */
function catchKindScene(id, row, kind, expect) {
  return {
    id,
    user: (env) => status(env.data.found)[kind],
    needs: ["found"],
    how: `A seeded angler who has a ${kind} catch in Fall Bass 2026 (found by reading the data), signed in through the real screens and opening it from My catches.`,
    rows: [row],
    async run({ page, shoot }) {
      await page.goto("/");
      await settled(page);
      await openEvent(page, "Fall Bass 2026");
      await visibleButton(page, /^My catches/).click();
      await settled(page);
      const rows = page.locator("button").filter({ hasText: /\d\s*(lb|in)(?=[A-Z\s]|$)/ }).filter({ visible: true });
      const count = await rows.count();
      for (let i = 0; i < count; i++) {
        await rows.nth(i).click();
        await settled(page);
        // On a wide screen the list stays beside the catch and shows every catch's status too.
        const text = await page.evaluate(() => (document.querySelector(".catch-split-detail") ?? document.body).innerText);
        if (expect.test(text)) {
          await shoot(row, { expect: [expect] });
          return;
        }
        await visibleButton(page, /^My catches|^Back/).click().catch(() => {});
        await settled(page);
      }
      throw new Error(`none of ${count} catches matched ${expect}`);
    },
  };
}

export const correctedScene = catchKindScene("angler-corrected", "MY-02f", "corrected", /Corrected|corrected/);
export const rejectedScene = catchKindScene("angler-rejected", "MY-02g", "rejected", /Rejected/);
export const retractedScene = catchKindScene("angler-retracted", "MY-02h", "retracted", /Retracted/);

export const SCENES = [newcomerScene, newcomerJoinedScene, profileScene, correctedScene, rejectedScene, retractedScene];
