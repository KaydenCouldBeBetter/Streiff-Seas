// Waits for a moment on the server's clock to pass. No React or DOM: test/waitPast.test.ts runs it.

/** The longest wait setTimeout can hold (about 24 days); past it, a timer fires at once. */
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/** The first of these moments that hasn't passed at `nowMs` (a moment has passed 1 ms after it), or null. */
export function nextMoment(momentsMs: number[], nowMs: number): number | null {
  const ahead = momentsMs.filter((atMs) => nowMs <= atMs);
  return ahead.length > 0 ? Math.min(...ahead) : null;
}

export interface Wait {
  /** Reads the clock again now: a phone that slept may have held its timer back. */
  check(): void;
  stop(): void;
}

/**
 * Calls `onPast` once, when `now()` is past `atMs`. The clock is read again each time
 * the timer fires, so a wait longer than a timer can hold, or a clock put back by a newer answer
 * from the server, waits again instead of being missed or early.
 */
export function waitPast(atMs: number, now: () => number, onPast: () => void): Wait {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let over = false;
  const stop = () => {
    over = true;
    clearTimeout(timer);
  };
  const check = () => {
    if (over) return;
    clearTimeout(timer);
    const nowMs = now();
    if (nowMs > atMs) {
      stop();
      onPast();
    } else {
      timer = setTimeout(check, Math.min(atMs - nowMs + 1, MAX_TIMEOUT_MS));
    }
  };
  check();
  return { check, stop };
}
