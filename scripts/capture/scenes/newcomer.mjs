// screens.md 2.2 on an empty database: a member who has just created an account, before the
// seed has run, so no tournament exists yet.

import { tab, settled } from "../nav.mjs";

export const emptyScene = {
  id: "empty-database",
  user: "nora",
  how: "Nora V. made an account through Create an account, on a database with no tournaments yet (before the seed ran).",
  rows: ["EVT-01c"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await tab(page, "Home");
    await settled(page);
    await shoot("EVT-01c", { expect: [{ heading: "Tournaments" }, "No tournaments yet"], absent: ["Live now"] });
  },
};
