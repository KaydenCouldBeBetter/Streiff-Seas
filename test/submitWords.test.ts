// What Submit a catch and the tournament page say after the fishing window (screens.md SUB-01c,
// EVT-02e), and why the club refused a catch (SUB-02e; decisions.md 2026-10-05 "Refusals are explained by reloading"). The wording is
// pure; the reload runs against a real PocketBase with the docs/security.md world.

import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import PocketBase from "pocketbase";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { submitClosed, type EntryState, type LiveTournament, type TournamentStatus } from "../web/src/lib/liveTournament";
import { REFUSAL_UNEXPLAINED, REFUSAL_UNREAD, explainRefusal, extensionNote, lateSubmitNotice, refusalReason, windowClosedNotice } from "../web/src/lib/submitWords";
import { usePocketBase } from "./harness/pocketbase";
import { actAs, createFixtureUsers, type FixtureName, type FixtureUsers } from "./harness/users";
import { seedWorld, type EventKey, type World } from "./harness/world";

const STARTS = new Date("2026-07-05T10:00:00Z");
const ENDS = new Date("2026-08-16T00:00:00Z");
const DEADLINE = new Date("2026-08-17T00:00:00Z");
/** After the window, before the deadline: a send is still taken. */
const LATE = ENDS.getTime() + 60_000;

function tournament(status: TournamentStatus, entry: EntryState = { kind: "active", id: "en" }): LiveTournament {
  return {
    status,
    startsAt: STARTS,
    entry,
    bestN: 5,
    rulesLine: "",
    submit: { eventId: "ev", name: "Summer Bass", endsAt: ENDS, submitDeadline: DEADLINE } as LiveTournament["submit"],
  };
}

describe("windowClosedNotice (SUB-01c)", () => {
  it("says nothing up to and including the closing moment, when a catch still counts", () => {
    expect(windowClosedNotice(ENDS, ENDS.getTime() - 1)).toBeNull();
    expect(windowClosedNotice(ENDS, ENDS.getTime())).toBeNull();
  });

  it("gives the closing time, club time, and what happens to a later fish", () => {
    expect(windowClosedNotice(ENDS, ENDS.getTime() + 1)).toEqual({
      title: "Window closed at Sat, Aug 15, 8:00 PM",
      message: "Any fish caught after that is flagged and doesn't count.",
    });
  });
});

describe("lateSubmitNotice (EVT-02e)", () => {
  it("says nothing until the window has closed", () => {
    expect(lateSubmitNotice(ENDS, DEADLINE, ENDS.getTime())).toBeNull();
  });

  it("goes at the deadline: up to and including it a catch is taken, after it none is", () => {
    expect(lateSubmitNotice(ENDS, DEADLINE, DEADLINE.getTime())).not.toBeNull();
    expect(lateSubmitNotice(ENDS, DEADLINE, DEADLINE.getTime() + 1)).toBeNull();
  });

  it("gives the closing time, how long submitting stays open, and what a later fish is worth", () => {
    expect(lateSubmitNotice(ENDS, DEADLINE, LATE)).toEqual({
      title: "Window closed at Sat, Aug 15, 8:00 PM",
      message: "You can still submit until Sun, Aug 16, 8:00 PM. Fish caught after the window closed don't count.",
    });
  });
});

describe("extensionNote (Gap 28)", () => {
  it("names the hours an outage added to the final deadline", () => {
    expect(extensionNote(180)).toBe("extended by 3 h after an outage");
  });

  it("is null when the deadline wasn't moved", () => {
    expect(extensionNote(0)).toBeNull();
    expect(extensionNote(undefined)).toBeNull();
  });
});

describe("refusalReason (SUB-02e)", () => {
  const cases: [string, LiveTournament, number, RegExp][] = [
    ["the deadline passed", tournament("live"), DEADLINE.getTime() + 1, /^The submit deadline for Summer Bass passed Sun, Aug 16, 8:00 PM\.$/],
    ["the tournament closed", tournament("closed"), LATE, /^Summer Bass is closed and takes no more catches/],
    ["the tournament is final", tournament("final"), LATE, /^Summer Bass is final/],
    ["they withdrew", tournament("live", { kind: "withdrawn", id: "en", bySelf: true, reason: "" }), LATE, /^You withdrew from Summer Bass/],
    ["the deadline passed, once they can't rejoin", tournament("live", { kind: "withdrawn", id: "en", bySelf: true, reason: "" }), DEADLINE.getTime() + 1, /^The submit deadline for Summer Bass passed/],
    ["an organizer withdrew them", tournament("live", { kind: "withdrawn", id: "en", bySelf: false, reason: "" }), LATE, /^An organizer withdrew your entry/],
  ];

  it.each(cases)("says %s, in the Submit pop-up's words", (_why, now, at, words) => {
    const reason = refusalReason(now, at);
    expect(reason).toMatch(words);
    expect(reason).toBe(submitClosed("ready", now, at)?.message);
  });

  it("blames neither the tournament nor the entry when both would take the catch", () => {
    expect(refusalReason(tournament("live"), LATE)).toBe(REFUSAL_UNEXPLAINED);
  });

  it("points at the tournament page when there was nothing to read", () => {
    expect(refusalReason(null, LATE)).toBe(REFUSAL_UNREAD);
  });
});

describe("explainRefusal against a real PocketBase", () => {
  const pocketbase = usePocketBase();
  let users: FixtureUsers;
  let world: World;
  /** Accepts the request and never answers, like a phone that lost its signal. */
  let silent: Server;

  beforeAll(async () => {
    users = await createFixtureUsers(pocketbase());
    world = await seedWorld(pocketbase(), users);
    silent = createServer(() => {});
    await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
  });

  afterAll(async () => {
    silent.closeAllConnections();
    await new Promise((resolve) => silent.close(resolve));
  });

  async function why(who: FixtureName, event: EventKey, now: () => number = Date.now): Promise<string> {
    return explainRefusal(await actAs(pocketbase(), users[who]), users[who].id, world.events[event].id, now);
  }

  it("reads a withdrawn entry", async () => {
    expect(await why("W", "E1")).toBe("An organizer withdrew your entry from E1 Spring Bass, so it takes no catches from you. Ask them if that's a mistake.");
  });

  it("reads a tournament that closed or was made final", async () => {
    expect(await why("K", "EC")).toMatch(/^EC Closed is closed and takes no more catches/);
    expect(await why("K", "EF")).toMatch(/^EF Final is final/);
  });

  it("reads the deadline as it is now, not as it was when the form opened", async () => {
    const before = Date.parse(String(world.events.E1.submit_deadline).replace(" ", "T"));
    const moved = new Date(before + 2 * 3600_000);
    expect(await why("M", "E1", () => before + 1000)).toMatch(/^The submit deadline for E1 Spring Bass passed/);
    await pocketbase().superuser.collection("events").update(world.events.E1.id, { deadline_ext_min: 120, submit_deadline: moved.toISOString() });
    expect(await why("M", "E1", () => before + 1000)).toBe(REFUSAL_UNEXPLAINED);
    expect(await why("M", "E1", () => moved.getTime() + 1000)).toMatch(/^The submit deadline for E1 Spring Bass passed/);
  });

  it("falls back to the tournament page when the tournament can't be read", async () => {
    const pb = await actAs(pocketbase(), users.M);
    expect(await explainRefusal(pb, users.M.id, "missingmissing1", Date.now)).toBe(REFUSAL_UNREAD);
    expect(await explainRefusal(new PocketBase("http://127.0.0.1:9"), users.M.id, world.events.E1.id, Date.now)).toBe(REFUSAL_UNREAD);
  });

  it("stops waiting for an answer that never comes", async () => {
    const pb = new PocketBase(`http://127.0.0.1:${(silent.address() as AddressInfo).port}`);
    expect(await explainRefusal(pb, users.M.id, world.events.E1.id, Date.now, 50)).toBe(REFUSAL_UNREAD);
  });
});
