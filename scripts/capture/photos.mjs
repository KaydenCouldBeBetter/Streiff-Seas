// The demo photo pool: flat shapes on a flat color, each plainly labelled "DEMO PHOTO", rendered
// from HTML by the browser and saved as JPEG. Nothing here is a photograph, and no real photo is
// ever used. scripts/seed-demo gives every catch two photos in turn from the sorted pool, so an
// even count with the names below makes photo 1 always "holding the fish" and photo 2 always
// "on the scale", which is what the app says they are.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const PAIRS = [
  { bg: "#cfe3d4", fish: "#2f6b4f" },
  { bg: "#d6dff0", fish: "#35507f" },
  { bg: "#efe0c8", fish: "#8a5a2b" },
  { bg: "#e3d3ea", fish: "#6b3f7f" },
];

const holding = ({ bg, fish }, n) => `
<body style="margin:0;width:1200px;height:900px;background:${bg};font:700 44px sans-serif;color:#1c1c1c;position:relative;overflow:hidden">
  <div style="position:absolute;left:60px;top:50px">DEMO PHOTO ${n}: holding the fish</div>
  <div style="position:absolute;left:300px;top:380px;width:600px;height:200px;border-radius:100px;background:${fish}"></div>
  <div style="position:absolute;left:830px;top:410px;width:0;height:0;border-left:140px solid ${fish};border-top:70px solid transparent;border-bottom:70px solid transparent"></div>
  <div style="position:absolute;left:380px;top:440px;width:40px;height:40px;border-radius:20px;background:#fff"></div>
  <div style="position:absolute;left:120px;top:520px;width:260px;height:70px;border-radius:35px;background:#3a3a3a"></div>
  <div style="position:absolute;left:60px;bottom:50px;font-size:30px;font-weight:400">Synthetic picture made by the screenshot harness</div>
</body>`;

const scale = ({ bg, fish }, n) => `
<body style="margin:0;width:1200px;height:900px;background:${bg};font:700 44px sans-serif;color:#1c1c1c;position:relative;overflow:hidden">
  <div style="position:absolute;left:60px;top:50px">DEMO PHOTO ${n}: on the scale</div>
  <div style="position:absolute;left:250px;top:300px;width:700px;height:420px;border-radius:30px;background:#4a4a4a"></div>
  <div style="position:absolute;left:320px;top:350px;width:560px;height:120px;border-radius:12px;background:#d9e6d0;color:#1c1c1c;font-size:80px;line-height:120px;text-align:center">0.00 lb</div>
  <div style="position:absolute;left:380px;top:520px;width:440px;height:130px;border-radius:65px;background:${fish}"></div>
  <div style="position:absolute;left:60px;bottom:50px;font-size:30px;font-weight:400">Synthetic picture made by the screenshot harness</div>
</body>`;

/** Writes eight JPEGs into dir (four holding/scale pairs) and returns their paths. */
export async function makePhotoPool(browser, dir) {
  await mkdir(dir, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const files = [];
  for (const [i, pair] of PAIRS.entries()) {
    for (const [kind, html] of [["holding", holding(pair, i + 1)], ["scale", scale(pair, i + 1)]]) {
      await page.setContent(html);
      const bytes = await page.screenshot({ type: "jpeg", quality: 82 });
      const file = path.join(dir, `pair${i + 1}-${kind}.jpg`);
      await writeFile(file, bytes);
      files.push(file);
    }
  }
  await context.close();
  return files;
}
