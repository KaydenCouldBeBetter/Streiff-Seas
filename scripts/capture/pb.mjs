// Boots the harness's own throwaway PocketBase: the pinned binary, this repo's migrations and
// hooks, a fresh temp data directory, a port it picks itself, serving pb_public/. It never
// touches 127.0.0.1:8090 or :5173 (the owner's dev servers). The throwaway superuser exists
// only in that temp data directory (the way test/harness/pocketbase.ts makes one).

import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { onCleanup } from "./cleanup.mjs";

const execFileAsync = promisify(execFile);

export const REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const BINARY = path.join(REPO_ROOT, "pocketbase");
const FORBIDDEN_PORTS = new Set([8090, 5173]);

export function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function isHealthy(url) {
  try {
    const response = await fetch(`${url}/api/health`, { signal: AbortSignal.timeout(2000) });
    if (!response.ok) return false;
    const body = await response.json();
    return body?.code === 200;
  } catch {
    return false;
  }
}

/** The pinned version, checked against the binary so a stale ./pocketbase is never used. */
export async function assertPinnedBinary() {
  const pin = await readFile(path.join(REPO_ROOT, "POCKETBASE_VERSION"), "utf8");
  const pinned = /^POCKETBASE_VERSION=(\S+)$/m.exec(pin)?.[1];
  let reported;
  try {
    reported = (await execFileAsync(BINARY, ["--version"], { timeout: 5000 })).stdout.trim();
  } catch {
    throw new Error("No usable ./pocketbase binary. Run scripts/fetch-pb.sh.");
  }
  if (reported !== `pocketbase version ${pinned}`) {
    throw new Error(`./pocketbase reports "${reported}" but POCKETBASE_VERSION pins ${pinned}. Run scripts/fetch-pb.sh.`);
  }
  return pinned;
}

/** Starts PocketBase; resolves with { url, port, dir, token, superuser, stop }. */
export async function startPocketBase() {
  const version = await assertPinnedBinary();
  const workDir = await mkdtemp(path.join(tmpdir(), "streiff-capture-pb-"));
  onCleanup("remove PocketBase temp directory", () => rm(workDir, { recursive: true, force: true }));
  const dataDir = path.join(workDir, "pb_data");
  await mkdir(dataDir);
  const dirFlags = [
    "--dir", dataDir,
    "--migrationsDir", path.join(REPO_ROOT, "pb_migrations"),
    "--hooksDir", path.join(REPO_ROOT, "pb_hooks"),
    "--publicDir", path.join(REPO_ROOT, "pb_public"),
    "--automigrate=false",
    "--hooksWatch=false",
  ];

  const email = "capture@example.test";
  const password = randomBytes(24).toString("hex");
  try {
    await execFileAsync(BINARY, ["superuser", "upsert", ...dirFlags, "--", email, password], { timeout: 30_000 });
  } catch (error) {
    const printed = `${error.stderr ?? ""}${error.stdout ?? ""}`.replaceAll(password, "<password>").trim();
    throw new Error(`pocketbase superuser upsert failed:\n${printed}`);
  }

  let child;
  let url = "";
  let port = 0;
  let log = "";
  for (let attempt = 1; ; attempt++) {
    port = await freePort();
    if (FORBIDDEN_PORTS.has(port)) continue;
    url = `http://127.0.0.1:${port}`;
    child = spawn(BINARY, ["serve", "--http", `127.0.0.1:${port}`, ...dirFlags], { cwd: workDir, stdio: ["ignore", "pipe", "pipe"] });
    log = "";
    child.stdout.on("data", (chunk) => (log += chunk));
    child.stderr.on("data", (chunk) => (log += chunk));
    let closed = false;
    child.once("close", () => (closed = true));
    const kill = () => child.kill("SIGKILL");
    process.once("exit", kill);
    const deadline = Date.now() + 20_000;
    let listening = false;
    while (!listening) {
      if (log.includes("Server started at")) listening = true;
      else if (closed) break;
      else if (Date.now() > deadline) {
        child.kill("SIGKILL");
        throw new Error(`PocketBase was not listening after 20 s:\n${log}`);
      } else await pause(20);
    }
    if (listening) {
      while (!(await isHealthy(url))) {
        if (closed || Date.now() > deadline) throw new Error(`PocketBase did not become healthy:\n${log}`);
        await pause(50);
      }
      break;
    }
    if (!log.includes("address already in use") || attempt === 5) throw new Error(`PocketBase exited before it was listening:\n${log}`);
  }

  const stop = () =>
    new Promise((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) return resolve();
      const force = setTimeout(() => child.kill("SIGKILL"), 5000);
      child.once("exit", () => {
        clearTimeout(force);
        resolve();
      });
      child.kill("SIGTERM");
    });
  onCleanup("stop PocketBase", stop);

  const server = { url, port, dir: workDir, version, email, password, token: "" };
  const auth = await api(server, "POST", "/api/collections/_superusers/auth-with-password", { identity: email, password }, false);
  server.token = auth.token;
  return server;
}

/** One JSON call. Throws on anything but 2xx. */
export async function api(server, method, route, body, withToken = true) {
  const response = await fetch(server.url + route, {
    method,
    headers: { "Content-Type": "application/json", ...(withToken && server.token ? { Authorization: server.token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${method} ${route} answered ${response.status}: ${text.slice(0, 300)}`);
  return text ? JSON.parse(text) : null;
}
