// web/src/lib/inOrder.ts: an open tournament page reads the tournament again (MemberApp), and a slow
// old answer must not undo a newer one.

import { describe, expect, it } from "vitest";
import { inOrder } from "../web/src/lib/inOrder";

describe("inOrder", () => {
  it("uses answers that come back in the order they were asked", () => {
    const reads = inOrder();
    const [first, second] = [reads.start(), reads.start()];
    expect([reads.use(first), reads.use(second)]).toEqual([true, true]);
  });

  it("ignores an old answer that comes back after a newer one", () => {
    const reads = inOrder();
    const [first, second] = [reads.start(), reads.start()];
    expect([reads.use(second), reads.use(first)]).toEqual([true, false]);
  });

  it("still uses the older answer when the newer read failed", () => {
    const reads = inOrder();
    const first = reads.start();
    reads.start();
    expect(reads.use(first)).toBe(true);
  });

  it("ignores every read that was out when it was dropped, and none started later", () => {
    const reads = inOrder();
    const [first, second] = [reads.start(), reads.start()];
    reads.drop();
    const third = reads.start();
    expect([reads.use(first), reads.use(second), reads.use(third)]).toEqual([false, false, true]);
  });
});
