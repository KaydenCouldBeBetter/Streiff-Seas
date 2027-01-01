import { readFileSync, readdirSync, statSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cssValue, loadTokens, newLookIconColors } from "../scripts/tokens.ts";
import { recolorSvg } from "../web/src/lib/darkIcons";
import { DEFAULT_LOOK, LOOK_OPTIONS, LOOK_STORAGE_KEY, NEW_LOOK_THEME_COLOR, readLook, writeLook } from "../web/src/lib/look";
import { THEME_COLOR, THEME_STORAGE_KEY, iconSrc, type ThemeStorage } from "../web/src/lib/theme";

// The refresh's new look, side by side with the original one (docs/design/tokens/build-notes.md).

const web = (path: string) => readFileSync(new URL(`../web/${path}`, import.meta.url), "utf8");
const svgs = (folder: string) => readdirSync(new URL(`../web/public/icons/${folder}`, import.meta.url)).filter((f) => f.endsWith(".svg")).sort();

function memoryStorage(initial: Record<string, string> = {}): ThemeStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
  };
}

const blocked: ThemeStorage = {
  getItem: () => {
    throw new Error("SecurityError");
  },
  setItem: () => {
    throw new Error("QuotaExceededError");
  },
};

describe("which look a phone gets", () => {
  it("is the new one until the member chooses", () => {
    expect(DEFAULT_LOOK).toBe("new");
    expect(readLook(memoryStorage())).toBe(DEFAULT_LOOK);
  });

  it("can be either one on Profile, the default first", () => {
    expect(LOOK_OPTIONS.map((option) => option.id)).toEqual([DEFAULT_LOOK, "original"]);
  });

  it("is the saved choice, in both directions", () => {
    const storage = memoryStorage();
    expect(writeLook(storage, "new")).toBe(true);
    expect(storage.data).toEqual({ [LOOK_STORAGE_KEY]: "new" });
    expect(readLook(storage)).toBe("new");
    writeLook(storage, "original");
    expect(readLook(storage)).toBe("original");
  });

  it("is the default when the saved word is unknown, or storage is missing or blocked", () => {
    for (const storage of [memoryStorage({ [LOOK_STORAGE_KEY]: "retro" }), null, blocked]) expect(readLook(storage)).toBe(DEFAULT_LOOK);
    expect(writeLook(null, "new")).toBe(false);
    expect(writeLook(blocked, "new")).toBe(false);
  });
});

// By its path, not its types: the module needs browser types, which the tests are checked without.
const THEME_STORE: string = "../web/src/lib/themeStore";

describe("starting the app", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  /** Runs the real module against a stand-in page. */
  async function start(address: string, storage: ThemeStorage) {
    const root = { dataset: {} as Record<string, string> };
    vi.stubGlobal("document", { documentElement: root, querySelector: () => null });
    vi.stubGlobal("window", { localStorage: storage, location: new URL(address), addEventListener: () => undefined });
    vi.resetModules();
    const store = (await import(THEME_STORE)) as { initTheme: () => void; setLook: (look: string) => void };
    store.initTheme();
    return { root, setLook: store.setLook };
  }

  it("shows the saved look, and Profile's choice at once and after a restart", async () => {
    const storage = memoryStorage();
    const first = await start("https://club.example/", storage);
    expect(first.root.dataset["look"]).toBe("new");
    first.setLook("original");
    expect(first.root.dataset["look"]).toBe("original");
    expect((await start("https://club.example/", storage)).root.dataset["look"]).toBe("original");
  });

  it("changes for now when the phone won't keep the choice", async () => {
    const page = await start("https://club.example/", blocked);
    page.setLook("original");
    expect(page.root.dataset["look"]).toBe("original");
  });

  it("takes no orders from the address", async () => {
    const storage = memoryStorage();
    expect((await start("https://club.example/?look=original", storage)).root.dataset["look"]).toBe("new");
    expect(storage.data).toEqual({});
  });
});

describe("index.html, before the first paint", () => {
  const html = web("index.html");

  /** Runs the page's own script against a stand-in page: the look, the bar's color and the fonts asked for. */
  function firstPaint(saved: Record<string, string> | null) {
    const root = { dataset: { look: /data-look="(\w+)"/.exec(html)?.[1] } as Record<string, string | undefined> };
    const bar = { color: "" };
    const fonts: string[] = [];
    const document = {
      documentElement: root,
      querySelector: () => ({ setAttribute: (_name: string, value: string) => (bar.color = value) }),
      createElement: () => ({}),
      head: { appendChild: (link: { href: string }) => fonts.push(link.href) },
    };
    const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
    new Function("document", "localStorage", script)(document, saved === null ? blocked : memoryStorage(saved));
    return { look: root.dataset["look"], theme: root.dataset["theme"], bar: bar.color, fonts };
  }

  it("shows the same look, theme and bar color the app will", () => {
    expect(html).toContain(`<html lang="en" data-look="${DEFAULT_LOOK}">`);
    expect(firstPaint({})).toMatchObject({ look: DEFAULT_LOOK, theme: undefined, bar: "" });
    expect(firstPaint(null)).toMatchObject({ look: DEFAULT_LOOK, theme: undefined, bar: "" });
    expect(firstPaint({ [LOOK_STORAGE_KEY]: "original" })).toMatchObject({ look: "original", bar: "" });
    expect(firstPaint({ [THEME_STORAGE_KEY]: "dark" })).toMatchObject({ look: "new", theme: "dark", bar: NEW_LOOK_THEME_COLOR.dark });
    expect(firstPaint({ [LOOK_STORAGE_KEY]: "original", [THEME_STORAGE_KEY]: "dark" })).toMatchObject({ look: "original", theme: "dark", bar: THEME_COLOR.dark });
  });

  it("asks early for that look's fonts and no others", () => {
    expect(firstPaint({ [LOOK_STORAGE_KEY]: "original" }).fonts).toEqual(["/fonts/InterVariable.woff2"]);
    const early = firstPaint({}).fonts;
    expect(early.length).toBeGreaterThan(0);
    for (const font of early) expect(web("src/look.css")).toContain(`url("${font}")`);
  });

  it("gives the address bar the page's own color", () => {
    const tokens = loadTokens();
    for (const mode of ["light", "dark"] as const) expect(NEW_LOOK_THEME_COLOR[mode]).toBe(cssValue(tokens, "color.bg-default", mode).toLowerCase());
  });
});

describe("icons", () => {
  it("come from the new look's folders in the new look, and never get moved twice", () => {
    expect(iconSrc("/icons/home.svg", "light", "new")).toBe("/icons/new/home.svg");
    expect(iconSrc("/icons/home.svg", "dark", "new")).toBe("/icons/new/dark/home.svg");
    expect(iconSrc("/icons/new/home.svg", "dark", "new")).toBe("/icons/new/home.svg");
    expect(iconSrc("blob:https://club.example/photo", "dark", "new")).toBe("blob:https://club.example/photo");
  });

  it.each([
    ["new", "light"],
    ["new/dark", "dark"],
  ] as const)("icons/%s has every icon, in the token colors (node scripts/make-dark-icons.mjs)", (folder, mode) => {
    const names = svgs("");
    expect(svgs(folder)).toEqual(names);
    const colors = newLookIconColors(mode);
    const stale = names.filter((name) => web(`public/icons/${folder}/${name}`) !== recolorSvg(web(`public/icons/${name}`), colors, name));
    expect(stale).toEqual([]);
  });
});

describe("look.css", () => {
  const css = web("src/look.css").replace(/\/\*[\s\S]*?\*\//g, "");

  it("loads after every other stylesheet, because its rules win by coming last", () => {
    const sheets = [...web("src/main.tsx").matchAll(/import "\.\/(.+\.css)"/g)].map((m) => m[1]);
    expect(sheets).toEqual(["index.css", "responsive.css", "tokens.css", "look.css"]);
  });

  it("has no color of its own, so dark mode follows the tokens", () => {
    const literals = css.match(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|color-mix)\(|:\s*(?:white|black)\b/gi) ?? [];
    expect(literals).toEqual([]);
  });

  it("uses only variables that exist", () => {
    const defined = new Set([...`${web("src/tokens.css")}${web("src/index.css")}${css}`.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]));
    const missing = [...css.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]).filter((name) => !defined.has(name));
    expect(missing).toEqual([]);
  });

  it("touches nothing in the original look", () => {
    // What is left after the fonts, the motions and the blocks that need data-look to be something else.
    const outside = css
      .split(/\n(?=\S)/)
      .map((block) => block.trim())
      .filter((block) => block !== "" && block !== "}" && !block.startsWith("@font-face"))
      // Keyframes can't sit inside a rule; nothing outside this file uses these names.
      .filter((block) => !block.startsWith("@keyframes look-"))
      .filter((block) => !/^(@media[^{]+\{\s*)?:(root:not\(\[data-look="original"\]\)|where\(:root:not\(\[data-look="original"\]\)\)) \{/.test(block));
    expect(outside).toEqual([]);
  });

  it("finds its fonts, with their license beside them", () => {
    const fonts = readdirSync(new URL("../web/public/fonts", import.meta.url));
    const asked = [...css.matchAll(/url\("\/fonts\/([^"]+)"\)/g)].map((m) => m[1]);
    expect(asked).toHaveLength(5);
    expect(fonts).toEqual(expect.arrayContaining([...asked, "Barlow-LICENSE.txt"]));
  });

  it("ships no more font than the original look did alone, 352 KB (brief.md)", () => {
    const folder = new URL("../web/public/fonts/", import.meta.url);
    const bytes = readdirSync(folder).filter((name) => name.endsWith(".woff2")).map((name) => statSync(new URL(name, folder)).size);
    expect(bytes.reduce((sum, size) => sum + size, 0)).toBeLessThanOrEqual(352_240);
  });
});
