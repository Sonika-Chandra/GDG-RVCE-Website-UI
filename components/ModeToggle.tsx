"use client";

// Simple / Immersive switch in the footer. Simple mode keeps the same design but
// drops the expensive and moving parts (see "Simple mode" in globals.css).
// The choice is saved, so the site remembers it next time.
import { useLite } from "./useLite";

export default function ModeToggle() {
  const lite = useLite();

  function toggle() {
    const next = !lite;
    document.documentElement.classList.toggle("lite", next);
    try {
      localStorage.setItem("gdg-mode", next ? "simple" : "immersive");
    } catch {}
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={lite} className="btn btn-outline text-sm">
      <span aria-hidden="true">{lite ? "✦" : "◌"}</span>
      {lite ? "Immersive mode" : "Simple mode"}
    </button>
  );
}
