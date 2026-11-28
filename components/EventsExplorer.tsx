"use client";

// EVENTS: search + upcoming/past switch + filters, then the glass drum, then a
// big card for whichever event is at the front of the drum.
// - Upcoming / Past swaps the drum's events (6 upcoming = a hexagon, 3 past = a triangle).
// - Typing or picking a filter turns the drum to the first matching event. If the
//   match is in the other group (say a past event), it switches to that group.
// - The big card changes as the drum turns, by itself or by hand.

import Link from "next/link";
import { useRef, useState } from "react";
import EventArt from "./EventArt";
import HexDrum, { type DrumControl } from "./HexDrum";
import { bubbleBg, type EventType, type GdgEvent, typeStyle } from "@/data/events";

type Status = "upcoming" | "past";
type Filter = "All" | EventType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Workshop", label: "Workshops" },
  { value: "Talk", label: "Talks & meetups" },
  { value: "Hackathon", label: "Hackathons" },
  { value: "Study jam", label: "Study jams" },
];

const ALL_STYLE = { color: "#5F6368", text: "#3C4043", light: "#BDC1C6", dark: "#3C4043", onColor: "#FFFFFF" };

const matches = (e: GdgEvent, f: Filter, q: string) =>
  (f === "All" || e.type === f || (f === "Talk" && e.type === "Meetup")) &&
  (!q || `${e.title} ${e.venue} ${e.type} ${e.summary}`.toLowerCase().includes(q));

export default function EventsExplorer({ events }: { events: GdgEvent[] }) {
  const [status, setStatus] = useState<Status>("upcoming");
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [start, setStart] = useState(0); // the face the drum starts on after switching group
  const [front, setFront] = useState(0); // the face at the front right now
  const drum = useRef<DrumControl>(null);

  // The events on the drum: soonest first for upcoming, newest first for past
  const group = (s: Status) =>
    events
      .filter((e) => e.status === s)
      .sort((a, b) => (s === "past" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)))
      .slice(0, 6);
  const drumEvents = group(status);
  const shown = drumEvents[front] ?? drumEvents[0];

  const switchTo = (s: Status, at = 0) => { setStatus(s); setStart(at); setFront(at); };

  // Turn the drum to the first match; if there's none here, look in the other group
  const findMatch = (f: Filter, q: string) => {
    const qq = q.trim().toLowerCase();
    if (f === "All" && !qq) return;
    const here = drumEvents.findIndex((e) => matches(e, f, qq));
    if (here >= 0) { drum.current?.goTo(here); return; }
    const other: Status = status === "upcoming" ? "past" : "upcoming";
    const there = group(other).findIndex((e) => matches(e, f, qq));
    if (there >= 0) switchTo(other, there);
  };
  const changeQuery = (q: string) => { setQuery(q); findMatch(filter, q); };
  const changeFilter = (f: Filter) => { setFilter(f); findMatch(f, query); };

  const q = query.trim().toLowerCase();
  const searching = q !== "" || filter !== "All";
  const noMatch = searching && !events.some((e) => matches(e, filter, q));
  const t = shown ? typeStyle[shown.type] : null;

  return (
    <>
      {/* Controls */}
      <div className="glass mt-5 rounded-[28px] p-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <label htmlFor="ev-search" className="sr-only">Search events</label>
          <input
            id="ev-search"
            type="search"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
            placeholder="Search by title, topic or venue"
            className="h-12 min-w-[200px] flex-1 rounded-full border-[1.5px] border-slate-400/50 bg-white/70 px-5 text-fg dark:bg-white/10"
          />
          {/* Upcoming / Past */}
          <div role="group" aria-label="Show upcoming or past events" className="relative flex h-11 w-56 overflow-hidden rounded-[10px] border border-(--line-strong) bg-white/50 dark:bg-white/5">
            <div
              aria-hidden="true"
              className="absolute bottom-[3px] left-[3px] top-[3px] w-[calc(50%-3px)] rounded-[7px] bg-[#C5221F] transition-transform duration-300 ease-out"
              style={{ transform: status === "past" ? "translateX(100%)" : "none" }}
            />
            {(["upcoming", "past"] as Status[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => switchTo(s)}
                className={`relative flex-1 font-semibold capitalize ${status === s ? "text-white" : "text-muted"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div role="group" aria-label="Filter by type" className="mt-3 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const on = filter === f.value;
            const ft = f.value === "All" ? ALL_STYLE : typeStyle[f.value];
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={on}
                onClick={() => changeFilter(f.value)}
                className={`h-10 rounded-[10px] border px-3.5 text-sm font-semibold transition-colors ${on ? "" : "border-(--line-strong) bg-transparent text-fg hover:bg-black/5 dark:hover:bg-white/10"}`}
                style={on ? {
                  background: f.value === "All" ? "#3C4043" : bubbleBg(f.value),
                  color: f.value === "Workshop" ? ft.onColor : "#fff",
                  borderColor: "transparent",
                } : undefined}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        {noMatch && (
          <p role="status" className="mt-3 text-sm font-semibold text-muted">
            Nothing matches that yet.{" "}
            <button type="button" className="text-link underline" onClick={() => { setQuery(""); setFilter("All"); }}>
              Clear the search
            </button>
          </p>
        )}
      </div>

      {/* The drum. key={status} rebuilds it when switching between upcoming and past. */}
      <HexDrum
        key={status}
        events={drumEvents}
        control={drum}
        initial={start}
        onChange={setFront}
        holdAuto={searching}
      />

      {/* Big card for the event at the front of the drum */}
      {shown && t && (
        <section aria-live="polite" aria-label="Event at the front of the drum" className="glass mt-5 overflow-hidden rounded-[28px] p-3 sm:p-4">
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] sm:items-center">
            {/* cover: all covers stacked, the front one fades in */}
            <div className="relative h-[200px] overflow-hidden rounded-[20px] sm:h-[300px]">
              {drumEvents.map((e, i) => (
                <div key={e.slug} aria-hidden={e.slug !== shown.slug} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: e.slug === shown.slug ? 1 : 0 }}>
                  <EventArt type={e.type} label={`${e.type}: ${e.title}`} variant={i} iconSize={38} className="h-full w-full" />
                  <span className="absolute bottom-3 left-4 font-display text-3xl font-bold text-white/95 [text-shadow:0_2px_12px_rgba(0,0,0,.25)] sm:text-[40px]">{e.type}</span>
                </div>
              ))}
            </div>
            <div className="px-2 pb-3 sm:px-3 sm:pb-0">
              <p className="text-xs font-semibold tracking-wider text-(--c) dark:text-(--cd)" style={{ "--c": t.text, "--cd": t.light } as React.CSSProperties}>
                {shown.type.toUpperCase()} · {shown.mode.toUpperCase()} · {shown.status === "past" ? "PAST" : "COMING UP"}
              </p>
              <h2 className="mt-1.5 font-display text-2xl font-bold leading-tight sm:text-3xl">{shown.title}</h2>
              <p className="mt-2 text-sm font-medium text-muted">{shown.day} · {shown.time}</p>
              <p className="text-sm font-medium text-muted">{shown.venue}</p>
              <p className="mt-3 leading-relaxed">{shown.summary}</p>
              <Link href={`/events/${shown.slug}`} className="btn btn-blue mt-4">
                {shown.status === "past" ? "Read the recap" : "View details"} →
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
