"use client";

// true while Simple mode is on (the "lite" class on <html>).
// Watches the class, so components update the moment someone switches.
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => mo.disconnect();
}
const getSnapshot = () => document.documentElement.classList.contains("lite");
const getServerSnapshot = () => false;

export const useLite = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
