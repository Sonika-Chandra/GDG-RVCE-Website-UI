"use client";

// HEXAGONAL GLASS DRUM (Events page)
// A six-sided glass cylinder, like a lava lamp turned on its side. Each face shows
// one upcoming event, with glossy bubbles rising through coloured liquid inside it.
// It turns on its own every few seconds (auto-rotate, which you can switch off),
// and you can turn it with the buttons, the dots, the arrow keys, or by swiping
// on a phone. The search box above it turns it to the first matching event
// (EventsExplorer calls goTo through the `control` ref).
//
// Laptop: the drum lies flat and turns up/down around the X axis.
// Phone:  the drum stands upright and turns left/right around the Y axis,
//         so each face is tall enough for all the details.
//
// It works with any number of events (N faces): 6 upcoming = a hexagon,
// 3 past = a triangle. STEP = 360 / N degrees between faces.
// The geometry: in a regular hexagon whose sides are SIDE long, the flat faces
// are SIDE * √3 / 2 from the centre (the "apothem"; for N sides it's
// SIDE / (2 tan(180°/N))). Each face is turned 60° (STEP) more
// than the last and pushed out by the apothem. Chrome collars at both ends are a
// slightly bigger hexagon built the same way, so the shape reads as a hexagon.
//
// Lighting: light comes from above (laptop) or the left (phone). Each face gets
// a light or dark overlay depending on which way it's facing right now.

import Link from "next/link";
import { type Ref, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import { useLite } from "./useLite";
import { bubbleBg, dateParts, type EventType, type GdgEvent, typeStyle } from "@/data/events";

const BALL: Record<EventType, string> = {
  Workshop: "b-yellow", Talk: "b-blue", Meetup: "b-blue", Hackathon: "b-red", "Study jam": "b-green",
};
const RGB: Record<EventType, [number, number, number]> = {
  Workshop: [251, 188, 4], Talk: [66, 133, 244], Meetup: [66, 133, 244], Hackathon: [234, 67, 53], "Study jam": [52, 168, 83],
};

// Lava-lamp bubbles inside each face: size, left position (%), delay, speed (fixed so server and browser match)
const LAVA = [
  { s: 34, x: 6, d: 0, t: 9 }, { s: 18, x: 17, d: 4, t: 7 }, { s: 46, x: 31, d: 2, t: 11 },
  { s: 14, x: 44, d: 6, t: 6 }, { s: 26, x: 57, d: 1, t: 8 }, { s: 52, x: 70, d: 5, t: 12 },
  { s: 16, x: 82, d: 3, t: 7 }, { s: 30, x: 90, d: 7, t: 10 },
];

const SPIN_MS = 850;
const EASE = "cubic-bezier(.22,.9,.28,1)"; // quick start, gentle stop, no wobble

// true when the screen is phone-sized (narrower than Tailwind's sm: breakpoint)
const PHONE_QUERY = "(max-width: 639px)";
function subscribePhone(cb: () => void) {
  const m = window.matchMedia(PHONE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const usePhone = () =>
  useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);

// true when the visitor has asked their device for less motion
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";
function subscribeReduce(cb: () => void) {
  const m = window.matchMedia(REDUCE_QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
const useReducedMotion = () =>
  useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE_QUERY).matches, () => false);

const AUTO_MS = 3800; // auto-rotate: time each event stays at the front

// What the parent can do to the drum (used by the search box)
export type DrumControl = { goTo: (i: number) => void };

// Which way a face points right now, as an angle from straight at you (-180..180)
const facing = (faceDeg: number, drumDeg: number) => ((((faceDeg + drumDeg) % 360) + 540) % 360) - 180;

// Light / dark overlay for a face. A positive angle means turned towards the light.
function shade(rel: number) {
  const rad = (rel * Math.PI) / 180;
  const away = 1 - Math.cos(rad); // 0 when facing you, 2 when facing away
  const side = Math.sin(rad);
  return {
    dark: Math.min(0.55, away * 0.22 + Math.max(0, -side) * 0.25),
    light: Math.max(0, side) * 0.35 * (1 - away / 2),
  };
}

type Props = {
  events: GdgEvent[];
  control?: Ref<DrumControl>; // lets EventsExplorer turn the drum to a search match
  holdAuto?: boolean; // true while someone is searching or filtering: auto-rotate waits
  initial?: number; // which face starts at the front
  onChange?: (i: number) => void; // tells EventsExplorer which event is at the front
};

export default function HexDrum({ events, control, holdAuto = false, initial = 0, onChange }: Props) {
  const faces = events.slice(0, 6);
  const N = Math.max(1, faces.length);
  const STEP = 360 / N;
  const [idx, setIdx] = useState(initial);
  const [angle, setAngle] = useState(-initial * STEP);

  // Let the page know which event is at the front (it shows the big card below)
  useEffect(() => { onChange?.(idx); }, [idx, onChange]);
  const [autoPick, setAuto] = useState<boolean | null>(null); // the auto-rotate switch (null = not touched yet)
  const [resting, setResting] = useState(false); // true for 10 s after someone turns the drum by hand
  const restTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phone = usePhone();
  const reduce = useReducedMotion();
  const lite = useLite(); // Simple mode: no auto-rotate unless switched on
  const auto = autoPick ?? !lite;
  const startPos = useRef<number | null>(null);

  const turn = (step: number) => {
    // a manual turn pauses auto-rotate for 10 seconds, then it carries on
    setResting(true);
    if (restTimer.current) clearTimeout(restTimer.current);
    restTimer.current = setTimeout(() => setResting(false), 10000);
    setAngle((a) => a - step * STEP);
    setIdx((i) => (((i + step) % N) + N) % N);
  };
  const goTo = (i: number) => {
    let step = (((i - idx) % N) + N) % N;
    if (step > N / 2) step -= N; // turn the short way round
    turn(step);
  };

  useImperativeHandle(control, () => ({ goTo }));

  // AUTO-ROTATE: turn to the next event every AUTO_MS, but wait for 10 s after
  // someone turns it by hand, while someone is searching, or when the device
  // asks for reduced motion.
  const rotating = auto && !resting && !holdAuto && !reduce;
  useEffect(() => {
    if (!rotating) return;
    const t = setInterval(() => {
      setAngle((a) => a - STEP);
      setIdx((i) => (i + 1) % N);
    }, AUTO_MS);
    return () => clearInterval(t);
  }, [rotating, N, STEP]);

  if (faces.length === 0) return null;
  const shown = faces[idx];

  // ----- sizes -----
  // Laptop: faces are SIDE tall and fill the width. Phone: faces are SIDE wide and TALL high.
  const SIDE = phone ? 190 : 150;
  const TALL = 330;
  const A = N >= 3 ? SIDE / (2 * Math.tan(Math.PI / N)) : 1; // apothem (SIDE·√3/2 for a hexagon)
  const COLLAR = 1.12; // collars are 12% bigger than the drum
  const rot = phone ? "rotateY" : "rotateX";
  // flips the angle so "positive" always means "turned towards the light"
  const lightSign = phone ? -1 : 1;

  // Swipe (phone: sideways, laptop touchscreen: up/down) to spin
  const axisOf = (t: { clientX: number; clientY: number }) => (phone ? t.clientX : t.clientY);
  const onTouchStart = (e: React.TouchEvent) => { startPos.current = axisOf(e.touches[0]); };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (startPos.current === null) return;
    const d = axisOf(e.changedTouches[0]) - startPos.current;
    startPos.current = null;
    if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const next = phone ? "ArrowRight" : "ArrowDown";
    const prev = phone ? "ArrowLeft" : "ArrowUp";
    if (e.key === next) { e.preventDefault(); turn(1); }
    if (e.key === prev) { e.preventDefault(); turn(-1); }
  };

  const chrome = (deg: number) =>
    `linear-gradient(${deg}deg, #8a9097, #e9ecef 22%, #ffffff 34%, #b9bec4 55%, #f1f3f5 78%, #7d838a)`;

  const lightLayer = (dark: number, light: number) => ({
    background: `rgba(20,24,33,${dark})`,
    boxShadow: `inset 0 0 0 999px rgba(255,255,255,${light})`,
    transition: `background ${SPIN_MS}ms ${EASE}, box-shadow ${SPIN_MS}ms ${EASE}`,
  });

  // One face of glass with liquid, bubbles and (on the front) the event details
  const face = (e: GdgEvent, i: number) => {
    const t = typeStyle[e.type];
    const d = dateParts(e.start);
    const front = i === idx;
    const rgb = RGB[e.type].join(",");
    const { dark, light } = shade(facing(i * STEP, angle) * lightSign);
    return (
      <div
        key={e.slug}
        aria-hidden={!front}
        className="hex-face drum-glass absolute inset-0 overflow-hidden"
        style={{
          transform: `${rot}(${i * STEP}deg) translateZ(${A}px)`,
          ["--tt" as string]: t.text,
          ["--tl" as string]: t.light,
          // clear glass on top, coloured liquid at the bottom (glass colours change in dark mode, see globals.css)
          background: `linear-gradient(180deg, var(--g1), var(--g2) 42%, rgba(${rgb},.3) 74%, rgba(${rgb},.52))`,
          // bright glass edges where faces meet
          boxShadow: phone
            ? `inset 2px 0 0 rgba(255,255,255,.95), inset -2px 0 0 rgba(255,255,255,.75), inset 0 0 0 1px rgba(${rgb},.3)`
            : `inset 0 2px 0 rgba(255,255,255,.95), inset 0 -2px 0 rgba(255,255,255,.75), inset 0 0 0 1px rgba(${rgb},.3)`,
        }}
      >
        {/* lava-lamp bubbles rising through the liquid */}
        {LAVA.map((b, k) => {
          const size = b.s * (phone ? 0.8 : 1);
          return (
            <span
              key={k}
              aria-hidden="true"
              className={`ball lava ${BALL[e.type]}`}
              style={{
                width: size, height: size, left: `${b.x}%`, bottom: -size,
                animationDelay: `-${b.d}s`, animationDuration: `${b.t}s`,
                ["--rise" as string]: `-${(phone ? TALL : SIDE) + size * 2}px`,
              }}
            />
          );
        })}
        {/* a soft streak of reflected light */}
        <span
          aria-hidden="true"
          className={phone ? "absolute inset-y-4 right-2 w-2 rounded-full" : "absolute inset-x-6 top-2.5 h-2.5 rounded-full"}
          style={{ background: `linear-gradient(${phone ? 180 : 90}deg, rgba(255,255,255,0), rgba(255,255,255,.9), rgba(255,255,255,0))` }}
        />

        {/* event details: only shown on the front face */}
        <div
          className={phone ? "relative flex h-full flex-col pb-4 pl-4 pr-5 pt-5 text-(--dt)" : "relative flex h-full items-center gap-5 px-8 text-(--dt)"}
          style={{
            opacity: front ? 1 : 0,
            transition: `opacity ${front ? 350 : 180}ms ease ${front ? SPIN_MS * 0.55 : 0}ms`,
          }}
        >
          <span aria-hidden="true" className={`datebub ${phone ? "self-start" : ""}`} style={{ background: bubbleBg(e.type), color: t.onColor }}>
            <span className="font-display text-2xl font-bold">{d.day}</span>
            <span className="mt-0.5 text-xs font-semibold tracking-wider">{d.mon}</span>
          </span>
          <div className={phone ? "mt-3" : "min-w-0 flex-1"}>
            <p className="drum-type text-[11px] font-bold tracking-wider">{e.type.toUpperCase()} · {e.mode.toUpperCase()}</p>
            <p className={`mt-1 font-display font-bold leading-tight ${phone ? "text-xl" : "text-2xl"}`}>{e.title}</p>
            {phone ? (
              <>
                <p className="mt-2 text-sm font-medium text-(--dm)">{e.time}</p>
                <p className="text-sm font-medium text-(--dm)">{e.venue}</p>
              </>
            ) : (
              <p className="mt-1 text-sm font-medium text-(--dm)">{e.time} · {e.venue}</p>
            )}
          </div>
          <Link
            href={`/events/${e.slug}`}
            tabIndex={front ? 0 : -1}
            className={`btn btn-blue ${phone ? "mt-auto w-full" : "flex-none"}`}
          >
            {e.status === "past" ? "Read the recap" : "View details"} →
          </Link>
        </div>

        {/* lighting: brighter facing the light, darker facing away */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={lightLayer(dark, light)} />
      </div>
    );
  };

  // A chrome collar: a short, slightly bigger hexagon at one end of the drum
  const collar = (end: "a" | "b") =>
    Array.from({ length: N }, (_, i) => {
      const { dark, light } = shade(facing(i * STEP, angle) * lightSign);
      const size = SIDE * COLLAR;
      const pos: React.CSSProperties = phone
        ? { left: (SIDE - size) / 2, width: size, height: 22, [end === "a" ? "top" : "bottom"]: -12 }
        : { top: (SIDE - size) / 2, height: size, width: 26, [end === "a" ? "left" : "right"]: -14 };
      return (
        <div
          key={`${end}${i}`}
          aria-hidden="true"
          className="hex-face absolute"
          style={{
            ...pos,
            transform: `${rot}(${i * STEP}deg) translateZ(${A * COLLAR}px)`,
            background: chrome(phone ? 180 : 90),
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,.12)",
          }}
        >
          <span className="absolute inset-0" style={lightLayer(dark * 1.2, light)} />
        </div>
      );
    });

  const arrowCls = "btn-icon";

  // The drum itself (same for both layouts; only the axis and sizes change)
  const drum = (
    <div
      className="relative [perspective:1200px]"
      style={phone ? { width: SIDE, height: TALL } : { height: SIDE }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className="relative h-full w-full [transform-style:preserve-3d]"
        style={{
          // pull the drum back by its apothem so the front face sits at normal size
          transform: `translateZ(-${A}px) ${rot}(${angle}deg)`,
          transition: `transform ${SPIN_MS}ms ${EASE}`,
        }}
      >
        {faces.map(face)}
        {collar("a")}
        {collar("b")}
      </div>
    </div>
  );

  const dots = (
    <div role="group" aria-label="Choose an event" className="flex justify-center">
      {faces.map((e, i) => (
        <button key={e.slug} type="button" onClick={() => goTo(i)} aria-label={`Show ${e.title}`} aria-pressed={i === idx} className={`flex h-11 ${phone ? "w-6" : "w-9"} items-center justify-center rounded-full`}>
          <span aria-hidden="true" className="block rounded-full transition-all" style={{ width: i === idx ? 20 : 8, height: 8, background: bubbleBg(e.type), opacity: i === idx ? 1 : 0.5 }} />
        </button>
      ))}
    </div>
  );

  // A soft shadow on the "floor" under the drum
  const floorShadow = (
    <div
      aria-hidden="true"
      className="mx-auto rounded-[50%]"
      style={{ width: phone ? SIDE * 1.3 : "80%", height: 22, background: "radial-gradient(closest-side, rgba(20,24,33,.28), rgba(20,24,33,0))" }}
    />
  );

  const prevBtn = (label: string) => (
    <button type="button" onClick={() => turn(-1)} aria-label="Previous event" className={arrowCls}>{label}</button>
  );
  const nextBtn = (label: string) => (
    <button type="button" onClick={() => turn(1)} aria-label="Next event" className={arrowCls}>{label}</button>
  );
  // Auto-rotate switch: a small play/pause button
  const autoBtn = (
    <button
      type="button"
      onClick={() => setAuto(!auto)}
      aria-pressed={auto && !reduce}
      disabled={reduce}
      title={reduce ? "Off because your device asks for less motion" : undefined}
      className={`btn btn-outline h-11 gap-2 px-3.5 text-sm ${reduce ? "opacity-50" : ""}`}
    >
      <span aria-hidden="true" className="text-xs">{auto && !reduce ? "❚❚" : "▶"}</span>
      Auto-rotate
    </button>
  );
  const status = (
    <p aria-live="polite" className={`text-sm font-semibold text-muted ${phone ? "mt-3 text-center" : ""}`}>
      {idx + 1} of {faces.length}: {shown.title}
    </p>
  );

  return (
    <section
      aria-label="Upcoming events"
      aria-roledescription="carousel"
      className={`glass mt-5 overflow-hidden ${phone ? "rounded-[28px] px-4 py-6" : "rounded-[32px] px-6 pb-6 pt-4 sm:px-8"}`}
      onKeyDown={onKey}
    >
      {phone ? (
        <>
          <div className="mt-4 flex flex-col items-center">
            {drum}
            <div className="mt-4 w-full">{floorShadow}</div>
          </div>
          <div className="mt-3 flex items-center justify-between">{prevBtn("◀")}{dots}{nextBtn("▶")}</div>
          {status}
          <div className="mt-3 flex justify-center">{autoBtn}</div>
        </>
      ) : (
        <>
          <div className="mt-4 flex items-center" style={{ height: SIDE * 2.05 }}>
            {/* chrome axle stubs either side of the drum */}
            <span aria-hidden="true" className="h-4 w-6 flex-none rounded-l-full" style={{ background: chrome(180) }} />
            <div className="mx-4 flex-1">{drum}</div>
            <span aria-hidden="true" className="h-4 w-6 flex-none rounded-r-full" style={{ background: chrome(180) }} />
          </div>
          {floorShadow}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            {dots}
            <div className="min-w-0 flex-1">{status}</div>
            {autoBtn}
            <div className="flex gap-2">{prevBtn("▲")}{nextBtn("▼")}</div>
          </div>
        </>
      )}
    </section>
  );
}
