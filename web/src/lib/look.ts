// Which look the app wears: the refresh's new one or the original (decisions.md 2026-12-29 and
// 2026-12-31, docs/design/brief.md). It works like Dark mode (theme.ts): chosen on Profile
// (PRF-01g), kept on this phone, and nothing is sent to the server. No DOM here, so tests can import
// it; the DOM side is themeStore.ts.

import type { Theme, ThemeStorage } from "./theme";

export type Look = "original" | "new";

export const LOOK_STORAGE_KEY = "cf-look";
export const DEFAULT_LOOK: Look = "new";

/** The browser's address-bar color in the new look: color.bg-default in docs/design/tokens/tokens.json. */
export const NEW_LOOK_THEME_COLOR: Record<Theme, string> = {
  light: "#ffffff",
  dark: "#0c1216",
};

function asLook(raw: unknown): Look | null {
  return raw === "new" || raw === "original" ? raw : null;
}

/** The saved choice, or the default when there is none, it's unreadable, or storage is blocked. */
export function readLook(storage: ThemeStorage | null): Look {
  try {
    return asLook(storage?.getItem(LOOK_STORAGE_KEY)) ?? DEFAULT_LOOK;
  } catch {
    return DEFAULT_LOOK;
  }
}

/** Remembers the choice; false when the phone wouldn't keep it. */
export function writeLook(storage: ThemeStorage | null, look: Look): boolean {
  try {
    if (storage === null) return false;
    storage.setItem(LOOK_STORAGE_KEY, look);
    return true;
  } catch {
    return false;
  }
}

/** The words on Profile's Look switch (PRF-01g). */
export const LOOK_COPY = {
  label: "Look",
  detail: "Changes the whole app right away, on this phone only.",
} as const;

export const LOOK_OPTIONS: readonly { id: Look; label: string }[] = [
  { id: "new", label: "New" },
  { id: "original", label: "Original" },
];
