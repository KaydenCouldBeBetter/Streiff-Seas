// Slides the leaderboard's rows to their new places; what moves, and how far, is lib/rowSlide.ts.

import { useLayoutEffect, useRef, type RefObject } from "react";
import { cssTime, rowMoves, type RowSpot } from "./rowSlide";

/** `list` holds one child per id, in the same order. */
export function useRowSlide(list: RefObject<HTMLElement | null>, ids: readonly string[]): void {
  const spots = useRef<Map<string, RowSpot>>(new Map());
  const order = ids.join(" ");
  // After every render, not only a new order: a chip that wraps moves the rows below it too.
  useLayoutEffect(() => {
    const rows = list.current ? ([...list.current.children] as HTMLElement[]) : [];
    const first = rows[0]?.offsetTop ?? 0;
    // offsetTop is where the row sits in the layout, whatever slide is still running.
    const now = new Map(order === "" ? [] : order.split(" ").map((id, index) => [id, { index, top: (rows[index]?.offsetTop ?? 0) - first }]));
    const moves = rowMoves(spots.current, now);
    spots.current = now;
    if (moves.length === 0 || !list.current) return;
    const style = getComputedStyle(list.current);
    const duration = cssTime(style.getPropertyValue("--cf-duration-move"));
    if (duration === 0) return;
    const easing = style.getPropertyValue("--cf-easing-move").trim() || "ease-out";
    for (const { id, from } of moves) {
      rows[now.get(id)!.index]?.animate([{ transform: `translateY(${from}px)` }, { transform: "none" }], { duration, easing });
    }
  });
}
