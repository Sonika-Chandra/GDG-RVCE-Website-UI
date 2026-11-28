"use client";

// Countdown framed by two brackets drawn in the GDG logo's colours:
//   <  red over blue      14 : 11 : 20 : 47      green over yellow  >
// The brackets are drawn here in code (like the cursor). The official logo
// file itself is never cut up or changed, as the brand rules require.
// They nudge outwards once a second, like a heartbeat ("brk-tick" in globals.css),
// which stops in Simple mode and for "reduce motion".

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const getServerSnapshot = () => null; // time is unknown on the server

// One bracket = two thick rounded strokes meeting at a point, like the logo's chevrons
function Bracket({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  // top stroke, bottom stroke (x1 y1 → x2 y2) in a 28 x 64 box
  const tip = left ? 6 : 22, out = left ? 22 : 6;
  return (
    <svg viewBox="0 0 28 64" className={`brk brk-${side} h-14 w-6 flex-none sm:h-16 sm:w-7`} aria-hidden="true">
      <line x1={out} y1="10" x2={tip} y2="32" stroke={left ? "#EA4335" : "#34A853"} strokeWidth="8" strokeLinecap="round" />
      <line x1={tip} y1="32" x2={out} y2="54" stroke={left ? "#4285F4" : "#FBBC04"} strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

export default function BracketCountdown({ to }: { to: string }) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ms = now === null ? null : Math.max(0, new Date(to).getTime() - now);
  const parts =
    ms === null
      ? []
      : [
          { v: Math.floor(ms / 86_400_000), l: "Days" },
          { v: Math.floor(ms / 3_600_000) % 24, l: "Hours" },
          { v: Math.floor(ms / 60_000) % 60, l: "Mins" },
          { v: Math.floor(ms / 1000) % 60, l: "Secs" },
        ];

  return (
    <div className="flex items-center justify-between gap-1.5">
      <Bracket side="left" />
      {ms === null ? (
        <div className="h-[56px] flex-1" />
      ) : (
        <>
          <p className="sr-only" role="timer">
            Starts in {parts[0].v} days, {parts[1].v} hours and {parts[2].v} minutes.
          </p>
          <div aria-hidden="true" className="flex flex-1 items-start justify-center">
            {parts.map((p, i) => (
              <div key={p.l} className="flex items-start">
                {i > 0 && <span className="px-0.5 pt-0.5 font-display text-[22px] font-bold text-muted sm:text-[26px]">:</span>}
                <div className="min-w-[38px] text-center sm:min-w-[44px]">
                  <div className="font-display text-[24px] font-bold leading-tight tabular-nums text-fg sm:text-[28px]">
                    {String(p.v).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] font-semibold text-muted">{p.l}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <Bracket side="right" />
    </div>
  );
}
