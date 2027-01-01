import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MODES, TOKEN_DIR, contrast, contrastRows, cssValue, deltaE, lab, loadTokens, outputPath, outputs, problems, readTokens, resolve, validate } from "../scripts/tokens.ts";

// The new look's tokens (docs/design/redesign-playbook.md, stage 3; rules in docs/design/brief.md
// sections 5 to 7). The app reads web/src/tokens.css, which the script writes.

const tokens = loadTokens();
const gray = { colorSpace: "srgb", components: [0.502, 0.502, 0.502], hex: "#808080" };

describe("the token file", () => {
  it("breaks no rule in brief.md", () => {
    expect(problems(tokens)).toEqual([]);
  });

  it.each(Object.entries(outputs(tokens)))("%s is up to date (node scripts/tokens.ts)", (name, text) => {
    expect(readFileSync(outputPath(name), "utf8")).toBe(text);
  });

  it("fills in every variable the app already uses, so both looks share one set of components", () => {
    const index = readFileSync(join(TOKEN_DIR, "../../../web/src/index.css"), "utf8");
    const root = index.slice(index.indexOf(":root {"), index.indexOf("\n}", index.indexOf(":root {")));
    const used = [...root.matchAll(/^\s+(--cf-[a-z0-9-]+):/gm)].map((m) => m[1]!);
    expect(used.length).toBeGreaterThan(50);
    // The focus ring is built from two colors, so it follows whichever look sets them.
    const missing = used.filter((name) => name !== "--cf-focus-ring" && !outputs(tokens)["tokens.css"]!.includes(`  ${name}: `));
    expect(missing).toEqual([]);
  });

  it("checks every text, icon and edge color it defines", () => {
    const checked = new Set(contrastRows(tokens).map((row) => `color.${row.top}`));
    const onTop = [...tokens.keys()].filter((path) => /^color\.(text|icon|border|gauge)-/.test(path));
    expect(onTop.filter((path) => !checked.has(path))).toEqual([]);
  });

  it("gives every color a dark value", () => {
    for (const [path, token] of tokens) {
      if (path.startsWith("color.")) expect(token.extensions["streiff-seas.dark"], path).toBeTypeOf("string");
    }
  });
});

describe("what the script refuses", () => {
  const color = (value: unknown) => readTokens({ a: { $type: "color", $value: value as string } });

  it("a token type it doesn't know", () => {
    expect(() => readTokens({ a: { $type: "gradient", $value: [] } })).toThrow(/unknown token type "gradient"/);
    expect(() => readTokens({ a: { $type: "toString", $value: 1 } })).toThrow(/unknown token type/);
  });

  it("a token with no type at all", () => {
    expect(() => readTokens({ a: { $value: 1 } })).toThrow(/has no \$type/);
  });

  it("an alias that points nowhere, in a circle, or at another type", () => {
    expect(() => resolve(color("{b}"), "a", "light")).toThrow(/a: alias \{b\} doesn't exist/);
    const circle = readTokens({ $type: "color", a: { $value: "{b}" }, b: { $value: "{a}" } });
    expect(() => resolve(circle, "a", "light")).toThrow(/circle: a > b > a/);
    const mixed = readTokens({ a: { $type: "color", $value: "{b}" }, b: { $type: "duration", $value: { value: 1, unit: "ms" } } });
    expect(() => resolve(mixed, "a", "light")).toThrow(/is a color, but \{b\} is a duration/);
  });

  it("a color whose parts disagree, or that is plain text", () => {
    expect(cssValue(color(gray), "a", "light")).toBe("#808080");
    expect(() => cssValue(color({ ...gray, hex: "#818180" }), "a", "light")).toThrow(/components don't match/);
    expect(() => cssValue(color("#808080"), "a", "light")).toThrow(/a color is an object/);
  });

  it("a color pair that is too faint", () => {
    const faint = loadTokens();
    faint.set("color.text-secondary", { path: "color.text-secondary", type: "color", value: gray, extensions: {} });
    expect(problems(faint)).toContain("light: text-secondary on bg-default is 3.94:1, needs 7:1");
  });
});

// Each of these once passed --strict (found in review, 2026-12-29).
describe("a mistake in tokens.json", () => {
  type Tree = { [key: string]: Tree } & { $value: any };
  const changed = (change: (source: Tree) => void) => {
    const source = JSON.parse(readFileSync(join(TOKEN_DIR, "tokens.json"), "utf8"));
    change(source);
    return () => problems(validate(readTokens(source)));
  };

  it("finds nothing wrong when nothing was changed", () => {
    expect(changed(() => {})()).toEqual([]);
  });

  it.each<[string, (t: Tree) => void, RegExp]>([
    ["see-through text", (t) => (t.palette!["ink-900"]!.$value.alpha = 0), /color\.text-default: is see-through in light/],
    ["a token with no value", (t) => delete t.size!.gauge!.$value, /size\.gauge: has no \$value/],
    ["a group the script doesn't write", (t) => (t.colour = t.color!), /unknown group colour/],
    ["an unused alias to nowhere", (t) => (t.palette!.spare = { $value: "{palette.nope}" } as Tree), /alias \{palette\.nope\} doesn't exist/],
    ["a bad color no rule looks at", (t) => (t.palette!["blue-800"]!.$value.hex = "#000000"), /palette\.blue-800: components don't match/],
    ["a height given in milliseconds", (t) => (t.size!["control-md"] = { $type: "duration", $value: { value: 48, unit: "ms" } } as unknown as Tree), /is a duration, but size holds only dimension/],
    ["a font weight past 1000", (t) => (t.type!.body!.$value.fontWeight = 1001), /fontWeight must be from 1 to 1000/],
    ["a misspelled extension", (t) => (t.color!["bg-default"]!.$extensions!["streiff-seas.drak"] = "{palette.white}" as unknown as Tree), /unknown extension streiff-seas\.drak/],
  ])("stops the script: %s", (_, change, message) => {
    expect(changed(change)).toThrow(message);
  });

  it.each<[string, (t: Tree) => void, string]>([
    ["a small Your place number", (t) => (t.type!["number-display"]!.$value.fontSize.value = 1), "type.number-display is 16 px, needs 40"],
    ["targets too close together", (t) => (t.spacing!.sm!.$value.value = 4), "spacing.sm is 4px, needs 8 px or more (brief.md 6.4)"],
    ["a short button", (t) => (t.size!["control-lg"]!.$value.value = 44), "size.control-lg is 44px, needs 48 px or more (brief.md 6.4)"],
    ["a button height in rem", (t) => (t.size!["control-lg"]!.$value.unit = "rem"), "size.control-lg is 52rem, needs 48 px or more (brief.md 6.4)"],
    ["a tall gauge", (t) => (t.size!.gauge!.$value.value = 12), "size.gauge is 12px, needs 2 to 6 px (brief.md 5.1)"],
    ["a thin frame", (t) => (t.size!.frame!.$value.value = 4), "size.frame is 4px, needs 8 to 12 px (brief.md 5.1)"],
    ["slow motion", (t) => (t.duration!.move!.$value.value = 1000), "duration.move is 1000ms, needs 150 to 250 ms (brief.md 6.6)"],
    ["a size that's gone", (t) => delete (t.size as Partial<Tree>)["control-md"], "size.control-md is missing, needs 48 px or more (brief.md 6.4)"],
    ["a type style that's gone", (t) => delete (t.type as Partial<Tree>).tab, "type.tab is missing"],
  ])("breaks a rule: %s", (_, change, message) => {
    expect(changed(change)()).toEqual([message]);
  });
});

describe("the color math, against published numbers", () => {
  it("contrast: black on white is 21, and #767676 on white just passes 4.5 (WCAG)", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 10);
    expect(contrast("#ffffff", "#767676")).toBeCloseTo(4.54, 2);
  });

  // Rows from Sharma, Wu and Dalal's CIEDE2000 test data, picked for the formula's hard corners.
  it.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1.0],
    [[50, 0, 0], [50, -1, 2], 2.3669],
    [[50, 2.49, -0.001], [50, -2.49, 0.0009], 7.1792],
    [[50, 2.49, -0.001], [50, -2.49, 0.0011], 7.2195],
    [[50, -0.001, 2.49], [50, 0.0011, -2.49], 4.7461],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[50, 2.5, 0], [56, -27, -3], 31.903],
    [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644],
    [[22.7233, 20.0904, -46.694], [23.0331, 14.973, -42.5619], 2.0373],
    [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
  ] as [[number, number, number], [number, number, number], number][])("CIEDE2000 %j to %j is %d", (a, b, expected) => {
    expect(deltaE(a, b)).toBeCloseTo(expected, 4);
    expect(deltaE(b, a)).toBeCloseTo(expected, 4);
  });

  it("the color-blindness simulation leaves white and gray alone", () => {
    for (const vision of ["Red-blind", "Green-blind", "Blue-blind"] as const) {
      for (const hex of ["#ffffff", "#808080"]) expect(deltaE(lab(hex), lab(hex, vision))).toBeLessThan(0.05);
    }
  });

  it("covers both themes", () => {
    expect(MODES).toEqual(["light", "dark"]);
  });
});
