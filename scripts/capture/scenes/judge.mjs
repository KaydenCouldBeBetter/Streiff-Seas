// screens.md 2.6 as the live tournament's judge (Dana F., who is also an organizer) and its backup
// judge (Sam O.), on the seeded queue. Nothing here decides a catch: every decision screen is left
// by Cancel or Back, and the NOT SENT rows are reached with the browser offline, so the request
// never leaves it.

import { tab, settled, visibleButton, visibleRadio } from "../nav.mjs";

export async function openJudging(page, name = "Open queue") {
  await page.goto("/");
  await settled(page);
  await tab(page, "Judge");
  await settled(page);
  if (name) await visibleButton(page, name).click();
  await settled(page);
}

export const judgeScene = {
  id: "judge-dana",
  user: "dana",
  how: "Dana F. (judge of the live tournament), driving the judging screens; the NOT SENT rows turn the browser offline just before tapping the button (the request never reaches the server).",
  rows: ["JDG-00a", "JDG-01a", "JDG-01f", "JDG-01g", "JDG-02a", "JDG-02d", "JDG-03a", "JDG-04a", "JDG-05a", "JDG-05b", "JDG-02j", "JDG-03b", "JDG-04b", "JDG-05c"],
  async run({ page, shoot, combo, context }) {
    const phone = combo.width < 600;
    await page.goto("/");
    await settled(page);
    await tab(page, "Judge");
    await settled(page);
    await shoot("JDG-00a", { expect: [{ heading: "Judging" }, "Fall Bass 2026", /\d+ pending · oldest first/, { button: "Open queue" }] });
    await visibleButton(page, "Open queue").click();
    await settled(page);
    await shoot("JDG-01a", { expect: [{ heading: "Judge queue" }, /Pending · \d+/, { radio: /^Verified/ }, { radio: /^Rejected/ }, "Avery M.", "Entry withdrawn", /h after photo/] });

    await visibleRadio(page, /^Verified/).click();
    await settled(page);
    await shoot("JDG-01f", { expect: [{ radio: /^Verified/ }, /Approved/, /h after photo/], absent: ["Reason: "] });
    await visibleRadio(page, /^Rejected/).click();
    await settled(page);
    await shoot("JDG-01g", { expect: [{ radio: /^Rejected/ }, /Reason: /, /Rejected /] });

    // JDG-02d and JDG-05b: a rejected catch, and the change-decision form.
    await page.locator("button", { hasText: /\slb/ }).first().click();
    await settled(page);
    await shoot("JDG-02d", { expect: ["Rejected", /Rejected by you/, { button: /^Correct/ }, { button: /Change decision/ }], absent: [{ button: "Approve" }] });
    await visibleButton(page, /Change decision/).click();
    await settled(page);
    await shoot("JDG-05b", { expect: [{ heading: "Change decision" }, "Current decision", "Reason for the change (required)", { button: "Change to verified" }] });
    await closeForm(page, phone);
    await settled(page);

    // JDG-05a: a verified catch, to be changed to rejected.
    if (phone) await visibleButton(page, /^Back/).click();
    await settled(page);
    await visibleRadio(page, /^Verified/).click();
    await settled(page);
    await page.locator("button", { hasText: /\slb/ }).first().click();
    await settled(page);
    await visibleButton(page, /Change decision/).click();
    await settled(page);
    await shoot("JDG-05a", { expect: [{ heading: "Change decision" }, "Current decision", "Verified", "Reason for the change (required)", { button: "Change to rejected" }] });
    await closeForm(page, phone);
    await settled(page);
    if (phone) await visibleButton(page, /^Back/).click();
    await settled(page);

    // JDG-02a, JDG-03a, JDG-04a: a pending catch.
    await visibleRadio(page, /^Pending/).click();
    await settled(page);
    await page.getByText("Avery M.").first().click();
    await settled(page);
    await shoot("JDG-02a", {
      expect: [phone ? { heading: "Review catch" } : /catch \d+ of \d+ in the queue/, "1 · Holding the fish", "2 · On the scale", "OAK", "Photo → received", { button: /^Correct/ }, { button: /^Reject/ }, { button: "Approve" }],
    });
    await visibleButton(page, /^Reject/).click();
    await settled(page);
    await shoot("JDG-03a", { expect: ["Reject catch", "Reason (required)", { button: "Reject catch" }, { button: "Cancel" }] });
    await visibleButton(page, "Cancel").click();
    await settled(page);
    await visibleButton(page, /^Correct/).click();
    await settled(page);
    await shoot("JDG-04a", { expect: [{ heading: /Correct/ }, "Species", "Saving approves this catch", "Reason (required)", { button: /^Save (and approve|correction)/ }] });
    await closeForm(page, phone);
    await settled(page);

    // The NOT SENT rows: the same decisions with no network, so the request never leaves the browser.
    await context.setOffline(true);
    await visibleButton(page, "Approve").click();
    await settled(page);
    await shoot("JDG-02j", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);

    // The queue is read again when the screen is opened, so start the next one from the queue.
    await openQueueAgain(page);
    await page.getByText("Avery M.").first().click();
    await settled(page);
    await visibleButton(page, /^Reject/).click();
    await settled(page);
    await page.getByLabel(/Reason/).fill("The code word isn't in the photo.");
    await context.setOffline(true);
    await visibleButton(page, "Reject catch").click();
    await settled(page);
    await shoot("JDG-03b", { expect: ["NOT SENT", "Locked until sent", "The code word isn't in the photo.", { button: "Retry" }], loading: false });
    await context.setOffline(false);

    await openQueueAgain(page);
    await page.getByText("Avery M.").first().click();
    await settled(page);
    await visibleButton(page, /^Correct/).click();
    await settled(page);
    await page.locator("#correct-weight-pounds").fill("4.70");
    await page.locator("#correct-reason").fill("The scale in photo 2 reads 4.70 lb.");
    await context.setOffline(true);
    await visibleButton(page, /^Save (and approve|correction)/).click();
    await settled(page);
    await shoot("JDG-04b", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);

    await openQueueAgain(page);
    await visibleRadio(page, /^Rejected/).click();
    await settled(page);
    await page.locator("button", { hasText: /\slb/ }).first().click();
    await settled(page);
    await visibleButton(page, /Change decision/).click();
    await settled(page);
    await page.getByLabel(/Reason for the change/).fill("On a second look the species is right.");
    await context.setOffline(true);
    await visibleButton(page, "Change to verified").click();
    await settled(page);
    await shoot("JDG-05c", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);
    void phone;
  },
};

/** Leaves a decision form: Back on a phone, where it is a page; Cancel from 1024 px, where it is a dialog. */
function closeForm(page, phone) {
  return visibleButton(page, phone ? /^Back/ : "Cancel").click();
}

/** Reloads the app and goes back to the judge queue, which a NOT SENT screen can't leave on its own. */
async function openQueueAgain(page) {
  await openJudging(page);
}
