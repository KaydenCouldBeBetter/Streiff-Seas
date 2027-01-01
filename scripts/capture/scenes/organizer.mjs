// screens.md 2.2 (K additions) and 2.7 as an organizer (Dana F.) on the live tournament, plus the
// new-tournament form. Everything here is opened and left: the one thing that would change data,
// a withdrawal, is only ever confirmed with no network.

import { tab, settled, visibleButton } from "../nav.mjs";

const back = (page) => visibleButton(page, /^Back/).click();

export const organizerScene = {
  id: "organizer-live",
  user: "dana",
  how: "Dana F. (organizer) in the app; ORG-02 forms are filled in and not saved where the row is a refusal. NOT SENT rows turn the browser offline just before the button.",
  rows: ["EVT-02m", "ORG-01b", "ORG-03a", "ORG-04a", "ORG-04c", "ORG-08a", "ORG-08b", "ORG-09a", "ORG-09b", "ORG-09c", "ORG-02a", "ORG-02c", "ORG-10a", "ORG-10b"],
  async run({ page, shoot, combo, context }) {
    const phone = combo.width < 600;
    await page.goto("/");
    await settled(page);
    await shoot("EVT-02m", { expect: [{ heading: "Fall Bass 2026" }, "Organizer", { button: /^Manage/ }, { button: /^Entries/ }] });

    await visibleButton(page, /^Manage/).click();
    await settled(page);
    await shoot("ORG-01b", { expect: [{ heading: "Manage" }, "Right now", "pending catches", "Outage extension", { button: /^Edit live details/ }, { button: /^Extend final deadline/ }, { button: /^Entries/ }], absent: [{ button: "Open tournament" }, { button: /^Finalize/ }] });

    await visibleButton(page, /^Edit live details/).click();
    await settled(page);
    await shoot("ORG-03a", { expect: [{ heading: "Edit live tournament" }, "Can't change once the tournament is open.", "The judge can't change while live, except by a step-down.", { button: "Save" }] });
    await back(page);
    await settled(page);

    await visibleButton(page, /^Extend final deadline/).click();
    await settled(page);
    await shoot("ORG-04a", { expect: [{ heading: "Extend deadline" }, "Current extension", "New total extension (hours)", { button: /^Extend to 1 h/ }] });
    // ORG-04c: the same Save with no network.
    await context.setOffline(true);
    await visibleButton(page, /^Extend to 1 h/).click();
    await settled(page);
    await shoot("ORG-04c", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);

    // Entries, from the tournament page.
    await page.goto("/");
    await settled(page);
    await visibleButton(page, /^Entries/).click();
    await settled(page);
    await shoot("ORG-08a", { expect: [{ heading: "Entries" }, /entries · 1 withdrawn/, "Riley C.", "Withdrawn", "Entries are never deleted."] });

    // ORG-08b: the organizer's own row.
    await page.getByRole("button", { name: /^Dana F\., you/ }).click();
    await settled(page);
    await shoot("ORG-08b", { expect: [/Withdraw/, { button: "Cancel" }], absent: ["Reason (required)"] });
    await visibleButton(page, "Cancel").click();
    await settled(page);

    // ORG-09b: reinstate Riley, who withdrew.
    await page.getByRole("button", { name: /^Riley C\., withdrawn/ }).click();
    await settled(page);
    await shoot("ORG-09b", { expect: [/Reinstate Riley C\.\?/, "their verified fish count again", { button: "Reinstate" }, { button: "Cancel" }] });
    await visibleButton(page, "Cancel").click();
    await settled(page);

    // ORG-09a: withdraw Quinn, with a reason; then the same confirm with no network.
    await page.getByRole("button", { name: /^Quinn B\./ }).click();
    await settled(page);
    await shoot("ORG-09a", { expect: [/Withdraw Quinn B\.\?/, "Reason (required)", { button: "Withdraw Quinn" }, { button: "Cancel" }] });
    await page.locator("#withdraw-reason").fill("Fished outside the tournament's waters.");
    await context.setOffline(true);
    await visibleButton(page, "Withdraw Quinn").click();
    await settled(page);
    await shoot("ORG-09c", { expect: ["NOT SENT", { button: "Retry" }], loading: false });
    await context.setOffline(false);

    // ORG-02a: the new-tournament form; ORG-02c: the judge as backup judge; ORG-10: Species.
    await page.goto("/");
    await settled(page);
    await tab(page, "Home");
    await settled(page);
    await visibleButton(page, /^New tournament/).click();
    await settled(page);
    await shoot("ORG-02a", { expect: [{ heading: "New tournament" }, "Basics", "Dates", "Scoring", "Species", "People", "Code word", { button: "Save draft" }] });

    // ORG-10a and ORG-10b: Species, from the form's "Add a species"; a name that exists is refused.
    await visibleButton(page, "Add a species").click();
    await settled(page);
    await shoot("ORG-10a", { expect: [{ heading: /Species/ }, "Walleye", "Largemouth bass"] });
    await page.getByRole("textbox").first().fill("Walleye");
    await visibleButton(page, /^Add/).click();
    await settled(page);
    await shoot("ORG-10b", { expect: ["That species already exists"] });
    await back(page);
    await settled(page);

    // ORG-02c: a judge who is also the backup judge. The picker for the backup judge leaves the
    // judge out, so the clash is made the other way round: pick Sam as backup, then as judge.
    const dialog = page.getByRole("dialog");
    await visibleButton(page, "Choose a person").click();
    await dialog.getByText("Sam O.").click();
    await visibleButton(page, "Dana F.").click();
    await dialog.getByText("Sam O.").click();
    await page.locator("#event-name").fill("Winter Opener 2027");
    await visibleButton(page, "Save draft").click();
    await shoot("ORG-02c", { expect: [/different people/] });
    void phone;
  },
};
