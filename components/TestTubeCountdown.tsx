"use client";

import { useSyncExternalStore } from "react";

// Countdown shown as a glass test tube that fills up as the event gets closer
// (full when 0 days are left, empty 30+ days before), plus the exact numbers.

function subscribe(onTick: () => void) {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
}
const getSnapshot = () => Math.floor(Date.now() / 1000) * 1000;
const getServerSnapshot = () => null; // time is unknown on the server

export default function TestTubeCountdown({ to }: { to: string }) {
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
  const level = ms === null ? 0 : Math.max(0.06, Math.min(1, 1 - ms / 86_400_000 / 30));

  return (
    <div className="flex items-end gap-3.5">
      <div aria-hidden="true" className="flex flex-none flex-col items-center">
        <div className="h-3 w-[30px] rounded-md border-2 border-slate-400/60 bg-white/60" />
        <div className="relative -mt-0.5 h-24 w-[30px] overflow-hidden rounded-b-[15px] border-2 border-t-0 border-slate-400/60 bg-white/35">
          <div
            className="absolute inset-x-0 bottom-0 border-t-2 border-white/70 transition-[height] duration-700"
            style={{ height: `${level * 100}%`, background: "linear-gradient(180deg,#FDD663,#F9AB00)" }}
          />
          <span className="tubebub" style={{ left: 6, animationDelay: "0s" }} />
          <span className="tubebub" style={{ left: 15, width: 4, height: 4, animationDelay: "1.1s" }} />
          <span className="tubebub" style={{ left: 10, width: 5, height: 5, animationDelay: "2.2s" }} />
          <div className="absolute bottom-2 left-1 top-1.5 w-1 rounded bg-white/70" />
        </div>
      </div>
      <div className="grid flex-1 grid-cols-[repeat(auto-fit,minmax(46px,1fr))] gap-2">
        {ms === null ? (
          <div className="h-[58px]" />
        ) : (
          <>
            <p className="sr-only" role="timer">
              Starts in {parts[0].v} days, {parts[1].v} hours and {parts[2].v} minutes.
            </p>
            {parts.map((p) => (
              <div key={p.l} aria-hidden="true" className="rounded-xl border border-blue-500/25 bg-white/80 py-2 text-center dark:bg-white/10">
                <div className="font-display text-[22px] font-bold tabular-nums text-[#1A56C4] dark:text-[#8AB4F8]">
                  {String(p.v).padStart(2, "0")}
                </div>
                <div className="text-[11px] text-muted">{p.l}</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
