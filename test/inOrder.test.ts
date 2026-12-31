// web/src/lib/inOrder.ts: the app reads the open tournament again and again (MemberApp), and a slow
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

  it("still uses the older answer when the newer read failed, but not the other way around", () => {
    const reads = inOrder();
    const [first, second, third] = [reads.start(), reads.start(), reads.start()];
    expect(reads.isLatest(third)).toBe(true); // it failed, and may say so
    expect(reads.use(second)).toBe(true); // an answer already on its way still counts
    expect(reads.isLatest(first)).toBe(false); // an old failure says nothing over a newer answer
  });
});
