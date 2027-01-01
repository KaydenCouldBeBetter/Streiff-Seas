// A try-out page for the visual refresh: the app's own Submit a catch screens with a pretend club
// behind them, so Kayden can hold them outdoors on a phone without a server or an account
// (docs/design/brief.md section 9.3, the sun test). `node scripts/prototype.mjs` packs it into one
// file. It isn't part of the app: vite.config.ts builds web/index.html only.

import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { App } from "../src/App";
import { AppShell } from "../src/components/shell";
import { ActionBar, Button, LargeNavBar, SegmentedToggle, SwitchRow } from "../src/components/ui";
import type { CatchSender } from "../src/lib/catchSender";
import { enteredLengthText, lengthEntryFromQ } from "../src/lib/lengthEntry";
import type { Look } from "../src/lib/look";
import { SAMPLE_SUBMIT, createSampleSender, type SubmitTournament } from "../src/lib/sampleSubmit";
import { REFUSAL_UNEXPLAINED } from "../src/lib/submitWords";
import type { Theme } from "../src/lib/theme";
import { initTheme, setLook, setTheme, useLook, useTheme } from "../src/lib/themeStore";
import { SubmitFlow } from "../src/screens/SubmitFlow";
import "../src/index.css";
import "../src/responsive.css";
import "../src/tokens.css";
import "../src/look.css";

type Metric = SubmitTournament["metric"];

const TOURNAMENTS: Record<Metric, SubmitTournament> = {
  weight: SAMPLE_SUBMIT,
  length: { ...SAMPLE_SUBMIT, metric: "length", codeWord: null, species: [{ id: "sample-walleye", name: "Walleye" }] },
};

/** Sends when the phone has signal; in airplane mode it comes back NOT SENT, and Retry tries again. */
const send = createSampleSender(() => !navigator.onLine);
const pretendSender: CatchSender = async (draft, onProgress) => {
  const result = await send(draft, onProgress);
  // The club stores a length rounded down to the quarter inch, so show that, as the app does.
  if (result.kind === "received" && draft.lengthQ !== undefined) {
    const value = enteredLengthText(lengthEntryFromQ(draft.lengthQ)).replace(/ in$/, "");
    return { ...result, catch: { ...result.catch, measurement: { value, unit: "in" } } };
  }
  return result;
};

const LOOKS: readonly { id: Look; label: string }[] = [
  { id: "new", label: "New look" },
  { id: "original", label: "Original" },
];
const METRICS: readonly { id: Metric; label: string }[] = [
  { id: "weight", label: "Weight" },
  { id: "length", label: "Length" },
];

// Whatever shows this page may set data-theme for its own light or dark. The switch here decides.
let picked: Theme = "light";
function pickTheme(next: Theme) {
  picked = next;
  setTheme(next);
}
new MutationObserver(() => {
  if (document.documentElement.dataset.theme !== picked) setTheme(picked);
}).observe(document.documentElement, { attributeFilter: ["data-theme"] });

function Prototype() {
  const look = useLook();
  const theme = useTheme();
  const [metric, setMetric] = useState<Metric>("weight");
  const [submitting, setSubmitting] = useState(false);
  const home = () => setSubmitting(false);

  return (
    <AppShell tab={null} name="Avery M." role="Member" onTab={home} onSubmit={() => setSubmitting(true)} onClubRules={home}>
      {submitting ? (
        <SubmitFlow tournament={TOURNAMENTS[metric]} sender={pretendSender} explainRefusal={async () => REFUSAL_UNEXPLAINED} onBack={home} onViewCatch={home} />
      ) : (
        <div className="screen">
          <LargeNavBar title="Try it out" subtitle="Submit a catch, with a pretend club behind it" />
          <div className="screen-content submit-content">
            <p className="t-body">Nothing you add here leaves your phone. To see NOT SENT, turn on airplane mode before you tap Send catch.</p>
            <h2 id="pick-look" className="t-title-section">
              Look
            </h2>
            <SegmentedToggle labelledBy="pick-look" options={LOOKS} selected={look} onSelect={setLook} />
            <SwitchRow
              id="pick-dark"
              label="Dark mode"
              detail="Try light first. It's easier to read in the sun."
              checked={theme === "dark"}
              onChange={(on) => pickTheme(on ? "dark" : "light")}
            />
            <h2 id="pick-metric" className="t-title-section">
              Tournament
            </h2>
            <SegmentedToggle labelledBy="pick-metric" options={METRICS} selected={metric} onSelect={setMetric} />
          </div>
          <ActionBar>
            <Button variant="primary" large onClick={() => setSubmitting(true)}>
              Submit a catch
            </Button>
          </ActionBar>
        </div>
      )}
    </AppShell>
  );
}

// Browsers only offer randomUUID on https pages, and this file may be opened some other way.
crypto.randomUUID ??= () => "00000000-0000-4000-8000-000000000000";

// A framed page may not be allowed to submit a form, and then Send does nothing. So the button's tap
// raises the form's submit event itself. (Enter in a field taps the button too.)
document.addEventListener("click", (event) => {
  const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button[type="submit"]') : null;
  if (!button?.form || button.disabled) return;
  event.preventDefault();
  button.form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter: button }));
});

// A framed page can't show the browser's own "Leave without sending?" box, so leaving just works.
window.confirm = () => true;
initTheme();
pickTheme("light");
// The new look is what there is to try, so it's the one the page opens in.
setLook("new");

const root = document.getElementById("root");
if (root === null) throw new Error("index.html has no #root element");
createRoot(root).render(
  <StrictMode>
    <App>
      <Prototype />
    </App>
  </StrictMode>,
);
