import { describe, expect, it } from "vitest";
import { gaugeFor, shownValue, tickStep } from "../web/src/lib/gauge";

// The leaderboard's gauge in the new look (docs/design/brief.md 5.1).

describe("a total as the viewer reads it", () => {
  it.each([
    ["9.46", "lb", 9.46],
    ["0.00", "lb", 0],
    ["14 lb 14.3", "oz", 14 + 14.3 / 16],
    ["0 lb 8.0", "oz", 0.5],
    ["92 1/4", "in", 92.25],
    ["3/4", "in", 0.75],
    ["57", "in", 57],
  ] as const)("%s %s is %d", (total, unit, value) => {
    expect(shownValue(total, unit)).toBeCloseTo(value, 10);
  });
});

describe("what one tick stands for", () => {
  it.each([
    // [leader, pixels, step]: the smallest round step that keeps ticks 12 px or more apart.
    [19.41, 352, 1],
    [2, 352, 0.25],
    [6, 352, 0.25],
    [9, 352, 0.5],
    [92.25, 352, 5],
    [22.36, 1100, 0.25],
    [500, 352, 25],
    [5000, 352, 25],
  ])("a leader at %d over %d px gives ticks of %d", (leader, width, step) => {
    expect(tickStep(leader, width)).toBe(step);
  });
});

describe("one angler's gauge", () => {
  it("is their total as a share of the leader's, from zero", () => {
    expect(gaugeFor("19.41", "19.41", "lb", 352)!.value).toBe(1);
    expect(gaugeFor("9.46", "18.92", "lb", 352)!.value).toBeCloseTo(0.5, 10);
    expect(gaugeFor("0.00", "19.41", "lb", 352)!.value).toBe(0);
  });

  it("puts a tick at every round pound", () => {
    expect(gaugeFor("10.00", "20.00", "lb", 352)!.tick).toBeCloseTo(1 / 20, 10);
  });

  it("is drawn from the total as shown, so equal totals draw the same", () => {
    expect(gaugeFor("13.22", "19.41", "lb", 352)).toEqual(gaugeFor("13.22", "19.41", "lb", 352));
  });

  it("isn't there before the first verified fish, or before the row has a width", () => {
    expect(gaugeFor("0.00", "0.00", "lb", 352)).toBeNull();
    expect(gaugeFor("9.46", "19.41", "lb", 0)).toBeNull();
  });
});
