// Small helpers for moving around the real app the way a member does: tap a tab, tap a button.

/** The visible text of the page, one line. */
export async function pageText(page) {
  return (await page.evaluate(() => document.body.innerText)).replace(/\s*\n+\s*/g, " | ");
}

/** Taps a section: the tab bar on a phone, the sidebar or rail on a wider window. */
export async function tab(page, label) {
  const bar = page.getByRole("tab", { name: label, exact: true }).filter({ visible: true });
  if ((await bar.count()) > 0) return bar.first().click();
  await page.locator(".side-nav-item", { hasText: label }).filter({ visible: true }).first().click();
}

export async function open(page, path = "/") {
  await page.goto(path);
  await page.getByRole("navigation").first().waitFor({ state: "attached" });
}

export const visibleButton = (page, name, exact = false) => page.getByRole("button", { name, exact }).filter({ visible: true }).first();
export const visibleLink = (page, name, exact = false) => page.getByRole("link", { name, exact }).filter({ visible: true }).first();
export const visibleText = (page, text) => page.getByText(text).filter({ visible: true }).first();

/** Waits for the page to stop saying Loading. */
export async function settled(page) {
  await page.waitForFunction(() => !/\bloading[ a-z]*(?:…|\.\.\.)/i.test(document.body.innerText), null, { timeout: 15_000 });
  await page.waitForTimeout(150);
}
export const visibleRadio = (page, name, exact = false) => page.getByRole("radio", { name, exact }).filter({ visible: true }).first();

/** Names of the visible buttons, for working out a screen. */
export async function buttonNames(page) {
  return page.getByRole("button").evaluateAll((els) =>
    els.filter((e) => e.getBoundingClientRect().width > 0).map((e) => (e.getAttribute("aria-label") || e.innerText).replace(/\s+/g, " ").slice(0, 50)),
  );
}

/** Opens a tournament from the Tournaments list (Home) by its name. */
export async function openEvent(page, name) {
  await tab(page, "Home");
  await settled(page);
  await page.getByRole("button", { name: new RegExp(name) }).first().click();
  await settled(page);
}

/** Fills the Submit a catch form the way a member does: two photos, the species, the measurement. */
export async function fillCatch(page, pool, { species, weight, length, photos = 2, only } = {}) {
  const inputs = page.locator("input[type=file]");
  for (let i = 0; i < photos; i++) {
    await inputs.first().setInputFiles(pool[i]);
    await page.waitForTimeout(250);
  }
  if (only === "photos") return;
  if (species) await page.locator("label, [role=radio]").filter({ hasText: new RegExp(`^\\s*${species}\\s*$`) }).filter({ visible: true }).first().click();
  if (weight !== undefined) await page.locator('input[aria-label^="Weight"]').filter({ visible: true }).first().fill(String(weight));
  if (length !== undefined) await page.locator('input[aria-label="Length, whole inches"]').filter({ visible: true }).first().fill(String(length));
}

/** The "Open queue" button on the Judging card of one tournament. */
export function queueButton(page, eventName) {
  return page
    .getByText(eventName, { exact: true })
    .filter({ visible: true })
    .first()
    .locator("xpath=ancestor::*[.//button[contains(normalize-space(.),'Open queue')]][1]")
    .getByRole("button", { name: /Open queue/ });
}
