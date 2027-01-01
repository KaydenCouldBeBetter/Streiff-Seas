// The leaderboard's gauge in the new look (docs/design/brief.md §5.1): each angler's total as a
// length from zero, against the leader's. It is drawn from the total as the viewer reads it, so
// totals that read the same draw the same. Display only: places come from scoring.ts. Pure.

/** A total as shown, as a number of pounds or inches: "9.46" lb, "14 lb 14.3" oz, "92 1/4" in. */
export function shownValue(total: string, unit: string): number {
  if (unit === "oz") {
    const [pounds = "0", ounces = "0"] = total.split(" lb ");
    return Number(pounds) + Number(ounces) / 16;
  }
  return total.split(" ").reduce((sum, part) => {
    const [top, bottom = "1"] = part.split("/");
    return sum + Number(top) / Number(bottom);
  }, 0);
}

/** Round numbers of pounds or inches a tick may stand for. */
const STEPS = [0.25, 0.5, 1, 5, 10, 25] as const;
/** Ticks closer together than this turn to noise. */
const MIN_TICK_PX = 12;

/** What one tick stands for when the leader's total is drawn `width` pixels long. */
export function tickStep(leader: number, width: number): number {
  return STEPS.find((step) => (step / leader) * width >= MIN_TICK_PX) ?? STEPS[STEPS.length - 1]!;
}

export interface Gauge {
  /** The angler's total as a share of the leader's: 0 to 1. */
  value: number;
  /** One tick as a share of the leader's total. */
  tick: number;
}

/** The gauge for one row, or null before the first verified fish: there is no leader to measure against. */
export function gaugeFor(total: string, leaderTotal: string, unit: string, width: number): Gauge | null {
  const leader = shownValue(leaderTotal, unit);
  if (!(leader > 0) || !(width > 0)) return null;
  return { value: Math.min(1, shownValue(total, unit) / leader), tick: tickStep(leader, width) / leader };
}
