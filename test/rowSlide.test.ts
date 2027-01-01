// A leaderboard row slides to its new place (docs/design/brief.md §6.6): which rows move, and how far.

import { describe, expect, it } from "vitest";
import { cssTime, rowMoves, type RowSpot } from "../web/src/lib/rowSlide";

const board = (...rows: [id: string, top: number][]) => new Map<string, RowSpot>(rows.map(([id, top], index) => [id, { index, top }]));

describe("rowMoves", () => {
  it("slides two rows that swap places, each from where it was", () => {
    expect(rowMoves(board(["a", 0], ["b", 80], ["c", 160]), board(["b", 0], ["a", 80], ["c", 160]))).toEqual([
      { id: "b", from: 80 },
      { id: "a", from: -80 },
    ]);
  });

  it("moves nothing the first time the board shows", () => {
    expect(rowMoves(new Map(), board(["a", 0], ["b", 80]))).toEqual([]);
  });

  it("doesn't slide a row that keeps its place under a taller neighbour", () => {
    expect(rowMoves(board(["a", 0], ["b", 80]), board(["a", 0], ["b", 104]))).toEqual([]);
  });

  it("lets a new angler appear and slides only the rows below", () => {
    expect(rowMoves(board(["a", 0], ["b", 80]), board(["a", 0], ["new", 80], ["b", 160]))).toEqual([{ id: "b", from: -80 }]);
  });
});

describe("cssTime", () => {
  it("reads milliseconds and seconds", () => {
    expect([cssTime(" 200ms"), cssTime(".2s"), cssTime("0ms"), cssTime("0s")]).toEqual([200, 200, 0, 0]);
  });

  it("is 0 when the look sets no time", () => {
    expect(cssTime("")).toBe(0);
  });
});
