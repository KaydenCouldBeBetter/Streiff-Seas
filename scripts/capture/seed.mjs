// Runs the unmodified scripts/seed-demo against the harness's PocketBase, as the script expects:
// SCOREBOARD_ETC holds an ENVIRONMENT file that says "staging", SCOREBOARD_PB_URL points at the
// harness's port, and the superuser's password goes in on stdin (the script reads it there).

import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { REPO_ROOT } from "./pb.mjs";

export async function seedDemo(server, photosDir) {
  const etc = path.join(server.dir, "etc");
  await mkdir(etc);
  await writeFile(path.join(etc, "ENVIRONMENT"), "staging\n");
  const child = spawn(path.join(REPO_ROOT, "scripts", "seed-demo"), ["--superuser", server.email, "--photos", photosDir], {
    env: { ...process.env, SCOREBOARD_ETC: etc, SCOREBOARD_PB_URL: server.url },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let output = "";
  child.stdout.on("data", (chunk) => (output += chunk));
  child.stderr.on("data", (chunk) => (output += chunk));
  child.stdin.on("error", () => {});
  child.stdin.write(`${server.password}\n`);
  child.stdin.end();
  const code = await new Promise((resolve) => child.on("close", resolve));
  if (code !== 0) throw new Error(`scripts/seed-demo failed (${code}):\n${output.replaceAll(server.password, "<password>")}`);
  return output;
}
