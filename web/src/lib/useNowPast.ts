import { useEffect, useState } from "react";
import { serverNowMs } from "./serverClock";

/** The longest wait setTimeout can hold (about 24 days). Past it, a timer fires at once. */
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/** The server's time when the screen opened, read again the moment `at` passes, so the screen changes by itself. */
export function useNowPast(at: Date): number {
  const [nowMs, setNowMs] = useState(() => serverNowMs());
  const atMs = at.getTime();
  useEffect(() => {
    const wait = atMs - serverNowMs() + 1;
    if (nowMs > atMs || wait > MAX_TIMEOUT_MS) return;
    const timer = setTimeout(() => setNowMs(Math.max(serverNowMs(), atMs + 1)), Math.max(0, wait));
    return () => clearTimeout(timer);
  }, [atMs, nowMs]);
  return nowMs;
}
