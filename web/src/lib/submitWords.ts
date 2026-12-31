// What Submit a catch and the tournament page say when the fishing window has closed (screens.md
// SUB-01c, EVT-02e), and why the club refused a catch (SUB-02e). The server gives no reason, so the app reads the tournament and
// the member's entry again and works it out (decisions.md 2026-10-05 "Refusals are explained by
// reloading"). No DOM: test/submitWords.test.ts runs these, the reload against a real PocketBase.

import type PocketBase from "pocketbase";
import { formatClubTime } from "./format";
import { loadTournament, submitClosed, type LiveTournament } from "./liveTournament";

/** SUB-01c's banner once `ends_at` has passed: a fish caught after it is flagged (`after_window`); null before. */
export function windowClosedNotice(endsAt: Date, nowMs: number): { title: string; message: string } | null {
  if (nowMs <= endsAt.getTime()) return null;
  return { title: `Window closed at ${formatClubTime(endsAt)}`, message: "Any fish caught after that is flagged and doesn't count." };
}

/** EVT-02e's banner on the tournament page, for a member who can still submit: from the same moment to the deadline; null outside that. */
export function lateSubmitNotice(endsAt: Date, submitDeadline: Date, nowMs: number): { title: string; message: string } | null {
  const closed = nowMs <= submitDeadline.getTime() ? windowClosedNotice(endsAt, nowMs) : null;
  return closed && { title: closed.title, message: `You can still submit until ${formatClubTime(submitDeadline)}. Fish caught after the window closed don't count.` };
}

/** "extended by 3 h after an outage", beside the final deadline (Gap 28); null when it wasn't moved. */
export function extensionNote(deadlineExtMin: number | undefined): string | null {
  const hours = Math.round((deadlineExtMin ?? 0) / 60);
  return hours > 0 ? `extended by ${hours} h after an outage` : null;
}

/** The tournament and the entry would both take the catch, so it was something else about it. */
export const REFUSAL_UNEXPLAINED =
  "The tournament is still taking catches and you're still in it, so it may be a photo the club couldn't read. Try again with other photos, or ask the organizer.";

/** The reload got no answer, so the tournament page has to say it. */
export const REFUSAL_UNREAD =
  "The tournament page shows why: the deadline may have passed, the tournament may have closed, or your entry may have been withdrawn.";

/** Why a catch was refused, from the tournament as it is now. The same words as the Submit button's pop-up (SUB-01e). */
export function refusalReason(tournament: LiveTournament | null, nowMs: number): string {
  if (!tournament) return REFUSAL_UNREAD;
  return submitClosed("ready", tournament, nowMs)?.message ?? REFUSAL_UNEXPLAINED;
}

/** How long the reload may take before the screen stops saying it's checking. */
export const EXPLAIN_TIMEOUT_MS = 10_000;

/** Reads the tournament and the member's entry again, then says why. Never throws, and never waits past the timeout. `now` is read after the reload, which also sets the clock. */
export async function explainRefusal(pb: PocketBase, userId: string, eventId: string, now: () => number, timeoutMs = EXPLAIN_TIMEOUT_MS): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooSlow = new Promise<string>((resolve) => {
    timer = setTimeout(() => resolve(REFUSAL_UNREAD), timeoutMs);
  });
  const reload = loadTournament(pb, userId, eventId).then(
    (tournament) => refusalReason(tournament, now()),
    () => REFUSAL_UNREAD,
  );
  try {
    return await Promise.race([reload, tooSlow]);
  } finally {
    clearTimeout(timer);
  }
}
