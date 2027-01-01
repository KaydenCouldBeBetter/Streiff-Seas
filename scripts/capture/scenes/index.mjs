// The scenes in the order they run. The first group reads the data as the seed left it; after
// it, scenes make more data through the app (as the people who would), and the order matters:
// the tournaments are created before the scenes that need them, the waits for a real deadline
// overlap with scenes that do not need it, and a tournament is closed only after its open-state
// screens were captured.

import { authScene, expiredScene } from "./auth.mjs";
import { memberScene } from "./member.mjs";
import { judgeScene } from "./judge.mjs";
import { organizerScene } from "./organizer.mjs";
import { emptyScene } from "./newcomer.mjs";
import { backupJudgeScene, finalMemberScene, finalOrganizerScene, withdrawnScene } from "./seeded.mjs";
import { averyEventsScene, sendScene } from "./events.mjs";
import { mutateScene } from "./mutate.mjs";
import { ownCatchScene, reviewScene, backupScene } from "./judge2.mjs";
import { streamScene } from "./network.mjs";
import { correctedScene, newcomerJoinedScene, newcomerScene, profileScene, rejectedScene, retractedScene } from "./people.mjs";
import { averyClosedScene, averyOverScene, blakeOverScene, caseyOverScene, organizerClosedScene, organizerJudgedScene, organizerOverScene } from "./overphase.mjs";
import { closeRefusedScene, draftScene, extendRefusedScene } from "./organizer2.mjs";

/** Run on an empty database, before the seed. */
export const preSeedScenes = [emptyScene];

export const scenes = [
  // The seed as it is.
  authScene,
  memberScene,
  judgeScene,
  organizerScene,
  finalMemberScene,
  finalOrganizerScene,
  backupJudgeScene,
  withdrawnScene,
  correctedScene,
  rejectedScene,
  retractedScene,
  profileScene,
  // Tournaments with other dates (the first scene makes them), and the 150 s wait overlaps with the deadline's wait.
  streamScene,
  averyEventsScene,
  sendScene,
  mutateScene,
  reviewScene,
  ownCatchScene,
  backupScene,
  extendRefusedScene,
  draftScene,
  // The deadline has passed.
  newcomerScene,
  averyOverScene,
  caseyOverScene,
  blakeOverScene,
  organizerOverScene,
  closeRefusedScene,
  // Closed, then judged.
  averyClosedScene,
  organizerClosedScene,
  organizerJudgedScene,
  newcomerJoinedScene,
  // Ten real minutes after the run began.
  expiredScene,
];
