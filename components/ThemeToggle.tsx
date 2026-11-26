"use client";

import { useSyncExternalStore } from "react";

// Light / dark switch (required by the brief). Saves the choice in localStorage.
// The initial theme is set before paint by the script in app/layout.tsx.

// Watch the `dark` class on <html> so the button always shows the real theme.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const getSnapshot = () => document.documentElement.classList.contains("dark");
const getServerSnapshot = () => null; // theme is unknown on the server

export default function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggle() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark ?? undefined}
      aria-label="Dark mode"
      className="btn btn-outline text-sm"
    >
      <span aria-hidden="true" className="text-lg">{dark ? "☀" : "☾"}</span>
      {dark === null ? "Theme" : dark ? "Light" : "Dark"}
    </button>
  );
}
