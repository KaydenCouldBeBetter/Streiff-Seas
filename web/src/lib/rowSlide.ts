// A leaderboard row slides to its new place when the standings change (docs/design/brief.md §6.6).
// The time comes from the new look's tokens: the original look has none, and Reduce Motion sets it
// to 0, so in both a row just appears in its new place. It never delays a tap: only the drawing moves.
// The hook that does the sliding is lib/useRowSlide.ts.

export interface RowSpot {
  /** Its position in the list, from 0. */
  index: number;
  /** Pixels below the first row. */
  top: number;
}

/** How far each row that changed places has to slide: where it was, seen from where it is now. */
export function rowMoves(before: ReadonlyMap<string, RowSpot>, after: ReadonlyMap<string, RowSpot>): { id: string; from: number }[] {
  const moves: { id: string; from: number }[] = [];
  for (const [id, now] of after) {
    const was = before.get(id);
    // A row that only got taller or shorter neighbours didn't change places, so it doesn't slide.
    if (was && was.index !== now.index && was.top !== now.top) moves.push({ id, from: was.top - now.top });
  }
  return moves;
}

/** "200ms" or ".2s" in milliseconds; 0 when it isn't set. */
export function cssTime(value: string): number {
  const text = value.trim();
  const number = Number.parseFloat(text);
  if (!Number.isFinite(number)) return 0;
  return text.endsWith("ms") ? number : number * 1000;
}
