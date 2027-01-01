// The run's shared state: the server, the fake mail server, the signed-in users, and the helpers
// for opening a page as one of them in one of the four theme x width combinations.

import { devices } from "playwright";
import { decodedText } from "./smtp.mjs";
import { THEMES, WIDTHS } from "./capture.mjs";

export const COMBOS = THEMES.flatMap((theme) => Object.keys(WIDTHS).map((width) => ({ theme, width: Number(width) })));

/** Demo users made by scripts/seed-demo; nobody can sign in as them except through the mailed code. */
export const DEMO_USERS = {
  avery: { email: "demo-avery@example.com", name: "Avery M." }, // angler, lb, active in the live tournament
  casey: { email: "demo-casey@example.com", name: "Casey L." }, // angler, lb_oz
  riley: { email: "demo-riley@example.com", name: "Riley C." }, // angler, withdrew from the live tournament
  dana: { email: "demo-dana@example.com", name: "Dana F." }, // organizer and the live tournament's judge
  sam: { email: "demo-sam@example.com", name: "Sam O." }, // organizer and the live tournament's backup judge
};

export const NEWCOMER = { email: "nora.v@example.com", name: "Nora V." };
/** A second newcomer, whose name the Profile rows change. */
export const PROFILER = { email: "pat.p@example.com", name: "Pat P." };

/** Any of the twelve demo anglers, by first name ("Quinn" is Quinn B.). */
export function demoAngler(first) {
  const names = { avery: "Avery M.", blake: "Blake R.", casey: "Casey L.", devin: "Devin H.", emery: "Emery S.", finley: "Finley T.", harper: "Harper W.", jesse: "Jesse K.", logan: "Logan P.", morgan: "Morgan D.", quinn: "Quinn B.", riley: "Riley C." };
  const name = names[first];
  if (!name) throw new Error(`no demo angler named ${first}`);
  return { email: `demo-${first}@example.com`, name };
}

const PHONE_UA = devices["iPhone 15"].userAgent;

export class World {
  /** `browsers` maps a width (390, 1440) to the browser that takes pictures at that width. */
  constructor({ browsers, server, smtp, look = "original", text = 100 }) {
    this.browsers = browsers;
    this.server = server;
    this.smtp = smtp;
    this.look = look;
    /** The text size in percent, set on <html>: the app's type is in rem. */
    this.text = text;
    /** user key -> { email, name, storageState, token, id } */
    this.users = {};
  }

  contextOptions(combo) {
    const spec = WIDTHS[combo.width];
    const phone = combo.width < 600;
    return {
      baseURL: this.server.url,
      viewport: { width: spec.width, height: spec.height },
      screen: { width: spec.width, height: spec.height },
      deviceScaleFactor: spec.scale,
      isMobile: phone,
      hasTouch: phone,
      userAgent: phone ? PHONE_UA : undefined,
      locale: "en-US",
      timezoneId: "America/New_York",
      colorScheme: "light",
      reducedMotion: "no-preference",
    };
  }

  /** A context for the combo, signed in as `user` (a key of this.users) or signed out. */
  async context(user, combo, extra = {}) {
    const context = await this.browsers[combo.width].newContext({
      ...this.contextOptions(combo),
      storageState: user ? this.users[user].storageState : undefined,
      ...extra,
    });
    // The theme and the look are set the way the app reads them, before any page script runs.
    await context.addInitScript(({ theme, look, text }) => {
      try {
        localStorage.setItem("cf-theme", theme);
        localStorage.setItem("cf-look", look);
      } catch {
        // storage blocked: the app falls back to light and the default look
      }
      if (text !== 100) addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = `${text}%`));
    }, { theme: combo.theme, look: this.look, text: this.text });
    context.setDefaultTimeout(15_000);
    return context;
  }

  /** Runs fn(page) in a fresh context and closes it. */
  async withPage(user, combo, fn, extra) {
    const context = await this.context(user, combo, extra);
    try {
      const page = await context.newPage();
      page.on("pageerror", (error) => console.error(`  pageerror: ${String(error.message).slice(0, 200)}`));
      return await fn(page, context);
    } finally {
      await context.close();
    }
  }

  /** The newest 8-digit code mailed to the address after `since`. */
  async mailedCode(email, since, timeout = 20_000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const mail = [...this.smtp.mails].reverse().find((m) => m.at >= since && m.to.includes(email));
      const code = mail && decodedText(mail).match(/\b\d{8}\b/)?.[0];
      if (code) return code;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`no sign-in code mailed to ${email}`);
  }

  /** The real path: the email, the mailed code, and the app signs in. Keeps the browser storage. */
  async signIn(key, info) {
    const user = this.users[key] ?? (this.users[key] = { ...(info ?? DEMO_USERS[key] ?? demoAngler(key)) });
    const combo = { theme: "light", width: 390 };
    await this.withPage(null, combo, async (page, context) => {
      await page.goto("/");
      await page.locator("#signin-email").fill(user.email);
      const since = Date.now() - 50;
      await page.getByRole("button", { name: "Send code" }).click();
      const code = await this.mailedCode(user.email, since);
      await page.locator("#signin-code").fill(code);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await page.getByRole("navigation").first().waitFor({ state: "attached", timeout: 20_000 });
      await this.rememberSession(key, context);
    });
    return this.users[key];
  }

  /** Creates the account through the app's own Create an account screen, then signs in. */
  async signUp(key, { email, name }) {
    const user = (this.users[key] = { email, name });
    await this.withPage(null, { theme: "light", width: 390 }, async (page, context) => {
      await page.goto("/");
      await page.getByRole("button", { name: "New here? Create an account" }).click();
      await page.getByLabel("Name").fill(name);
      await page.getByLabel("Email").fill(email);
      const since = Date.now() - 50;
      await page.getByRole("button", { name: "Send code" }).click();
      const code = await this.mailedCode(email, since);
      await page.locator("#signin-code").fill(code);
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await page.getByRole("navigation").first().waitFor({ state: "attached", timeout: 20_000 });
      await this.rememberSession(key, context);
    });
    return user;
  }

  async rememberSession(key, context) {
    const state = await context.storageState();
    const auth = state.origins.flatMap((o) => o.localStorage).find((item) => item.name === "pocketbase_auth");
    if (!auth) throw new Error(`${key}: signed in, but no session was stored`);
    const parsed = JSON.parse(auth.value);
    Object.assign(this.users[key], { storageState: state, token: parsed.token, id: parsed.record.id });
  }

  /** One API call as the user, through the real API rules. */
  async api(key, method, route, body) {
    const user = this.users[key];
    const form = body instanceof FormData;
    const response = await fetch(this.server.url + route, {
      method,
      headers: { Authorization: user.token, ...(body === undefined || form ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`${key}: ${method} ${route} answered ${response.status}: ${text.slice(0, 300)}`);
    return text ? JSON.parse(text) : null;
  }
}
