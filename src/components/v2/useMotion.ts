"use client";

import { useSyncExternalStore } from "react";

const KEY = "v2-motion";

function subscribe(onChange: () => void) {
  window.addEventListener(KEY, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(KEY, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Motion is on by default even when the OS asks for reduced motion, matching
 * midu.design. Visitors can switch it off from the menu.
 */
export function useMotion() {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) !== "off",
    () => true,
  );
}

export function setMotion(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  window.dispatchEvent(new Event(KEY));
}
