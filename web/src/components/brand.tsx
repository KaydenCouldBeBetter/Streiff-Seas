// The new look's own art (docs/design/brief.md §5.2 and §5.3): the logo and the lakes. Neither
// shows in the original look. The shapes are files under web/public/art/, drawn through <use>, so
// a phone fetches one only when it's on screen and look.css can color it for light and dark.
//
// The lakes have no names, here or anywhere (decisions.md 2026-12-29).

/** The badge and the club's name. `compact` is the badge alone, where there is no room for words. */
export function Logo({ compact = false }: { compact?: boolean }) {
  const art = (part: string) => `/art/logo.svg#${part}`;
  return (
    <svg className={`logo${compact ? " logo-compact" : ""}`} viewBox={compact ? "0 0 56 56" : "0 0 269 56"} role="img" aria-label="Streiff Seas">
      <use className="logo-ink" href={art("badge")} />
      <use className="logo-lake" href={art("mark")} />
      <use className="logo-cut" href={art("cut")} />
      {!compact && <use className="logo-ink" href={art("name")} />}
    </svg>
  );
}

/** One of the club's lakes, as quiet lines. Decoration only: hidden from screen readers and never tappable. */
export function Lake({ lake }: { lake: 1 | 2 }) {
  const art = (part: string) => `/art/lake-${lake}.svg#${part}`;
  return (
    <svg className={`lake lake-${lake}`} viewBox={lake === 1 ? "-6 -6 751 1012" : "-6 -6 991 1012"} aria-hidden="true" focusable="false">
      <use className="lake-shore" href={art("shore")} />
      <use className="lake-depths" href={art("depths")} />
    </svg>
  );
}

/**
 * The empty space under the last thing on a screen, with a lake in it when there is room
 * (look.css). It takes only what is left over, so it never adds height or scrolling.
 */
export function LakeSpace() {
  return (
    <div className="lake-space" aria-hidden="true">
      <Lake lake={2} />
    </div>
  );
}

/** Lake 1, faint, behind the whole screen while nobody is signed in (look.css .auth-lake). */
export function AuthLake() {
  return (
    <div className="auth-lake" aria-hidden="true">
      <Lake lake={1} />
    </div>
  );
}
