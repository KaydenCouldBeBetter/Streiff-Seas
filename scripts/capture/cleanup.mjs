// Everything the harness starts (PocketBase, the fake SMTP server, browsers, temp folders) is
// registered here and torn down in reverse order, on success, on failure and on Ctrl-C.

const tasks = [];
let running;

export function onCleanup(name, fn) {
  tasks.push({ name, fn });
}

export function runCleanup() {
  running ??= (async () => {
    for (const { name, fn } of tasks.splice(0).reverse()) {
      try {
        await fn();
      } catch (error) {
        console.error(`cleanup: ${name} failed: ${error?.message ?? error}`);
      }
    }
  })();
  return running;
}

let installed = false;
export function installSignalHandlers() {
  if (installed) return;
  installed = true;
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.once(signal, () => {
      console.error(`\ncapture: ${signal}, cleaning up`);
      runCleanup().finally(() => process.exit(130));
    });
  }
}
