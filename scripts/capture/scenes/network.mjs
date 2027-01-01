// screens.md 2.5 when the live connection is lost: the browser's own offline mode, and a
// blocked live stream. Nothing on the page is touched.

import { openEvent, settled, visibleButton } from "../nav.mjs";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function openBoard(page) {
  await page.goto("/");
  await settled(page);
  await openEvent(page, "Fall Bass 2026");
  await visibleButton(page, /^Leaderboard/).click();
  await settled(page);
}

/**
 * LB-01c: the live stream never connects (the browser refuses /api/realtime), so after 150 s
 * without a message the page polls over the ordinary requests and says when it last updated.
 */
export const streamScene = {
  id: "leaderboard-polling",
  user: "avery",
  needs: ["events"],
  how: "Avery M. on the Fall Bass leaderboard with the live stream refused from the start (the browser blocks /api/realtime) for 150 seconds of real time, after which the page polls and says when it last updated.",
  rows: ["LB-01c"],
  async run({ page, context, shoot }) {
    await context.route(/\/api\/realtime/, (route) => route.abort("connectionrefused"));
    await openBoard(page);
    await wait(155_000);
    await shoot("LB-01c", { expect: [{ heading: "Fall Bass 2026" }, /Updated \d/, "Finley T."], absent: ["No catches yet"] });
  },
};

export const SCENES = [streamScene];
