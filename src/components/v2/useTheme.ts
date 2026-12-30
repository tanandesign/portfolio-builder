"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { Theme } from "@/lib/site";

const KEY = "v2-theme";

/**
 * The visitor's choice lives on <html data-v2-theme>, where the script in the
 * root layout puts it before the first paint. Without one, Builder's theme shows.
 * Builder's preview is a frame: it never reads or saves a choice.
 */
const page = () => document.documentElement.dataset;
const framed = () => window.self !== window.top;
const isTheme = (value: unknown): value is Theme => value === "dark" || value === "light";

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY || framed() || !isTheme(event.newValue)) return;
    page().v2Theme = event.newValue;
    onChange();
  };
  window.addEventListener(KEY, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(KEY, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** The visitor's own choice, or "" while they follow the site's default. */
export function useThemeChoice() {
  return useSyncExternalStore<Theme | "">(
    subscribe,
    () => {
      const choice = page().v2Theme;
      return isTheme(choice) ? choice : "";
    },
    () => "",
  );
}

export function setTheme(theme: Theme, fade: boolean) {
  const apply = () => {
    page().v2Theme = theme;
    window.dispatchEvent(new Event(KEY));
  };
  if (!framed()) localStorage.setItem(KEY, theme);
  if (fade && document.startViewTransition) document.startViewTransition(() => flushSync(apply));
  else apply();
}
