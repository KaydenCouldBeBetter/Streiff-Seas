// web/src/lib/waitPast.ts: how an open screen notices the end of the fishing window or the deadline
// (screens.md SUB-01c, EVT-02e, EVT-02f). Fake timers; `now` is the server's clock.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nextMoment, waitPast } from "../web/src/lib/waitPast";

const START = Date.parse("2026-07-05T10:00:00Z");
const DAY = 24 * 3600_000;

beforeEach(() => {
  vi.useFakeTimers({ now: START });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("nextMoment", () => {
  it("is the earliest one still ahead; a moment itself isn't past yet", () => {
    expect(nextMoment([START + 2000, START + 1000], START)).toBe(START + 1000);
    expect(nextMoment([START, START + 1000], START)).toBe(START);
    expect(nextMoment([START, START + 1000], START + 1)).toBe(START + 1000);
  });

  it("is null when all have passed, or there are none", () => {
    expect(nextMoment([START - 1], START)).toBeNull();
    expect(nextMoment([], START)).toBeNull();
  });
});

describe("waitPast", () => {
  it("calls once, 1 ms after the moment and not on it", () => {
    const past = vi.fn();
    waitPast(START + 1000, Date.now, past);
    vi.advanceTimersByTime(1000);
    expect(past).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(past).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(DAY);
    expect(past).toHaveBeenCalledTimes(1);
  });

  it("waits out a six-week tournament, longer than one timer can hold", () => {
    const past = vi.fn();
    waitPast(START + 42 * DAY, Date.now, past);
    vi.advanceTimersByTime(42 * DAY);
    expect(past).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(past).toHaveBeenCalledTimes(1);
  });

  it("isn't early when the server's clock turns out to be behind", () => {
    let behind = 0;
    const past = vi.fn();
    waitPast(START + 1000, () => Date.now() - behind, past);
    behind = 5000;
    vi.advanceTimersByTime(1001);
    expect(past).not.toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(past).toHaveBeenCalledTimes(1);
  });

  it("notices on check() when the phone slept through its timer", () => {
    let slept = 0;
    const past = vi.fn();
    const wait = waitPast(START + 3600_000, () => Date.now() + slept, past);
    wait.check();
    expect(past).not.toHaveBeenCalled();
    slept = 2 * 3600_000;
    wait.check();
    wait.check();
    vi.advanceTimersByTime(DAY);
    expect(past).toHaveBeenCalledTimes(1);
  });

  it("does nothing more once stopped", () => {
    const past = vi.fn();
    const wait = waitPast(START + 1000, Date.now, past);
    wait.stop();
    wait.check();
    vi.advanceTimersByTime(DAY);
    expect(past).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
