// More of the seeded data, read only: the final tournaments, the backup judge's empty queue, and
// Riley C., who withdrew from the live tournament.

import { tab, settled, visibleButton } from "../nav.mjs";

const back = (page) => visibleButton(page, /^Back/).click();
const openEvent = async (page, name) => {
  await tab(page, "Home");
  await settled(page);
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await settled(page);
};

/** Avery M. on Summer Bass 2026, which is final: photos are archived. */
export const finalMemberScene = {
  id: "member-final",
  user: "avery",
  how: "Avery M. (angler) in Summer Bass 2026, a final tournament Avery fished, from Home.",
  rows: ["MY-01c", "MY-02i", "LB-01g", "LB-02b", "LB-03b"],
  async run({ page, shoot, combo }) {
    const phone = combo.width < 600;
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Summer Bass 2026");
    await visibleButton(page, /^My catches/).click();
    await settled(page);
    await shoot("MY-01c", { expect: [{ heading: "My catches" }, "Summer Bass 2026 · 4 catches · 4 counted", "Results are final. Photos are archived and nothing can change.", "Verified"], absent: ["Nothing submitted yet"] });
    await page.getByText("1.82").first().click();
    await settled(page);
    await shoot("MY-02i", { expect: ["Photo archived", "Verified", "Results are final. Nothing about this catch can change."], absent: [{ button: /Edit species/ }, { button: /Retract this catch/ }, { button: /Add photos/ }] });
    await openEvent(page, "Summer Bass 2026");
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await shoot("LB-01g", { expect: [{ heading: "Summer Bass 2026" }, "Your place", "Emery S.", "Avery M. (you)", /of 5 counted/], absent: ["Reconnecting"] });
    await page.getByText("Blake R.").first().click();
    await settled(page);
    await shoot("LB-02b", { expect: ["Blake R.", "3rd · 18.20 lb", "Verified", "Counted in best 5"], absent: ["Rejected", "Retracted"] });
    await page.getByRole("button", { name: /lb Largemouth bass/ }).first().click();
    await settled(page);
    await shoot("LB-03b", { expect: ["Blake R.", "History", /archived/, "Approved"], absent: ["Edit species", "Reject"] });
    void phone;
    void back;
  },
};

/** Dana F. (organizer) on the same final tournament: Manage, Exports, Entries, and a catch. */
export const finalOrganizerScene = {
  id: "organizer-final",
  user: "dana",
  how: "Dana F. (organizer) in Summer Bass 2026, a final tournament: Manage, its Exports and Entries, and a catch opened from the leaderboard. The Judge tab lists live and closed tournaments only, so a final catch is reached from the leaderboard.",
  rows: ["ORG-01e", "ORG-07a", "ORG-08d", "JDG-02h"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Summer Bass 2026");
    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await shoot("ORG-01e", { expect: [{ heading: "Manage" }, "Results are final: nothing can change.", "Exports", "Entries", "Read only"], absent: [{ button: /Close/ }, { button: /Finalize/ }] });
    await visibleButton(page, /^Exports/).click();
    await settled(page);
    await shoot("ORG-07a", { expect: [{ heading: "Exports" }, "Results CSV", "Audit CSV", "SHA-256", { button: "Download" }, { button: "Copy hash" }] });
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Summer Bass 2026");
    await visibleButton(page, /^Entries/).click();
    await settled(page);
    await shoot("ORG-08d", { expect: [{ heading: "Entries" }, "Results are final, so entries can't change.", "Dana F. (you)", "Avery M."], });
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Summer Bass 2026");
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await page.getByText("Blake R.").first().click();
    await settled(page);
    await page.getByRole("button", { name: /lb Largemouth bass/ }).first().click();
    await settled(page);
    await shoot("JDG-02h", { expect: ["Blake R.", "History", /archived/, "Approved"], absent: [{ button: /Approve/ }, { button: /Reject/ }] });
  },
};

/** Sam O. is the live tournament's backup judge, and the judge (Dana) has no catches. */
export const backupJudgeScene = {
  id: "judge-backup-empty",
  user: "sam",
  how: "Sam O. (backup judge, an organizer) on the Judge tab: the live tournament's queue holds only the judge's own catches, and Dana F. has none.",
  rows: ["JDG-00b", "JDG-01c"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await tab(page, "Judge");
    await settled(page);
    await shoot("JDG-00b", { expect: [{ heading: "Judging" }, "Fall Bass 2026", "Backup judge", "0 pending · Nothing to judge", { button: /Open queue/ }] });
    await visibleButton(page, /Open queue/).click();
    await settled(page);
    await shoot("JDG-01c", { expect: [{ heading: "Judge queue" }, "Fall Bass 2026 · 0 pending · oldest first · the judge's catches", "Nothing pending", "Decided catches are under Verified and Rejected."] });
  },
};

/** Riley C. withdrew from the live tournament in the seed; her pending catches are still judged. */
export const withdrawnScene = {
  id: "member-withdrawn",
  user: "riley",
  how: "Riley C. (angler who withdrew from Fall Bass in the seed): the tournament page, its leaderboard, and a pending catch kept after withdrawing.",
  rows: ["EVT-02h", "LB-01e", "MY-02d"],
  async run({ page, shoot }) {
    await page.goto("/");
    await settled(page);
    await openEvent(page, "Fall Bass 2026");
    await shoot("EVT-02h", { expect: [{ heading: "Fall Bass 2026" }, "You withdrew", "You're not on the leaderboard.", { button: /Rejoin tournament/ }], absent: [{ button: /Withdraw from tournament/ }] });
    await visibleButton(page, /^Leaderboard/).click();
    await settled(page);
    await shoot("LB-01e", { expect: [{ heading: "Fall Bass 2026" }, "Finley T.", /counted/i], absent: ["Riley C. (you)"] });
    await openEvent(page, "Fall Bass 2026");
    await visibleButton(page, /^My catches/).click();
    await settled(page);
    await page.getByText("Pending", { exact: true }).first().click();
    await settled(page);
    await shoot("MY-02d", { expect: ["Pending", "You've withdrawn"] });
  },
};

export const SCENES = [finalMemberScene, finalOrganizerScene, backupJudgeScene, withdrawnScene];
