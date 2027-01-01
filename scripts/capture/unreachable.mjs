// Rows the harness does not capture, and the one line on what each would need. A row listed here
// that a scene does capture is simply captured. A reachable row that is in no scene and not here
// is reported as a failure, so nothing is dropped by accident.

export const UNREACHABLE = {
  "EVT-02n": "Dropped in screens.md (v0.8): a name can't be empty, so this state does not exist.",
  "SYS-01a": "No \"No connection\" screen or copy exists in web/src (offline shows NOT SENT on the action instead); nothing to capture.",
  "SYS-02a": "No \"Not available\" screen or copy exists in web/src; a route the user may not open just shows the usual list.",
  "SYS-03a": "No \"nothing can change\" message exists in web/src; final tournaments simply offer no change controls (the final rows show those).",
  "SYS-04a": "Needs a session token PocketBase refuses: only the superuser changing the user's token key, or a moved clock, does that; both are off limits.",
  "LB-02c": "The angler page lists only pending and verified catches, for every role (web/src AnglerCatches); a judge sees rejected catches in the Judge queue instead, so the row's rejected/retracted list is not on screen.",
  "JDG-01d": "The Judge tab lists live and closed tournaments only; a final tournament has no queue screen to open (final catches are reached from the leaderboard: JDG-02h).",
  "JDG-01e": "Needs an organizer who is neither judge nor backup judge: the club has two organizers and each tournament needs both as judge and backup judge, so no such organizer exists without the superuser making one.",
  "LB-01b": "Needs the live stream to drop after it connected. The browser's offline mode leaves an open stream running (the heartbeat keeps arriving, the badge stays Live), and a refused or held request only gives the Updated badge (LB-01c). Closing the stream needs the server or a faked response.",
  "EVT-02l": "The tournament page has no judge queue link or pending count in web/src (the Judge tab is the way in); the row's additions are not on screen.",
};

/** Rows the app lets a user reach only at some widths. The other widths are not expected to capture them. */
export const RESTRICTED = {
  "SUB-01e": { widths: [1440], why: "At 1440 px the sidebar always offers Submit a catch, which opens the \"Join first\" pop-up. On a phone Submit a catch appears only for a tournament you can submit to, so the pop-up cannot be opened there." },
};
