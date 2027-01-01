// screens.md 2.2 to 2.5 and 2.8 as a signed-in angler, on the seeded data as it comes out of
// scripts/seed-demo: Avery M. fished the live Fall Bass and the final Summer Bass.

import { tab, settled, visibleButton } from "../nav.mjs";

/** The first catch in the list with this status (which weights it has depends on when the seed ran). */
const firstCard = (page, status) => page.locator(".catch-card").filter({ hasText: status }).filter({ visible: true }).first();
const back = (page) => visibleButton(page, /^Back/).click();

export const memberScene = {
  id: "member-read",
  user: "avery",
  how: "Avery M. (angler, seeded data as it comes out of the seed): opened the screen as a user would.",
  rows: [
    "EVT-01a", "EVT-02d", "EVT-02k", "EVT-03a", "RULES-01a",
    "MY-01b", "MY-02a", "MY-02e", "MY-03a", "MY-04a", "MY-05a", "MY-06a",
    "LB-01a", "LB-02a", "LB-03a",
    "PRF-01a", "PRF-01c", "PRF-01e", "PRF-01g",
  ],
  async run({ page, shoot, combo }) {
    const phone = combo.width < 600;
    await page.goto("/");
    await settled(page);

    // EVT-01a: the Tournaments list (Home).
    await tab(page, "Home");
    await settled(page);
    await shoot("EVT-01a", {
      expect: [{ heading: "Tournaments" }, "Live now", "Fall Bass 2026", "Past", "Summer Bass 2026", "Walleye Open 2026", { button: /Club rules/ }],
      absent: ["New tournament", "Drafts"],
    });

    // EVT-02k: a final tournament Avery fished.
    await page.getByRole("button", { name: /Summer Bass 2026/ }).click();
    await settled(page);
    await shoot("EVT-02k", { expect: [{ heading: "Summer Bass 2026" }, "Results are final. Photos are archived; the history is unchanged.", "Your standing", { button: /^My catches/ }, { button: /^Leaderboard/ }], absent: ["Withdraw from tournament", "Join tournament"] });

    // EVT-02d: the live tournament, window open, active entry.
    await tab(page, "Home");
    await page.getByRole("button", { name: /Fall Bass 2026/ }).click();
    await settled(page);
    await shoot("EVT-02d", {
      expect: [{ heading: "Fall Bass 2026" }, "Your standing", "Window closes", "Submit by", { button: /Withdraw from tournament/ }, { button: /^My catches/ }, { button: /^Leaderboard/ }],
      absent: ["Join tournament", "You withdrew", "Fishing hasn't started", "Submissions have closed"],
    });
    if (phone) await visibleButton(page, "Submit a catch").waitFor();

    // EVT-03a: Withdraw, before confirming.
    await visibleButton(page, /Withdraw from tournament/).click();
    await settled(page);
    await shoot("EVT-03a", {
      expect: [{ heading: /Withdraw from Fall Bass 2026\?/ }, "Your entry and your catches are kept.", /You can rejoin until/, { button: "Withdraw" }, { button: "Cancel" }],
      absent: ["You won't be able to rejoin"],
    });
    await visibleButton(page, "Cancel").click();
    await settled(page);

    // RULES-01a: Club rules from the tournament page, with its "This tournament" section.
    await visibleButton(page, /Club rules/).click();
    await settled(page);
    await shoot("RULES-01a", { expect: [{ heading: "Club rules" }, /Rules v\d/, "What counts", "Proof photos", "This tournament", "Final deadline"], noFull: false });
    await back(page);
    await settled(page);

    // My catches and one catch.
    await tab(page, "My catches");
    await settled(page);
    await shoot("MY-01b", { expect: [{ heading: "My catches" }, "Pending", "Verified", "Counted in best 5"], absent: ["Nothing submitted yet", "Photo archived"] });

    // MY-02e: a verified catch.
    await firstCard(page, "Verified").click();
    await settled(page);
    await shoot("MY-02e", { expect: ["Verified", "Decided by", "Verified catches can't be changed."], absent: [{ button: /Edit species/ }, { button: /Retract this catch/ }, { button: /Add photos/ }] });
    await tab(page, "My catches");
    await settled(page);

    // MY-02a: the pending catch, with every way to change it.
    await firstCard(page, "Pending").click();
    await settled(page);
    await shoot("MY-02a", {
      expect: ["Pending", "1 of 2 · Holding the fish", { button: /Edit species or weight/ }, { button: /Add photos/ }, { button: /Retract this catch/ }, ...(phone ? [{ button: /History/ }] : [])],
    });

    // MY-06a: its history (a page of its own on a phone, beside the catch from 1024 px).
    if (phone) await visibleButton(page, /History/).click();
    else await page.getByRole("heading", { name: "History" }).scrollIntoViewIfNeeded();
    await settled(page);
    await shoot("MY-06a", { expect: [{ heading: "History" }, "Submitted", /Submitted by you/], absent: phone ? [{ button: /Edit species/ }] : [], noFull: !phone });
    if (phone) {
      await back(page);
      await settled(page);
    }

    // MY-03a, MY-04a: the two forms that change a pending catch, opened and left.
    await visibleButton(page, /Edit species or weight/).click();
    await settled(page);
    await shoot("MY-03a", { expect: [{ heading: "Edit catch" }, "Species", "Weight", { button: "Save changes" }, { button: "Cancel" }], absent: ["Photo 3"] });
    await visibleButton(page, "Cancel").click();
    await settled(page);
    await visibleButton(page, /Add photos/).click();
    await settled(page);
    await shoot("MY-04a", { expect: [{ heading: "Add photos" }, "Adding a photo marks the catch for review.", "3 · Extra photo", { button: "Upload photos" }], absent: ["Photos can't be removed or replaced once added.x"] });
    await visibleButton(page, /Cancel|Back/).click();
    await settled(page);

    // MY-05a: the Retract sheet, cancelled.
    await visibleButton(page, /Retract this catch/).click();
    await settled(page);
    await shoot("MY-05a", { expect: ["Retract this catch?", "This can't be undone.", { button: "Retract catch" }, { button: "Cancel" }] });
    await visibleButton(page, "Cancel").click();
    await settled(page);

    // LB-01a, LB-02a, LB-03a.
    await tab(page, "Leaderboard");
    await settled(page);
    await shoot("LB-01a", { expect: [{ heading: "Fall Bass 2026" }, "Live", "Your place", "Finley T.", "Avery M. (you)", /counted/], absent: ["No catches yet", "Reconnecting"], loading: false });
    await page.getByText("Blake R.").first().click();
    await settled(page);
    await shoot("LB-02a", { expect: ["Blake R.", "Counted in best 5", "Verified"], absent: ["Rejected", "Retracted"] });
    await firstCard(page, "Verified").click();
    await settled(page);
    await shoot("LB-03a", { expect: ["Blake R.", "History", "Submitted", "Holding the fish"], absent: ["Edit species", "Reject"] });

    // PRF-01a, PRF-01c, PRF-01e, PRF-01g: Profile, from the top, then each part.
    await tab(page, "Profile");
    await settled(page);
    await shoot("PRF-01c", { expect: [{ heading: "Your stats" }, "Heaviest fish", "Longest fish", "Catches submitted", { heading: "Past results" }], absent: ["Couldn't load"] });
    for (const chip of ["Weekly", "Time of day", "Finishes"]) {
      await visibleButton(page, chip, true).click();
      await settled(page);
    }
    await shoot("PRF-01e", { expect: ["Your finishes", "Higher is better.", "Field size and total for each are in Past results."], noFull: true });
    await page.getByRole("heading", { name: "Settings" }).scrollIntoViewIfNeeded();
    await shoot("PRF-01a", { expect: [{ heading: "Settings" }, "Your name", "Show weights as", { button: "Save changes" }], noFull: true });
    await page.getByText("Applies right away, on this phone only. Light is easier").scrollIntoViewIfNeeded(); // the last line of Appearance
    await shoot("PRF-01g", { expect: [{ heading: "Appearance" }, "Look", "Changes the whole app right away, on this phone only.", "Dark mode", "Applies right away, on this phone only. Light is easier to read in bright sun."], noFull: true });
  },
};
