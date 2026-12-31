/**
 * Reads of the same thing can overlap, and their answers can come back out of order. Each read takes
 * a turn when it starts, and its answer counts only if no read that started later has been used.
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
    /** True when nothing newer has been used. For a read that failed: it outdates no other answer. */
    isLatest: (turn: number) => turn > used,
  };
}
