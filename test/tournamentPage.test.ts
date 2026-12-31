// EVT-02a and EVT-02h: joining and rejoining work at every window size. From 600 px responsive.css
// hides the bottom bar (.tab-screen-bottom), where a phone has the button, so the page needs its own.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SAMPLE_TOURNAMENT, type TournamentView } from "../web/src/lib/sampleTournament";

const nothing = () => {};

type Failed = "not-sent" | "not-accepted" | null;
type Action =
  | { kind: "submit"; onSubmit: () => void }
  | { kind: "join"; joining: boolean; failed: Failed; onJoin: () => void }
  | { kind: "rejoin"; rejoining: boolean; failed: Failed; onRejoin: () => void }
  | { kind: "closed"; title: string; message: string };
type Entry = "none" | "active" | "withdrawn";
interface Props {
  tournament: TournamentView;
  entry: Entry;
  action: Action;
  onTab: () => void;
  onMyCatches: () => void;
  onLeaderboard: () => void;
  onWithdraw: () => void;
  onClubRules: () => void;
}

// Screens use the DOM and the tests are type-checked without it (tsconfig.json), so this one is
// loaded by a path TypeScript doesn't follow, with the props it takes written out above.
const SCREEN: string = "../web/src/screens/Tournament";
const { Tournament } = (await import(SCREEN)) as { Tournament: ComponentType<Props> };

/** The page above the bottom bar, and the bar. */
function drawn(action: Action, entry: Entry) {
  const html = renderToStaticMarkup(
    createElement(Tournament, { tournament: SAMPLE_TOURNAMENT, entry, action, onTab: nothing, onMyCatches: nothing, onLeaderboard: nothing, onWithdraw: nothing, onClubRules: nothing }),
  );
  const [page = "", bar = "", ...more] = html.split('class="tab-screen-bottom"');
  expect(more).toEqual([]);
  return { page, bar };
}

describe("Join and Rejoin on the tournament page", () => {
  it("EVT-02a: Join tournament is in the page as well as in the phone's bottom bar", () => {
    const { page, bar } = drawn({ kind: "join", joining: false, failed: null, onJoin: nothing }, "none");
    expect(page).toContain("Join tournament");
    expect(bar).toContain("Join tournament");
  });

  it("EVT-02h: so is Rejoin tournament", () => {
    const { page, bar } = drawn({ kind: "rejoin", rejoining: false, failed: null, onRejoin: nothing }, "withdrawn");
    expect(page).toContain("Rejoin tournament");
    expect(bar).toContain("Rejoin tournament");
  });

  it("both say they're busy while the request is on its way", () => {
    const joining = drawn({ kind: "join", joining: true, failed: null, onJoin: nothing }, "none");
    expect([joining.page, joining.bar].map((part) => part.includes("Joining…"))).toEqual([true, true]);
    const rejoining = drawn({ kind: "rejoin", rejoining: true, failed: null, onRejoin: nothing }, "withdrawn");
    expect([rejoining.page, rejoining.bar].map((part) => part.includes("Rejoining…"))).toEqual([true, true]);
  });

  it("EVT-02d, 02j: neither shows once you're in, or when you can't rejoin", () => {
    const active = drawn({ kind: "submit", onSubmit: nothing }, "active");
    const removed = drawn({ kind: "closed", title: "Withdrawn by the organizer", message: "Entered by mistake." }, "withdrawn");
    for (const { page, bar } of [active, removed]) expect(page + bar).not.toMatch(/tournament-enter|(Join|Rejoin) tournament/);
  });

  it("shows one of the two: the page's button is hidden under 600 px, the bar from 600 px", () => {
    const css = readFileSync(join(import.meta.dirname, "../web/src/responsive.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    /** The selectors of every display: none rule inside the blocks of one media query. */
    const hiddenIn = (query: string) =>
      css
        .split("@media ")
        .filter((block) => block.startsWith(query))
        .flatMap((block) => [...block.matchAll(/([^{}]+)\{[^{}]*display: none/g)].flatMap((rule) => (rule[1] ?? "").split(",").map((selector) => selector.trim())));
    expect(hiddenIn("(max-width: 37.4375em)")).toContain(".tournament-enter");
    expect(hiddenIn("(min-width: 37.5em)")).toContain(".shell .tab-screen-bottom");
    expect(css.match(/\.tournament-enter\s*[,{]/g)).toHaveLength(1);
  });
});
