// The row IDs of docs/screens.md section 2, in the order the file lists them. The harness reads
// them from the file on every run, so a row added or dropped there shows up in coverage.md.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { REPO_ROOT } from "./pb.mjs";

export async function readRows() {
  const text = await readFile(path.join(REPO_ROOT, "docs", "screens.md"), "utf8");
  const lines = text.split("\n");
  const start = lines.findIndex((line) => /^## 2\. /.test(line));
  const end = lines.findIndex((line, i) => i > start && /^## 3\. /.test(line));
  if (start < 0 || end < 0) throw new Error("docs/screens.md: section 2 not found");
  const rows = [];
  for (const line of lines.slice(start, end)) {
    const match = line.match(/^\|\s*([A-Z]{2,5}-\d{2}[a-z]?)\s*\|\s*(.*?)\s*\|/);
    if (!match) continue;
    rows.push({ id: match[1], screen: match[2].replace(/~~/g, "").trim(), dropped: /dropped/i.test(match[2]) });
  }
  if (rows.length < 100) throw new Error(`docs/screens.md: only ${rows.length} rows found in section 2`);
  return rows;
}
