#!/usr/bin/env node
// Packs web/prototype/ into one HTML file, with its fonts and icons inside, so it still works in
// airplane mode and can be opened on a phone from any page host.
//   node scripts/prototype.mjs <output.html>

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { build } from "vite";
import { buildDefine, buildInfo } from "../web/build-info.ts";

const out = process.argv[2];
if (out === undefined) {
  console.error("Usage: node scripts/prototype.mjs <output.html>");
  process.exit(2);
}
const web = join(dirname(fileURLToPath(import.meta.url)), "..", "web");
const icons = join(web, "public", "icons");

/** Every icon as text, by the path the app asks for. The page turns one into a data: address when it's drawn. */
function iconTexts() {
  const texts = {};
  for (const folder of ["", "dark/", "new/", "new/dark/"]) {
    for (const file of readdirSync(join(icons, folder)).filter((f) => f.endsWith(".svg"))) {
      texts[`/icons/${folder}${file}`] = readFileSync(join(icons, folder, file), "utf8");
    }
  }
  return texts;
}

/** The app's iconSrc returns a path on its own server; here it returns the icon itself. */
const inlineIcons = {
  name: "inline-icons",
  transform(code, id) {
    if (!id.endsWith("/web/src/lib/theme.ts")) return;
    const renamed = code.replace("export function iconSrc(", "function iconPath(");
    if (renamed === code) this.error("theme.ts has no iconSrc to replace");
    return `${renamed}
const ICONS = ${JSON.stringify(iconTexts())};
export function iconSrc(path, theme, look) {
  const svg = ICONS[iconPath(path, theme, look)];
  return svg === undefined ? path : "data:image/svg+xml," + encodeURIComponent(svg);
}
`;
  },
};

const result = await build({
  configFile: false,
  envDir: false,
  logLevel: "error",
  root: join(web, "prototype"),
  publicDir: false,
  plugins: [inlineIcons, react()],
  define: buildDefine(buildInfo(process.env, new Date())),
  build: { write: false, modulePreload: false, chunkSizeWarningLimit: 4000 },
});
const files = result.output;
const css = files
  .filter((f) => f.fileName.endsWith(".css"))
  .map((f) => String(f.source))
  .join("\n")
  .replace(/url\(["']?\/fonts\/([\w-]+\.woff2)["']?\)/g, (_, name) => `url(data:font/woff2;base64,${readFileSync(join(web, "public", "fonts", name)).toString("base64")})`);
const js = files.find((f) => f.type === "chunk").code.replaceAll("</script", "<\\/script");
const html = String(files.find((f) => f.fileName === "index.html").source)
  .replace(/\s*<script type="module"[^>]*><\/script>/, "")
  .replace(/\s*<link rel="stylesheet"[^>]*>/, "")
  .replace("</head>", () => `<style>${css}</style>\n</head>`)
  .replace("</body>", () => `<script type="module">${js}</script>\n</body>`);
if (/(?:src|href)="\/|url\(\/fonts/.test(html.replace(/<script[\s\S]*<\/script>/, ""))) throw new Error("the page still points at a file on a server");
writeFileSync(resolve(out), html);
console.log(`Wrote ${out}, ${Math.round(html.length / 1024)} KB`);
