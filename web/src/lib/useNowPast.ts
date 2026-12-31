import { useEffect, useReducer } from "react";
import { serverNowMs } from "./serverClock";
import { nextMoment, waitPast } from "./waitPast";

/** The server's time now, and a new render as each of these moments passes, so the screen changes by itself. */
export function useNowPast(...moments: (Date | undefined)[]): number {
  const [passed, addPassed] = useReducer((count: number) => count + 1, 0);
  const nowMs = serverNowMs();
  const next = nextMoment(
    moments.flatMap((at) => (at ? [at.getTime()] : [])),
    nowMs,
  );
  useEffect(() => {
    if (next === null) return;
    const wait = waitPast(next, serverNowMs, addPassed);
    document.addEventListener("visibilitychange", wait.check);
    return () => {
      document.removeEventListener("visibilitychange", wait.check);
      wait.stop();
    };
  }, [next, passed]);
  return nowMs;
}
