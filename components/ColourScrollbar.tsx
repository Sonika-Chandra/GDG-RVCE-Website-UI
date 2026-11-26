"use client";

// FOUR-COLOUR SCROLLBAR (laptops and desktops only)
// Browsers don't let a page change the cursor over their own scrollbar, so the
// GDG cursor turned back into the normal arrow there. Instead, the normal
// scrollbar is hidden (see globals.css) and this one is drawn in its place:
// a glass track with a blue / red / yellow / green handle you can drag.
//
// The page still scrolls the normal way (wheel, trackpad, keys, screen readers);
// this is only the visible bar, so it's hidden from screen readers.
// On touch screens it isn't shown: phones draw their own thin scrollbar.

import { useEffect, useRef } from "react";

const PAD = 6; // gap above and below the track, px

export default function ColourScrollbar() {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; scroll: number } | null>(null);

  // Sizes we need: how tall the track and handle are, and how far the page can scroll
  const measure = () => {
    const doc = document.documentElement;
    const view = window.innerHeight;
    const full = doc.scrollHeight;
    const trackH = (track.current?.clientHeight ?? view) || view;
    const thumbH = Math.max(48, (trackH * view) / full);
    return { view, full, trackH, thumbH, maxScroll: Math.max(1, full - view) };
  };

  useEffect(() => {
    // Move the handle to match the page (no React state: just set its style, so it's cheap)
    const place = () => {
      const t = thumb.current, tr = track.current;
      if (!t || !tr) return;
      const doc = document.documentElement, view = window.innerHeight, full = doc.scrollHeight;
      const trackH = tr.clientHeight || view;
      const thumbH = Math.max(48, (trackH * view) / full);
      tr.style.display = full > view + 2 ? "block" : "none";
      t.style.height = `${thumbH}px`;
      t.style.transform = `translateY(${(window.scrollY / Math.max(1, full - view)) * (trackH - thumbH)}px)`;
    };
    let raf = 0;
    const update = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    // the page gets taller/shorter when content loads or you change page
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, []);

  // Dragging the handle
  const onThumbDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, scroll: window.scrollY };
    document.documentElement.classList.add("sb-dragging");
  };
  const onThumbMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const m = measure();
    const perPx = m.maxScroll / Math.max(1, m.trackH - m.thumbH); // page px per handle px
    window.scrollTo({ top: drag.current.scroll + (e.clientY - drag.current.y) * perPx, behavior: "instant" });
  };
  const onThumbUp = () => {
    drag.current = null;
    document.documentElement.classList.remove("sb-dragging");
  };

  // Clicking the empty track: jump one screen towards the click
  const onTrackDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const t = thumb.current;
    if (!t) return;
    const r = t.getBoundingClientRect();
    const dir = e.clientY < r.top ? -1 : 1;
    window.scrollBy({ top: dir * window.innerHeight * 0.9, behavior: "smooth" });
  };

  return (
    <div
      ref={track}
      aria-hidden="true"
      className="sb-track"
      style={{ top: PAD, bottom: PAD }}
      onPointerDown={onTrackDown}
    >
      <div
        ref={thumb}
        className="sb-thumb"
        onPointerDown={onThumbDown}
        onPointerMove={onThumbMove}
        onPointerUp={onThumbUp}
        onPointerCancel={onThumbUp}
      />
    </div>
  );
}
