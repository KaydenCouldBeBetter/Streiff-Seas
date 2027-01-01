#!/usr/bin/env node
// The new look's tokens (docs/design/redesign-playbook.md, stage 3). Reads
// docs/design/tokens/tokens.json and writes:
//   web/src/tokens.css    the --cf-* variables
// and, next to tokens.json:
//   contrast.md   the text, icon, edge and fill colors on the surfaces listed in PAIRS below
//   cvd.md        how the status colors look to color-blind members
//
//   node scripts/tokens.ts            write the three files
//   node scripts/tokens.ts --check    write nothing; exit 1 if a file is out of date
//   node scripts/tokens.ts --strict   exit 1, and write nothing, if a color or a size breaks a rule in brief.md
//
// A token it can't read (a wrong type, an alias to nowhere, an empty group) stops it in every mode.
// Node 24 runs this file as it is. Standard library only. test/tokens.test.ts covers it.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { IconColors } from "../web/src/lib/darkIcons.ts";

export type Mode = "light" | "dark";
export const MODES: readonly Mode[] = ["light", "dark"];

/** Where a color token keeps its dark value: the token format has no themes of its own. */
const DARK = "streiff-seas.dark";
/** Extra CSS a type style needs that the format can't say (capitals, equal-width digits). */
const EXTRA_CSS = "streiff-seas.css";

/** The new look is the default, so it applies unless the member chose the original (decisions.md 2026-12-29). */
const LOOK = ':root:not([data-look="original"])';

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type JsonObject = { [key: string]: Json };

export interface Token {
  path: string;
  type: string;
  value: Json;
  extensions: JsonObject;
}

// ---- Reading the token file ----------------------------------------------------------------

function isObject(value: Json | undefined): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail(path: string, message: string): never {
  throw new Error(`${path}: ${message}`);
}

function requireNumber(value: Json | undefined, path: string, what: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) fail(path, `${what} must be a number`);
  return value;
}

/** The groups tokens.json may have, and the one type each holds. Anything else would be skipped, so it's refused. */
const GROUPS: Record<string, string> = {
  palette: "color",
  color: "color",
  spacing: "dimension",
  radius: "dimension",
  stroke: "dimension",
  size: "dimension",
  shadow: "shadow",
  duration: "duration",
  easing: "cubicBezier",
  font: "fontFamily",
  type: "typography",
};

/** Checks a value and turns it into CSS. One entry per token type this file may use. */
const TYPES: Record<string, (value: Json, path: string) => string> = {
  color: (value, path) => {
    if (!isObject(value)) fail(path, "a color is an object with colorSpace, components and hex");
    if (value.colorSpace !== "srgb") fail(path, `unknown color space ${JSON.stringify(value.colorSpace)}`);
    const hex = value.hex;
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/.test(hex)) fail(path, "hex must be six lowercase digits");
    const parts = value.components;
    if (!Array.isArray(parts) || parts.length !== 3) fail(path, "components must be three numbers");
    channels(hex).forEach((channel, i) => {
      const part = requireNumber(parts[i], path, "a component");
      if (Math.abs(part - channel) > 0.0005) fail(path, `components don't match ${hex}`);
    });
    if (value.alpha === undefined) return hex;
    const alpha = requireNumber(value.alpha, path, "alpha");
    if (alpha < 0 || alpha > 1) fail(path, "alpha must be from 0 to 1");
    return hex + Math.round(alpha * 255).toString(16).padStart(2, "0");
  },
  dimension: (value, path) => {
    if (!isObject(value)) fail(path, "a dimension is an object with value and unit");
    const amount = requireNumber(value.value, path, "value");
    if (value.unit !== "px" && value.unit !== "rem") fail(path, `unknown unit ${JSON.stringify(value.unit)}`);
    return amount === 0 ? "0" : `${amount}${value.unit}`;
  },
  duration: (value, path) => {
    if (!isObject(value)) fail(path, "a duration is an object with value and unit");
    const amount = requireNumber(value.value, path, "value");
    if (value.unit !== "ms" && value.unit !== "s") fail(path, `unknown unit ${JSON.stringify(value.unit)}`);
    return `${amount}${value.unit}`;
  },
  cubicBezier: (value, path) => {
    if (!Array.isArray(value) || value.length !== 4) fail(path, "a curve is four numbers");
    const [x1, y1, x2, y2] = value.map((v) => requireNumber(v, path, "a curve value")) as [number, number, number, number];
    if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) fail(path, "a curve's x values must be from 0 to 1");
    return `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
  },
  fontFamily: (value, path) => {
    const names = Array.isArray(value) ? value : [value];
    if (names.length === 0) fail(path, "a font needs a name");
    return names
      .map((name) => {
        if (typeof name !== "string" || name === "") fail(path, "a font name must be text");
        return /^[a-z-]+$/.test(name) ? name : `"${name}"`;
      })
      .join(", ");
  },
  // Checked and written by typeCss() and shadowCss(), which need the tokens they point at.
  typography: (value, path) => (isObject(value) ? "" : fail(path, "a type style is an object")),
  shadow: (value, path) => (isObject(value) ? "" : fail(path, "a shadow is an object")),
};

/** Every token by its full path, "color.text-default". Refuses a type it doesn't know. */
export function readTokens(source: JsonObject): Map<string, Token> {
  const tokens = new Map<string, Token>();
  const walk = (node: JsonObject, path: string, inherited: string | undefined) => {
    const type = node.$type ?? inherited;
    if (type !== undefined && (typeof type !== "string" || !Object.hasOwn(TYPES, type))) fail(path || "(top)", `unknown token type ${JSON.stringify(type)}`);
    if (node.$value !== undefined) {
      if (type === undefined) fail(path, "has no $type, and neither does any group above it");
      const extensions = node.$extensions ?? {};
      if (!isObject(extensions)) fail(path, "$extensions must be an object");
      tokens.set(path, { path, type, value: node.$value, extensions });
      return;
    }
    const children = Object.entries(node).filter(([name]) => !name.startsWith("$"));
    if (children.length === 0) fail(path || "(top)", "has no $value and nothing inside it");
    for (const [name, child] of children) {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) fail(path || "(top)", `bad name ${JSON.stringify(name)}`);
      if (!isObject(child)) fail(`${path}.${name}`, "is neither a token nor a group");
      walk(child, path === "" ? name : `${path}.${name}`, type);
    }
  };
  walk(source, "", undefined);
  return tokens;
}

const ALIAS = /^\{([^{}]+)\}$/;

/** Follows {aliases} to a real value. Refuses one that points nowhere, in a circle or at another type. */
export function resolve(tokens: Map<string, Token>, path: string, mode: Mode, seen: readonly string[] = []): Json {
  if (seen.includes(path)) fail(seen[0]!, `alias goes in a circle: ${[...seen, path].join(" > ")}`);
  const token = tokens.get(path);
  if (token === undefined) fail(seen.at(-1) ?? path, `alias {${path}} doesn't exist`);
  const value = mode === "dark" ? (token.extensions[DARK] ?? token.value) : token.value;
  const target = typeof value === "string" ? ALIAS.exec(value)?.[1] : undefined;
  if (target === undefined) return value;
  const next = tokens.get(target);
  if (next !== undefined && next.type !== token.type) fail(path, `is a ${token.type}, but {${target}} is a ${next.type}`);
  return resolve(tokens, target, mode, [...seen, path]);
}

/** A token's value as CSS, checked. */
export function cssValue(tokens: Map<string, Token>, path: string, mode: Mode): string {
  const value = resolve(tokens, path, mode);
  return TYPES[tokens.get(path)!.type]!(value, path);
}

/** Reads every token, in both themes, so nothing wrong hides in one that no rule or file uses. */
export function validate(tokens: Map<string, Token>): Map<string, Token> {
  for (const token of tokens.values()) {
    const [group, name, ...rest] = token.path.split(".");
    if (name === undefined || rest.length > 0) fail(token.path, "must be one name inside one group");
    if (!Object.hasOwn(GROUPS, group!)) fail(token.path, `unknown group ${group}`);
    if (token.type !== GROUPS[group!]) fail(token.path, `is a ${token.type}, but ${group} holds only ${GROUPS[group!]}`);
    for (const key of Object.keys(token.extensions)) {
      const allowed = (key === DARK && group === "color") || (key === EXTRA_CSS && group === "type");
      if (!allowed) fail(token.path, `unknown extension ${key}`);
    }
    if (group === "type") typeCss(tokens, token);
    else if (group === "shadow") shadowCss(tokens, token);
    else for (const mode of MODES) cssValue(tokens, token.path, mode);
  }
  return tokens;
}

/** A color as six digits. Refuses a see-through one: its contrast depends on what's behind it. */
function solid(tokens: Map<string, Token>, name: string, mode: Mode): string {
  const css = cssValue(tokens, `color.${name}`, mode);
  if (css.length !== 7) fail(`color.${name}`, `is see-through in ${mode} (${css}), so its contrast can't be checked`);
  return css;
}

// ---- Color math ------------------------------------------------------------------------------

type Triple = [number, number, number];

function channels(hex: string): Triple {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Triple;
}

function linear(hex: string): Triple {
  return channels(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as Triple;
}

/** WCAG 2.2 contrast ratio, 1 to 21. */
export function contrast(a: string, b: string): number {
  const [low, high] = [a, b]
    .map((hex) => linear(hex))
    .map(([r, g, bl]) => 0.2126 * r + 0.7152 * g + 0.0722 * bl)
    .sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** Cut, never rounded up: 6.996 must not read as 7.00. */
const ratio = (value: number) => (Math.floor(value * 100) / 100).toFixed(2);

/**
 * Machado, Oliveira and Fernandes 2009, severity 1.0
 * (inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation). Applied to linear RGB.
 */
const VISION = {
  "Red-blind": [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  "Green-blind": [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  "Blue-blind": [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
} as const;
type Vision = keyof typeof VISION;

/** CIE Lab (D65), as seen with full color vision or a simulated kind of color blindness. */
export function lab(hex: string, vision?: Vision): Triple {
  let rgb = linear(hex);
  if (vision !== undefined) {
    const [r, g, b] = rgb;
    rgb = VISION[vision].map((row) => Math.min(1, Math.max(0, row[0] * r + row[1] * g + row[2] * b))) as Triple;
  }
  const [r, g, b] = rgb;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const x = f((0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047);
  const y = f(0.2126729 * r + 0.7151522 * g + 0.072175 * b);
  const z = f((0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

/** CIEDE2000 color difference (Sharma, Wu and Dalal 2005; the test uses their data). */
export function deltaE([l1, a1, b1]: Triple, [l2, a2, b2]: Triple): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const pow7 = (c: number) => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7));
  const g = 0.5 * (1 - pow7((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2));
  const [ap1, ap2] = [(1 + g) * a1, (1 + g) * a2];
  const [c1, c2] = [Math.hypot(ap1, b1), Math.hypot(ap2, b2)];
  const hue = (a: number, b: number) => (a === 0 && b === 0 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360);
  const [h1, h2] = [hue(ap1, b1), hue(ap2, b2)];
  const gray = c1 * c2 === 0;
  let dh = gray ? 0 : h2 - h1;
  if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  let h = h1 + h2;
  if (!gray) h = Math.abs(h1 - h2) <= 180 ? h / 2 : h < 360 ? (h + 360) / 2 : (h - 360) / 2;
  const [l, c] = [(l1 + l2) / 2, (c1 + c2) / 2];
  const t = 1 - 0.17 * Math.cos(rad(h - 30)) + 0.24 * Math.cos(rad(2 * h)) + 0.32 * Math.cos(rad(3 * h + 6)) - 0.2 * Math.cos(rad(4 * h - 63));
  const dl = (l2 - l1) / (1 + (0.015 * (l - 50) ** 2) / Math.sqrt(20 + (l - 50) ** 2));
  const dc = (c2 - c1) / (1 + 0.045 * c);
  const dH = (2 * Math.sqrt(c1 * c2) * Math.sin(rad(dh / 2))) / (1 + 0.015 * c * t);
  const turn = -Math.sin(rad(60 * Math.exp(-(((h - 275) / 25) ** 2)))) * 2 * pow7(c);
  return Math.sqrt(dl ** 2 + dc ** 2 + dH ** 2 + turn * dc * dH);
}

// ---- The rules (brief.md sections 5 to 7) ------------------------------------------------------

const TEXT = 7;
const MARK = 3;

/**
 * [what sits on top, the surfaces it sits on, the least contrast allowed]. Names are color tokens.
 *
 * Some pairs are missing on purpose, because they'd fail and no screen may use them (build-notes.md):
 * text-secondary over the lake, border-focus inside a filled button or the full-width band, and
 * anything but the on-strong colors on that band. A hovered table row is a blend of bg-default and
 * bg-selected, so passing on both covers it.
 */
const PAIRS: readonly (readonly [string, readonly string[], number])[] = [
  ["text-default", ["bg-default", "bg-sunken", "bg-selected", "bg-neutral", "bg-success", "bg-warning", "bg-danger", "lake-fill", "lake-line"], TEXT],
  ["text-secondary", ["bg-default", "bg-sunken", "bg-selected", "bg-neutral"], TEXT],
  ["text-link", ["bg-default", "bg-sunken", "bg-selected", "bg-neutral", "lake-fill", "lake-line"], TEXT],
  ["text-on-primary", ["bg-primary", "bg-primary-pressed", "bg-danger-strong"], TEXT],
  ["text-on-strong", ["bg-strong"], TEXT],
  ["text-on-strong-secondary", ["bg-strong"], TEXT],
  ["text-disabled", ["bg-disabled", "bg-default"], TEXT],
  ["text-neutral", ["bg-neutral", "bg-default", "bg-sunken"], TEXT],
  ["text-success", ["bg-success", "bg-default", "bg-sunken"], TEXT],
  ["text-warning", ["bg-warning", "bg-default", "bg-sunken"], TEXT],
  ["text-danger", ["bg-danger", "bg-default", "bg-sunken", "lake-fill", "lake-line"], TEXT],
  ["border-default", ["bg-default", "bg-sunken", "bg-selected", "bg-disabled", "lake-fill", "lake-line"], MARK],
  ["border-selected", ["bg-default", "bg-sunken", "bg-selected", "lake-fill", "lake-line"], MARK],
  ["border-focus", ["bg-default", "bg-sunken", "bg-selected", "bg-neutral", "bg-disabled", "bg-success", "bg-warning", "bg-danger", "lake-fill", "lake-line"], MARK],
  ["border-focus-on-strong", ["bg-strong"], MARK],
  ["border-bar", ["bg-default", "bg-sunken"], MARK],
  ["border-divider", ["bg-default", "bg-sunken", "bg-selected"], MARK],
  ["border-on-primary", ["bg-primary", "bg-primary-pressed", "bg-danger-strong", "bg-strong"], MARK],
  ["border-success", ["bg-success", "bg-default"], MARK],
  ["border-warning", ["bg-warning", "bg-default", "bg-sunken", "bg-selected"], MARK],
  ["border-danger", ["bg-danger", "bg-default", "bg-disabled", "lake-fill", "lake-line"], MARK],
  ["border-neutral", ["bg-neutral", "bg-default", "bg-sunken", "bg-disabled"], MARK],
  ["icon-default", ["bg-default", "bg-sunken", "bg-selected"], MARK],
  ["icon-secondary", ["bg-default", "bg-sunken", "bg-selected"], MARK],
  ["icon-primary", ["bg-default", "bg-sunken", "bg-selected", "bg-disabled"], MARK],
  ["icon-on-primary", ["bg-primary", "bg-primary-pressed", "bg-danger-strong", "bg-strong"], MARK],
  ["icon-success", ["bg-success", "bg-default"], MARK],
  ["icon-warning", ["bg-warning", "bg-default"], MARK],
  ["icon-danger", ["bg-danger", "bg-default"], MARK],
  ["icon-neutral", ["bg-neutral", "bg-default"], MARK],
  ["icon-disabled", ["bg-default", "bg-disabled"], MARK],
  ["gauge-value", ["bg-default", "bg-sunken", "gauge-rest"], MARK],
  ["gauge-rest", ["bg-default", "bg-sunken"], MARK],
  ["gauge-value-on-strong", ["bg-strong", "gauge-rest-on-strong"], MARK],
  ["gauge-rest-on-strong", ["bg-strong"], MARK],
  // Fills that have no edge of their own, and the Pending chip on the member's own row.
  ["bg-primary", ["bg-default", "bg-sunken"], MARK],
  ["bg-primary-pressed", ["bg-default", "bg-sunken"], MARK],
  ["bg-danger-strong", ["bg-default"], MARK],
  ["bg-strong", ["bg-default", "bg-sunken"], MARK],
  ["bg-warning", ["bg-strong"], MARK],
];

const STATUSES = [
  ["Pending", "warning"],
  ["Verified", "success"],
  ["Rejected", "danger"],
  ["Retracted", "neutral"],
] as const;

/**
 * The primary color and a status's text color must be at least this far apart. Retracted is left
 * out: it's the neutral gray one, and this look's primary is ink (brief.md 6.1).
 */
const PRIMARY_APART = 20;
const NEUTRAL = "neutral";
/** Two status fills closer than this get a note, not a failure (brief.md 6.1). */
const CLOSE = 10;

/** Smallest text size in px at the phone's normal setting (brief.md 6.3). Everything else: 13. */
const TYPE_FLOOR: Record<string, number> = { "number-display": 40, body: 17, "body-strong": 17, "number-large": 17, button: 17, tab: 11, "tab-selected": 11, "caption-caps": 11 };

/** Sizes brief.md sets a limit for: [token, least, most, unit, section]. */
const LIMITS: readonly (readonly [string, number, number, string, string])[] = [
  ["size.control-md", 48, Infinity, "px", "6.4"],
  ["size.control-lg", 48, Infinity, "px", "6.4"],
  ["spacing.sm", 8, Infinity, "px", "6.4"],
  ["size.gauge", 2, 6, "px", "5.1"],
  ["size.frame", 8, 12, "px", "5.1"],
  ["duration.move", 150, 250, "ms", "6.6"],
];

export interface Row {
  mode: Mode;
  top: string;
  under: string;
  ratio: number;
  least: number;
}

export function contrastRows(tokens: Map<string, Token>): Row[] {
  const hex = (name: string, mode: Mode) => solid(tokens, name, mode);
  return PAIRS.flatMap(([top, unders, least]) =>
    unders.flatMap((under) => MODES.map((mode) => ({ mode, top, under, least, ratio: contrast(hex(top, mode), hex(under, mode)) }))),
  );
}

/** Everything that breaks a rule, in words. Empty when all is well. */
export function problems(tokens: Map<string, Token>): string[] {
  const out: string[] = [];
  for (const row of contrastRows(tokens)) {
    if (row.ratio < row.least) out.push(`${row.mode}: ${row.top} on ${row.under} is ${ratio(row.ratio)}:1, needs ${row.least}:1`);
  }
  for (const mode of MODES) {
    const primary = lab(solid(tokens, "bg-primary", mode));
    for (const [status, name] of STATUSES) {
      if (name === NEUTRAL) continue;
      const apart = deltaE(primary, lab(solid(tokens, `text-${name}`, mode)));
      if (apart < PRIMARY_APART) out.push(`${mode}: the primary color is ${apart.toFixed(1)} from ${status}, needs ${PRIMARY_APART}`);
    }
  }
  for (const [path, least, most, unit, section] of LIMITS) {
    const css = tokens.has(path) ? cssValue(tokens, path, "light") : "missing";
    const amount = css.endsWith(unit) ? parseFloat(css) : NaN;
    if (!(amount >= least && amount <= most)) {
      out.push(`${path} is ${css}, needs ${most === Infinity ? `${least} ${unit} or more` : `${least} to ${most} ${unit}`} (brief.md ${section})`);
    }
  }
  for (const name of Object.keys(TYPE_FLOOR)) {
    if (!tokens.has(`type.${name}`)) out.push(`type.${name} is missing`);
  }
  for (const token of tokens.values()) {
    if (token.type !== "typography") continue;
    const { sizePx, weight } = typeParts(tokens, token);
    const floor = TYPE_FLOOR[token.path.replace(/^type\./, "")] ?? 13;
    if (sizePx < floor) out.push(`${token.path} is ${sizePx} px, needs ${floor}`);
    if (weight < 400) out.push(`${token.path} has weight ${weight}, needs 400 or more`);
  }
  return out;
}

// ---- Writing the files -------------------------------------------------------------------------

/** Token groups that become variables, and the word each gets after --cf-. The palette is not one. */
const CSS_GROUPS = ["color", "spacing", "radius", "stroke", "size", "duration", "easing", "font"] as const;

const NOTE = "Made by scripts/tokens.ts from tokens.json. Don't edit it by hand.";

function typeParts(tokens: Map<string, Token>, token: Token) {
  const value = token.value;
  if (!isObject(value)) fail(token.path, "a type style is an object");
  const family = typeof value.fontFamily === "string" ? ALIAS.exec(value.fontFamily)?.[1] : undefined;
  if (family === undefined) fail(token.path, "fontFamily must point at a font token");
  if (tokens.get(family)?.type !== "fontFamily") fail(token.path, `{${family}} isn't a font token`);
  const size = TYPES.dimension!(value.fontSize ?? null, token.path);
  if (!size.endsWith("rem")) fail(token.path, "fontSize must be in rem, so it grows with the phone's text size");
  const weight = requireNumber(value.fontWeight, token.path, "fontWeight");
  if (weight < 1 || weight > 1000) fail(token.path, "fontWeight must be from 1 to 1000");
  return {
    family: `var(--cf-${family.replace(".", "-")})`,
    size,
    sizePx: parseFloat(size) * 16,
    weight,
    lineHeight: requireNumber(value.lineHeight, token.path, "lineHeight"),
    letterSpacing: TYPES.dimension!(value.letterSpacing ?? null, token.path),
  };
}

/** What a type style may add to the font itself: [property, name, value when it doesn't say, the other value]. */
const EXTRAS = [
  ["text-transform", "case", "none", "uppercase"],
  ["font-variant-numeric", "figures", "normal", "tabular-nums"],
] as const;

/**
 * A type style as variables, not as a class, so index.css keeps one .t-* class per style and
 * each look only fills in the values.
 */
function typeCss(tokens: Map<string, Token>, token: Token): string[] {
  const { family, size, weight, lineHeight, letterSpacing } = typeParts(tokens, token);
  const extra = token.extensions[EXTRA_CSS] ?? {};
  if (!isObject(extra)) fail(token.path, `${EXTRA_CSS} must be an object`);
  for (const [property, value] of Object.entries(extra)) {
    if (!EXTRAS.some(([known, , , other]) => known === property && other === value)) fail(token.path, `unknown CSS ${property}: ${String(value)}`);
  }
  const name = `--cf-${token.path.replace(".", "-")}`;
  return [
    `  ${name}: ${weight} ${size}/${lineHeight} ${family};`,
    `  ${name}-spacing: ${letterSpacing};`,
    ...EXTRAS.map(([property, word, normal]) => `  ${name}-${word}: ${String(extra[property] ?? normal)};`),
  ];
}

function shadowCss(tokens: Map<string, Token>, token: Token): string {
  const value = token.value;
  if (!isObject(value)) fail(token.path, "a shadow is an object");
  const color = typeof value.color === "string" ? ALIAS.exec(value.color)?.[1] : undefined;
  if (color === undefined || tokens.get(color)?.type !== "color" || !color.startsWith("color.")) fail(token.path, "a shadow's color must point at a color token");
  const parts = (["offsetX", "offsetY", "blur", "spread"] as const).map((key) => TYPES.dimension!(value[key] ?? null, token.path));
  return `${parts.join(" ")} var(--cf-${color.replace(".", "-")})`;
}

export function toCss(tokens: Map<string, Token>): string {
  const all = [...tokens.values()];
  const variable = (path: string) => `--cf-${path.replace(".", "-")}`;
  const light = CSS_GROUPS.flatMap((group) => all.filter((t) => t.path.startsWith(`${group}.`)).map((t) => `  ${variable(t.path)}: ${cssValue(tokens, t.path, "light")};`));
  const shadows = all.filter((t) => t.type === "shadow").map((t) => `  ${variable(t.path)}: ${shadowCss(tokens, t)};`);
  const type = all.filter((t) => t.type === "typography").flatMap((t) => typeCss(tokens, t));
  const dark = all
    .filter((t) => t.path.startsWith("color."))
    .map((t) => {
      if (t.extensions[DARK] === undefined) fail(t.path, "has no dark value");
      return `  ${variable(t.path)}: ${cssValue(tokens, t.path, "dark")};`;
    });
  const still = all.filter((t) => t.type === "duration").map((t) => `    ${variable(t.path)}: 0ms;`);
  return [
    `/* ${NOTE} */`,
    `${LOOK} {\n${[...light, ...shadows, ...type].join("\n")}\n}`,
    `${LOOK}[data-theme="dark"] {\n${dark.join("\n")}\n}`,
    `@media (prefers-reduced-motion: reduce) {\n  ${LOOK} {\n${still.join("\n")}\n  }\n}`,
  ]
    .join("\n\n")
    .concat("\n");
}

export function toContrastTable(tokens: Map<string, Token>): string {
  const rows = contrastRows(tokens);
  const line = (light: Row, dark: Row) => {
    const cell = (row: Row) => `${ratio(row.ratio)}${row.ratio < row.least ? " **fails**" : ""}`;
    return `| ${light.top} | ${light.under} | ${cell(light)} | ${cell(dark)} |`;
  };
  const table = (least: number) => {
    const picked = rows.filter((row) => row.least === least);
    const lowest = (mode: Mode) => ratio(Math.min(...picked.filter((row) => row.mode === mode).map((row) => row.ratio)));
    return [
      `Lowest: ${lowest("light")}:1 in light, ${lowest("dark")}:1 in dark.`,
      "",
      "| On top | Under it | Light | Dark |",
      "|---|---|---|---|",
      ...picked.filter((row) => row.mode === "light").map((row) => line(row, picked.find((r) => r.mode === "dark" && r.top === row.top && r.under === row.under)!)),
    ];
  };
  return [
    "# Contrast",
    "",
    `${NOTE} Ratios are WCAG 2.2, cut to two decimals and never rounded up. Names are the \`--cf-color-*\` variables.`,
    "",
    "## Text: 7:1 or more",
    "",
    ...table(TEXT),
    "",
    "## Icons, edges, focus rings, solid fills and the bump-board rule: 3:1 or more",
    "",
    ...table(MARK),
    "",
  ].join("\n");
}

export function toVisionTable(tokens: Map<string, Token>): string {
  const views: readonly (Vision | undefined)[] = [undefined, "Red-blind", "Green-blind", "Blue-blind"];
  const head = ["Full color", "Red-blind", "Green-blind", "Blue-blind"];
  const out = [
    "# Color vision",
    "",
    `${NOTE} Distances are CIEDE2000: under about 2 is hard to see, and under ${CLOSE} is marked as close. The mark is a prompt to look at the pair, not proof that ${CLOSE} is enough. The three kinds of color blindness are simulated at full strength (Machado and others, 2009).`,
    "",
    "Every status also has its own word and icon, so a close pair is a note, not a failure (`brief.md` 6.1).",
  ];
  for (const mode of MODES) {
    const fill = (name: string) => solid(tokens, `bg-${name}`, mode);
    out.push("", `## Status fills, ${mode}`, "", `| Pair | ${head.join(" | ")} |`, "|---|---|---|---|---|");
    STATUSES.forEach(([a, nameA], i) => {
      for (const [b, nameB] of STATUSES.slice(i + 1)) {
        const cells = views.map((view) => {
          const apart = deltaE(lab(fill(nameA), view), lab(fill(nameB), view));
          return `${apart.toFixed(1)}${apart < CLOSE ? " (close)" : ""}`;
        });
        out.push(`| ${a} and ${b} | ${cells.join(" | ")} |`);
      }
    });
  }
  out.push("", "## The primary color against each status's text", "", `${PRIMARY_APART} or more, so a button never looks like a status.`, "", "| Status | Light | Dark |", "|---|---|---|");
  for (const [status, name] of STATUSES) {
    const cells = MODES.map((mode) => deltaE(lab(solid(tokens, "bg-primary", mode)), lab(solid(tokens, `text-${name}`, mode))).toFixed(1));
    out.push(`| ${status}${name === NEUTRAL ? " (left out of the rule)" : ""} | ${cells.join(" | ")} |`);
  }
  out.push("", "Retracted is gray on purpose, and this look's primary is ink, so they are closer. The chip is a pale box with an edge, an icon and its word; a button is a solid block.");
  return `${out.join("\n")}\n`;
}

export const TOKEN_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "docs", "design", "tokens");

export function loadTokens(): Map<string, Token> {
  return validate(readTokens(JSON.parse(readFileSync(join(TOKEN_DIR, "tokens.json"), "utf8")) as JsonObject));
}

export function outputs(tokens: Map<string, Token>): Record<string, string> {
  return { "tokens.css": toCss(tokens), "contrast.md": toContrastTable(tokens), "cvd.md": toVisionTable(tokens) };
}

/** The color each one in an original light icon turns into in the new look (scripts/make-dark-icons.mjs). */
const ICON_TOKENS: Record<string, string> = {
  "#0B1A26": "icon-default",
  "#33434F": "icon-secondary",
  "#0A4A6B": "icon-primary",
  "#0B5530": "icon-success",
  "#6B4100": "icon-warning",
  "#871B14": "icon-danger",
  "#3D4850": "icon-neutral",
  "#5E6F7C": "border-default",
};

export function newLookIconColors(mode: Mode): IconColors {
  const tokens = loadTokens();
  const hex = (name: string) => solid(tokens, name, mode).toUpperCase();
  return {
    marks: Object.fromEntries(Object.entries(ICON_TOKENS).map(([from, name]) => [from, hex(name)])),
    onPrimary: hex("icon-on-primary"),
    surface: hex("bg-default"),
  };
}

/** The CSS goes into the app; the tables stay beside tokens.json. */
export function outputPath(name: string): string {
  return name === "tokens.css" ? join(TOKEN_DIR, "../../../web/src", name) : join(TOKEN_DIR, name);
}

function main(args: readonly string[]): number {
  const unknown = args.filter((arg) => arg !== "--check" && arg !== "--strict");
  if (unknown.length > 0) {
    console.error(`Unknown option: ${unknown.join(" ")}. Use --check, --strict or nothing.`);
    return 2;
  }
  const tokens = loadTokens();
  const broken = problems(tokens);
  for (const problem of broken) console.error(problem);
  let bad = args.includes("--strict") ? broken.length : 0;
  if (bad > 0 && !args.includes("--check")) {
    console.error("Nothing written.");
    return 1;
  }
  for (const [name, text] of Object.entries(outputs(tokens))) {
    const path = outputPath(name);
    if (!args.includes("--check")) {
      writeFileSync(path, text);
      console.log(`Wrote ${name}`);
      continue;
    }
    let current = "";
    try {
      current = readFileSync(path, "utf8");
    } catch {
      // Missing counts as out of date.
    }
    if (current !== text) {
      console.error(`${name} is out of date. Run: node scripts/tokens.ts`);
      bad += 1;
    }
  }
  return bad > 0 ? 1 : 0;
}

if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = main(process.argv.slice(2));
}
