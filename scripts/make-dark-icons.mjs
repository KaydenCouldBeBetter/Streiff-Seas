#!/usr/bin/env node
// Writes the other three sets of every web/public/icons/<name>.svg:
//   icons/dark/        Dark mode, colour map in web/src/lib/darkIcons.ts
//   icons/new/         the new look, colours from docs/design/tokens/tokens.json
//   icons/new/dark/    the new look in Dark mode
// Node 24 runs the .ts files directly. Run it after adding or recolouring an icon, or changing an
// icon token, then commit the folders; `npm test` fails if one is stale.
//   node scripts/make-dark-icons.mjs

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { darkSvg, recolorSvg } from "../web/src/lib/darkIcons.ts";
import { newLookIconColors } from "./tokens.ts";

const lightDir = join(dirname(fileURLToPath(import.meta.url)), "..", "web", "public", "icons");
const newLight = newLookIconColors("light");
const newDark = newLookIconColors("dark");
const sets = [
  ["dark", darkSvg],
  ["new", (svg, name) => recolorSvg(svg, newLight, name)],
  ["new/dark", (svg, name) => recolorSvg(svg, newDark, name)],
];

const names = readdirSync(lightDir).filter((f) => f.endsWith(".svg")).sort();
for (const [folder, recolor] of sets) {
  mkdirSync(join(lightDir, folder), { recursive: true });
  for (const name of names) {
    writeFileSync(join(lightDir, folder, name), recolor(readFileSync(join(lightDir, name), "utf8"), name));
  }
  console.log(`Wrote ${names.length} icons to web/public/icons/${folder}/`);
}
