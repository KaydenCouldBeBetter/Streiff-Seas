// The tournament whose final deadline passed during the run (Early Fall Open), and then the
// same tournament closed and judged. Avery, Casey and Blake each fished it; Casey withdrew by
// choice, and Blake was withdrawn by the organizer.

import { NAMES } from "../fixtures.mjs";
import { openEvent, settled, visibleButton } from "../nav.mjs";

const lastButton = (page, name) => page.getByRole("button", { name }).filter({ visible: true }).last();

export const averyOverScene = {
  id: "avery-over",
  user: "avery",
  needs: ["overPassed"],
  how: "Avery M. (angler) in Early Fall Open 2026, a tournament an organizer made with dates in the past, whose final deadline passed a few minutes into the run (the harness waited for the real clock).",
  rows: ["EVT-02f", "EVT-03b", "MY-02c"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await shoot("EVT-02f", { expect: [{ heading: NAMES.over }, "Submissions have closed", /The deadline was/, "Your standing", { button: /Withdraw from tournament/ }, { button: /^My catches/ }], absent: ["You withdrew"] });
    await visibleButton(page, /Withdraw from tournament/).click();
    await settled(page);
    await shoot("EVT-03b", { expect: [{ heading: /Withdraw from Early Fall Open 2026\?/ }, "You won't be able to rejoin: the deadline has passed.", { button: "Withdraw" }, { button: "Cancel" }], absent: [/You can rejoin until/] });
    await visibleButton(page, "Cancel").click();
    await settled(page);
    await visibleButton(page, /^My catches/).click();
    await settled(page);
    await page.locator("button", { hasText: "3.12" }).first().click();
    await settled(page);
    await shoot("MY-02c", { expect: ["Pending", "Waiting for the judge.", /so this catch can't be changed now/], absent: [{ button: /Edit species/ }, { button: /Retract this catch/ }, { button: /Add photos/ }] });
  },
};

export const caseyOverScene = {
  id: "casey-over",
  user: "casey",
  needs: ["overPassed"],
  how: "Casey L. (angler) who withdrew from Early Fall Open 2026 before its deadline.",
  rows: ["EVT-02i"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await shoot("EVT-02i", { expect: [{ heading: NAMES.over }, "You withdrew", /You're not on the leaderboard/, { button: /^My catches/ }], absent: [{ button: /Rejoin tournament/ }, { button: /Withdraw from tournament/ }] });
  },
};

export const blakeOverScene = {
  id: "blake-over",
  user: "blake",
  needs: ["overPassed"],
  how: "Blake R. (angler) whom an organizer (Dana F.) withdrew from Early Fall Open 2026 with a reason.",
  rows: ["EVT-02j"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await shoot("EVT-02j", { expect: [{ heading: NAMES.over }, "Withdrawn by the organizer", "Entered by mistake for another club's event.", { button: /^My catches/ }], absent: [{ button: /Rejoin tournament/ }] });
  },
};

export const organizerOverScene = {
  id: "dana-over",
  user: "dana",
  needs: ["overPassed"],
  how: "Dana F. (organizer) on Manage and the Close screen of Early Fall Open 2026, after its final deadline passed; NOT SENT turns the browser offline before confirming.",
  rows: ["ORG-01c", "ORG-05a", "ORG-05c"],
  async run({ page, shoot, context }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await shoot("ORG-01c", { expect: [{ heading: "Manage" }, /The final deadline passed/, "pending catches", { button: "Close tournament" }, { button: /^Extend final deadline/ }], absent: [{ button: /^Finalize/ }] });
    await visibleButton(page, "Close tournament").click();
    await settled(page);
    await shoot("ORG-05a", { expect: [`Close ${NAMES.over}?`, "No more joining or submissions, and anglers can't edit or retract.", /catches are pending/, { button: "Cancel" }] });
    await context.setOffline(true);
    await lastButton(page, "Close tournament").click();
    await shoot("ORG-05c", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);
  },
};

export const averyClosedScene = {
  id: "avery-closed",
  user: "avery",
  needs: ["closed"],
  how: "Avery M. (angler) in Early Fall Open 2026 after the organizer closed it (the Close tournament request, made through the API as Dana F.).",
  rows: ["EVT-02g", "LB-01f"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await shoot("EVT-02g", { expect: [{ heading: NAMES.over }, "Closed", "Submissions are over. Judging carries on until the organizer finalizes.", "Your standing", { button: /^My catches/ }, { button: /^Leaderboard/ }, { button: /Withdraw from tournament/ }] });
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await shoot("LB-01f", { expect: [{ heading: NAMES.over }, "Your place", "Avery M. (you)", /pending/], absent: ["No catches yet"] });
  },
};

export const organizerClosedScene = {
  id: "dana-closed",
  user: "dana",
  needs: ["closed"],
  how: "Dana F. (organizer) on Manage of the closed Early Fall Open 2026, its backup-judge-only edit, and Finalize while catches are still pending.",
  rows: ["ORG-01d", "ORG-03b", "ORG-06b"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await shoot("ORG-01d", { expect: [{ heading: "Manage" }, "Closed", "Left to judge", /for the judge, Dana F\./, /for the backup judge, Sam O\./, "Results CSV", "Audit CSV", { button: /Finalize tournament/ }, { button: /^Change the backup judge/ }] });
    await visibleButton(page, /^Change the backup judge/).click();
    await settled(page);
    await shoot("ORG-03b", { expect: [/Backup judge/, { button: "Save" }] });
    await visibleButton(page, /^Back|^Cancel/).click();
    await settled(page);
    await visibleButton(page, /Finalize tournament/).click();
    await settled(page);
    await shoot("ORG-06b", { expect: ["Can't finalize yet", "Every pending catch must be judged first. Retracted catches don't count.", { button: "Open the judge queue" }, { button: "Cancel" }] });
  },
};

export const organizerJudgedScene = {
  id: "dana-judged",
  user: "dana",
  needs: ["judged"],
  how: "Dana F. (organizer) on Finalize of Early Fall Open 2026 once nothing is pending (the judge decided the three catches through the API); NOT SENT turns the browser offline before confirming.",
  rows: ["ORG-06a", "ORG-06c"],
  async run({ page, shoot, context }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, NAMES.over);
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await visibleButton(page, /Finalize tournament/).click();
    await settled(page);
    await shoot("ORG-06a", { expect: [`Finalize ${NAMES.over}?`, "Catches, entries and the tournament lock. Nothing can change after this.", "I've checked the standings", "This can't be undone.", { button: "Cancel" }] });
    await page.getByLabel("I've checked the standings").check();
    await context.setOffline(true);
    await lastButton(page, "Finalize tournament").click();
    await shoot("ORG-06c", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);
  },
};

export const SCENES = [averyOverScene, caseyOverScene, blakeOverScene, organizerOverScene, averyClosedScene, organizerClosedScene, organizerJudgedScene];
