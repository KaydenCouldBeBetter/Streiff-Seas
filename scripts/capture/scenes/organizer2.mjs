// screens.md 2.7 for what needs a draft, or a second organizer changing the tournament while the
// first has a screen open.

import { COMBOS } from "../world.mjs";
import { Api, NAMES } from "../fixtures.mjs";
import { openEvent, settled, tab, visibleButton } from "../nav.mjs";

const comboIndex = (combo) => COMBOS.findIndex((c) => c.theme === combo.theme && c.width === combo.width);
const lastButton = (page, name) => page.getByRole("button", { name }).filter({ visible: true }).last();

export const draftScene = {
  id: "dana-draft",
  user: "dana",
  needs: ["draft"],
  how: "Dana F. (organizer) with a draft tournament saved (the request Save draft sends, made through the API as Dana F.): the Tournaments list, Manage and Edit draft.",
  rows: ["EVT-01b", "ORG-01a", "ORG-02b"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await tab(page, "Home");
    await settled(page);
    await shoot("EVT-01b", { expect: [{ heading: "Tournaments" }, "Live now", NAMES.draft, "Draft", { button: /^New tournament/ }] });
    await openEvent(page, NAMES.draft);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await shoot("ORG-01a", { expect: [{ heading: "Manage" }, "Draft", "Only you can see this tournament. Members see it once you open it.", "Ready to open", { button: /^Edit draft/ }, { button: "Open tournament" }] });
    await visibleButton(page, /^Edit draft/).click();
    await settled(page);
    await shoot("ORG-02b", { expect: [{ heading: "Edit draft" }, "Basics", "Dates", "Final deadline", "People", { button: "Save" }], absent: ["Can't change once the tournament is open."] });
  },
};

export const extendRefusedScene = {
  id: "dana-extend-refused",
  user: "dana",
  serial: true,
  needs: ["events"],
  how: "Dana F. (organizer) on Extend deadline for Winter Walleye 2026 while Sam O. (the other organizer, through the API) raises the extension first, so the deadline being saved is out of date.",
  rows: ["ORG-04b"],
  async run({ page, shoot, env, world }) {
    const api = new Api(env);
    const event = env.data.events.lenwin;
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.lenwin);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await visibleButton(page, /^Extend final deadline/).click();
    await settled(page);
    const now = await world.api("dana", "GET", `/api/collections/events/records/${event.id}`);
    const hours = Math.round(Number(now.deadline_ext_min) / 60);
    await api.patchEvent("sam", event.id, { deadline_ext_min: (hours + 1) * 60 });
    await visibleButton(page, new RegExp(`^Extend to ${hours + 1} h`)).click();
    await shoot("ORG-04b", { expect: [/changed|reload|Not saved|Not extended/i] });
  },
};

export const closeRefusedScene = {
  id: "dana-close-refused",
  user: "dana",
  needs: ["closingPassed"],
  how: "Dana F. (organizer) confirming Close on a Closing Test tournament (one per theme and width) after Sam O. (the other organizer, through the API) extended its deadline, so it is no longer past its deadline.",
  rows: ["ORG-05b"],
  async run({ page, shoot, env, combo }) {
    const api = new Api(env);
    const event = env.data.closing[comboIndex(combo)];
    await page.goto("/");
    await settled(page);
    await openEvent(page, event.name);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await visibleButton(page, "Close tournament").click();
    await settled(page);
    await api.patchEvent("sam", event.id, { deadline_ext_min: 60 });
    await lastButton(page, "Close tournament").click();
    await shoot("ORG-05b", { expect: [/extended|deadline|not closed|Not closed/i] });
  },
};

export const SCENES = [draftScene, extendRefusedScene, closeRefusedScene];
