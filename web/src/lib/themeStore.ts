// The DOM side of the appearance choices, light or dark (theme.ts) and which look (look.ts): sets
// data-theme and data-look on <html>, which the tokens in index.css and tokens.css follow, keeps
// the browser's theme-color in step, and lets React read both. index.html runs the same first step
// inline before the first paint, so nothing flashes.

import { useSyncExternalStore } from "react";
import { DEFAULT_LOOK, LOOK_STORAGE_KEY, NEW_LOOK_THEME_COLOR, readLook, writeLook, type Look } from "./look";
import { THEME_COLOR, THEME_STORAGE_KEY, readTheme, writeTheme, type Theme } from "./theme";

function phoneStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

let theme: Theme = "light";
let look: Look = DEFAULT_LOOK;
const listeners = new Set<() => void>();

function show(next: { theme?: Theme; look?: Look }) {
  theme = next.theme ?? theme;
  look = next.look ?? look;
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.look = look;
  const colors = look === "new" ? NEW_LOOK_THEME_COLOR : THEME_COLOR;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colors[theme]);
  for (const listener of listeners) listener();
}

/** Call once before the first render. Also follows a change made in another tab of this app. */
export function initTheme() {
  show({ theme: readTheme(phoneStorage()), look: readLook(phoneStorage()) });
  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY || event.key === LOOK_STORAGE_KEY || event.key === null) {
      show({ theme: readTheme(phoneStorage()), look: readLook(phoneStorage()) });
    }
  });
}

/** Applies right away and remembers it on this phone. */
export function setTheme(next: Theme) {
  show({ theme: next });
  writeTheme(phoneStorage(), next);
}

/** Applies right away and remembers it on this phone. */
export function setLook(next: Look) {
  show({ look: next });
  writeLook(phoneStorage(), next);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, () => theme, () => "light");
}

export function useLook(): Look {
  return useSyncExternalStore(subscribe, () => look, () => DEFAULT_LOOK);
}
