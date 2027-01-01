// screens.md 2.1: the signed-out screens. No session, and the codes that matter are the mailed ones.

const UNKNOWN = "no.such.member@example.com";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const authScene = {
  id: "auth",
  user: null,
  how: "Signed out, on the real sign-in and create-account screens; codes read from the harness mail server.",
  rows: ["AUTH-01a", "AUTH-01b", "AUTH-02a", "AUTH-02b", "AUTH-03a", "AUTH-03b"],
  async run({ page, shoot, world }) {
    const averyMail = (since) => world.mailedCode(world.users.avery.email, since, 15_000);

    await page.goto("/");
    await page.locator("#signin-email").waitFor();
    await shoot("AUTH-01a", {
      expect: [{ heading: "Sign in" }, { label: "Email" }, { button: "Send code" }, { button: "New here? Create an account" }],
      absent: ["Password"],
    });

    // AUTH-01b: nobody has this email. The screen is the same as AUTH-02a, and no mail goes out.
    await page.locator("#signin-email").fill(UNKNOWN);
    const before = Date.now() - 50;
    await page.getByRole("button", { name: "Send code" }).click();
    await page.locator("#signin-code").waitFor();
    await wait(1500);
    await shoot("AUTH-01b", {
      expect: [{ heading: "Check your email" }, `If ${UNKNOWN} is registered, a sign-in code is on its way.`, { button: "Sign in" }],
      check: async () => {
        if (world.smtp.mails.some((mail) => mail.at >= before && mail.to.includes(UNKNOWN))) throw new Error("a mail was sent to an address that has no user");
      },
    });

    // AUTH-02a: a real member's email. Same words; this time a code really arrives.
    await page.getByRole("button", { name: "Use a different email" }).click();
    await page.locator("#signin-email").fill(world.users.avery.email);
    const since = Date.now() - 50;
    await page.getByRole("button", { name: "Send code" }).click();
    await page.locator("#signin-code").waitFor();
    await averyMail(since);
    await shoot("AUTH-02a", {
      expect: [{ heading: "Check your email" }, `If ${world.users.avery.email} is registered, a sign-in code is on its way.`, { label: "Sign-in code" }, { button: "Use a different email" }],
      absent: ["didn't work", "expired"],
      as: "avery",
    });

    // AUTH-02b: a code that is not the one in the mail.
    await page.locator("#signin-code").fill("12345678");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await shoot("AUTH-02b", {
      expect: [{ heading: "Check your email" }, "That code didn't work. Check it and try again, or send a new code.", { button: "Sign in" }],
      absent: ["expired"],
      as: "avery",
    });

    // AUTH-03a and AUTH-03b: Create an account.
    await page.getByRole("button", { name: "Use a different email" }).click();
    await page.getByRole("button", { name: "New here? Create an account" }).click();
    await page.locator("#signup-name").waitFor();
    await shoot("AUTH-03a", {
      expect: [{ heading: "Create an account" }, { label: "Name" }, { label: "Email" }, "Shown on the leaderboard. You can change it later in Profile.", { button: "Already a member? Sign in" }],
    });
    await page.locator("#signup-name").fill("Avery Mallory");
    await page.locator("#signup-email").fill(world.users.avery.email);
    const sinceDup = Date.now() - 50;
    await page.getByRole("button", { name: "Send code" }).click();
    await page.locator("#signin-code").waitFor();
    await averyMail(sinceDup);
    await shoot("AUTH-03b", {
      expect: [{ heading: "Check your email" }, `We sent a sign-in code to ${world.users.avery.email}.`, { label: "Sign-in code" }],
      absent: ["already", "Already registered"],
      as: "avery",
    });
  },
};

/** AUTH-02c: the code screens opened at the start of the run, answered after the codes' 10 minutes. */
export const expiredScene = {
  id: "auth-expired",
  user: null,
  needs: ["expiredCodes"],
  how: "Signed out. The code screen was opened at the start of the run and a real code mailed; the harness waited for its 10 minutes to pass on the real clock, then typed the code.",
  rows: ["AUTH-02c"],
  async run({ shootOn, env, combo }) {
    const held = env.data.expired.held.find((h) => h.combo.theme === combo.theme && h.combo.width === combo.width);
    const left = env.data.expired.at - Date.now();
    if (left > 0) await wait(left);
    await held.page.locator("#signin-code").fill(held.code);
    await held.page.getByRole("button", { name: "Sign in", exact: true }).click();
    await shootOn(held.page, "AUTH-02c", { expect: [{ heading: "Check your email" }, /expired/i], absent: ["Choose"] });
  },
};
