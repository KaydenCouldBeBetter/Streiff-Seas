/**
 * Reads of the same thing can overlap, and their answers can come back out of order. Each read takes
 * a turn when it starts; its answer counts only if no later one has been used and it wasn't dropped.
 */
export function inOrder() {
  let started = 0;
  let used = 0;
  return {
    start: () => ++started,
    /** True when this answer may be used; it then outdates every read that started before it. */
    use(turn: number): boolean {
      if (turn <= used) return false;
      used = turn;
      return true;
    },
    /** Every read still out is about something no longer shown. */
    drop() {
      used = started;
    },
  };
}
