// SUB-01a Submit a catch (weight) and SUB-01b (length: Figma 45:1108), with SUB-01d (incomplete)
// as its disabled-Send state (Figma 66:5838 and 45:1184). The draft goes to SubmitFlow, which
// hands it to a CatchSender. A length is entered to the eighth inch and sent as length_q,
// rounded down to the quarter (scoring.md example 6). Once the fishing window closes, a banner says
// a later fish is flagged and doesn't count (SUB-01c), even if that happens while the form is open.

import { useState, type FormEvent } from "react";
import { ActionBar, Banner, Button, Icon, NavBar } from "../components/ui";
import { LengthInput, PhotoSlot, SpeciesPicker, WeightInput, usePhotoPicker } from "../components/catch";
import { shownClubTime } from "../lib/format";
import { useBreakpoint } from "../lib/useBreakpoint";
import { MAX_PHOTOS, missingInputs, photoSlotLabel, photoSlotName, stillNeededLine } from "../lib/catchForm";
import type { CatchDraft, PickedPhoto, SpeciesChoice } from "../lib/catchSender";
import type { SubmitTournament } from "../lib/sampleSubmit";
import { extensionNote, windowClosedNotice } from "../lib/submitWords";
import { useLook } from "../lib/themeStore";
import { useNowPast } from "../lib/useNowPast";
import { EMPTY_LENGTH, enteredLengthText, parseLength } from "../lib/lengthEntry";
import { EMPTY_WEIGHT, enteredWeightText, parseWeight } from "../lib/weightEntry";

interface Props {
  tournament: SubmitTournament;
  /** `deadline_ext_min`: the final deadline says so when an outage moved it (Gap 28). */
  deadlineExtMin?: number;
  /** Makes an object URL for a picked photo; SubmitFlow revokes them. */
  makePreview: (file: File) => string;
  onSend: (draft: Omit<CatchDraft, "clientUuid">) => void;
  onBack: () => void;
}

export function SubmitCatch({ tournament, deadlineExtMin, makePreview, onSend, onBack }: Props) {
  const { metric } = tournament;
  // From 1024 px: photos on the left, species, weight and Send on the right, so Send is always in
  // view without a sticky bar; an empty slot is a drop zone (Figma 221:1139).
  const wide = useBreakpoint() === "expanded";
  // The new look keeps amber for Pending, so this line's icon is plain there.
  const neededIcon = useLook() === "new" ? "/icons/alert-default.svg" : "/icons/alert-warning.svg";
  const [required, setRequired] = useState<readonly [PickedPhoto | null, PickedPhoto | null]>([null, null]);
  const [extras, setExtras] = useState<readonly PickedPhoto[]>([]);
  const [species, setSpecies] = useState<SpeciesChoice | null>(null);
  const [weight, setWeight] = useState(EMPTY_WEIGHT);
  const [length, setLength] = useState(EMPTY_LENGTH);

  const pick = (file: File): PickedPhoto => ({ file, previewUrl: makePreview(file) });
  const extraPicker = usePhotoPicker((file) => setExtras((current) => [...current, pick(file)]));

  const weightResult = parseWeight(weight);
  const lengthResult = parseLength(length);
  const measurement = metric === "weight" ? weightResult : lengthResult;
  const missing = missingInputs({ metric, requiredFilled: [required[0] !== null, required[1] !== null], speciesChosen: species !== null, measurement });
  const stillNeeded = stillNeededLine(missing, metric);
  const photoCount = (required[0] ? 1 : 0) + (required[1] ? 1 : 0) + extras.length;
  // Extras come after both required photos, so photos 1 and 2 keep their meaning (scoring.md §5).
  const canAddExtra = required[0] !== null && required[1] !== null && photoCount < MAX_PHOTOS;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (missing.length > 0 || !species || !required[0] || !required[1]) return;
    const photos = [required[0], required[1], ...extras];
    if (metric === "weight" && weightResult.ok) {
      onSend({ eventId: tournament.eventId, species, weightHoz: weightResult.hoz, photos, enteredMeasurement: enteredWeightText(weight) });
    }
    if (metric === "length" && lengthResult.ok) {
      onSend({ eventId: tournament.eventId, species, lengthQ: lengthResult.q, photos, enteredMeasurement: enteredLengthText(length) });
    }
  }

  function requiredSlot(index: 0 | 1) {
    const slot = index + 1;
    const photo = required[index];
    return (
      <PhotoSlot
        key={slot}
        label={photoSlotLabel(slot, metric)}
        name={photoSlotName(slot, metric)}
        dropZone={wide}
        note={photo || !(required[0] || required[1]) ? "Required" : "Required · add this to send"}
        state={
          photo
            ? { kind: "filled", previewUrl: photo.previewUrl }
            : { kind: "empty", onPick: (file) => setRequired((current) => (index === 0 ? [pick(file), current[1]] : [current[0], pick(file)])) }
        }
      />
    );
  }

  const codeWord = tournament.codeWord && (
    <div className="code-word">
      <p className="code-word-word">
        <span className="t-caption-caps code-word-label">Code word</span>
        <span className="t-number-row">{tournament.codeWord}</span>
      </p>
      <p className="t-callout code-word-help">Write it on a card. Show it in either required photo.</p>
    </div>
  );

  const photos = (
    <>
      <div className="section-heading">
        <h2 className="t-title-section">Proof photos</h2>
        <p className="t-callout t-secondary">Both required · up to 2 more</p>
      </div>

      <div className="photo-slots">
        {requiredSlot(0)}
        {requiredSlot(1)}
        {extras.map((photo, index) => (
          <PhotoSlot
            key={index + 3}
            label={photoSlotLabel(index + 3, metric)}
            name={photoSlotName(index + 3, metric)}
            note="Optional"
            state={{ kind: "filled", previewUrl: photo.previewUrl }}
          />
        ))}
      </div>

      {canAddExtra && (
        <>
          <Button variant="secondary" full={!wide} icon="/icons/plus.svg" onClick={extraPicker.open}>
            Add photo (optional)
          </Button>
          {extraPicker.input}
        </>
      )}
    </>
  );

  const speciesAndWeight = (
    <>
      <SpeciesPicker species={tournament.species} selectedId={species?.id ?? null} onSelect={setSpecies} />

      {metric === "weight" ? (
        <WeightInput id="catch-weight" value={weight} onChange={setWeight} />
      ) : (
        <LengthInput id="catch-length" value={length} onChange={setLength} />
      )}
    </>
  );

  const send = (
    <>
      <ActionBar>
        <Button variant="primary" large type="submit" disabled={stillNeeded !== null}>
          Send catch
        </Button>
      </ActionBar>
      {stillNeeded && (
        <p className="still-needed t-callout-strong" aria-live="polite">
          <Icon src={neededIcon} size={20} />
          <span>{stillNeeded}</span>
        </p>
      )}
    </>
  );

  const nowMs = useNowPast([tournament.endsAt]);
  const closed = windowClosedNotice(tournament.endsAt, nowMs);
  const extended = extensionNote(deadlineExtMin);
  const dates = (
    <>
      {closed && (
        <Banner tone="warning" title={closed.title}>
          {closed.message}
        </Banner>
      )}
      <p className="t-footnote t-secondary">
        Fishing until {shownClubTime(tournament.endsAt)} · submit by {shownClubTime(tournament.submitDeadline)}
        {extended && ` (${extended})`}
      </p>
    </>
  );

  if (wide) {
    return (
      <form className="screen screen-wide" onSubmit={submit} noValidate>
        <NavBar title="Submit a catch" backLabel="Tournament" backName="Back to Tournament" onBack={onBack} />
        <div className="screen-content submit-content submit-columns">
          <div className="submit-columns-head">
            {dates}
            {codeWord}
          </div>
          <div className="submit-columns-photos">{photos}</div>
          <div className="submit-columns-form">
            {speciesAndWeight}
            <div className="submit-columns-send">{send}</div>
          </div>
        </div>
      </form>
    );
  }

  return (
    <form className="screen" onSubmit={submit} noValidate>
      <NavBar title="Submit a catch" backLabel="Tournament" backName="Back to Tournament" onBack={onBack} />
      <div className="screen-content submit-content">
        {dates}
        {codeWord}
        {photos}
        {speciesAndWeight}
      </div>

      <div className="submit-bottom">
        {stillNeeded && (
          <p className="still-needed t-callout-strong" aria-live="polite">
            <Icon src={neededIcon} size={20} />
            <span>{stillNeeded}</span>
          </p>
        )}
        <ActionBar>
          <Button variant="primary" large type="submit" disabled={stillNeeded !== null}>
            Send catch
          </Button>
        </ActionBar>
      </div>
    </form>
  );
}
