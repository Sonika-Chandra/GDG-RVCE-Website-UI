"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import EventArt from "./EventArt";
import HexDrum, { type DrumControl } from "./HexDrum";
import { bubbleBg, dateParts, type EventType, type GdgEvent, typeStyle, upcomingEvents } from "@/data/events";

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

// Search + upcoming/past switch + filters, then the hexagonal drum, then the
// capsule list with a sticky preview of whichever event is in the middle of the screen.
// Typing or picking a filter also turns the drum to the first upcoming match.
export default function EventsExplorer({ events }: { events: GdgEvent[] }) {
  const [status, setStatus] = useState<Status>("upcoming");
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const drum = useRef<DrumControl>(null);
  const drumEvents = upcomingEvents.slice(0, 6);

  const matches = (e: GdgEvent, f: Filter, q: string) =>
    (f === "All" || e.type === f || (f === "Talk" && e.type === "Meetup")) &&
    (!q || `${e.title} ${e.venue} ${e.type} ${e.summary}`.toLowerCase().includes(q));

  // Turn the drum to the first upcoming event that matches the search + filter
  const turnDrumTo = (f: Filter, q: string) => {
    const i = drumEvents.findIndex((e) => matches(e, f, q.trim().toLowerCase()));
    if (i >= 0) drum.current?.goTo(i);
  };
  const changeQuery = (q: string) => { setQuery(q); turnDrumTo(filter, q); };
  const changeFilter = (f: Filter) => { setFilter(f); turnDrumTo(f, query); };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events
      .filter((e) => e.status === status)
      .filter((e) => matches(e, filter, q))
      .sort((a, b) => (status === "past" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));
  }, [events, status, filter, query]);

  // Scroll-linked preview: watch which capsule crosses the middle of the screen.
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-ev]");
    if (!items || !items.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => { if (en.isIntersecting) setActive(en.target.getAttribute("data-ev")); });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [list]);

  const shown = list.find((e) => e.slug === active) ?? list[0];
  const reset = () => { setQuery(""); setFilter("All"); };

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
          className="h-12 min-w-[240px] flex-1 rounded-full border-[1.5px] border-slate-400/50 bg-white/70 px-5 text-fg dark:bg-white/10"
        />
        {/* Upcoming / Past: liquid that slides inside a glass tube */}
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
              onClick={() => setStatus(s)}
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
          const t = f.value === "All" ? ALL_STYLE : typeStyle[f.value];
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={on}
              onClick={() => changeFilter(f.value)}
              className={`h-10 rounded-[10px] border px-3.5 text-sm font-semibold transition-colors ${on ? "" : "border-(--line-strong) bg-transparent text-fg hover:bg-black/5 dark:hover:bg-white/10"}`}
              style={on ? {
                background: f.value === "All" ? "#3C4043" : bubbleBg(f.value),
                color: f.value === "All" ? "#fff" : f.value === "Workshop" ? t.onColor : "#fff",
                borderColor: "transparent",
              } : undefined}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      </div>

      {/* The drum: upcoming events, turned by the search above */}
      <HexDrum events={drumEvents} control={drum} holdAuto={query.trim() !== "" || filter !== "All"} />

      {/* List + preview */}
      <div className="mt-8 grid items-start gap-7 lg:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="list-title">
          <h2 id="list-title" aria-live="polite" className="mb-3.5 text-[15px] font-semibold text-muted">
            {list.length} {list.length === 1 ? "event" : "events"} {status === "past" ? "in the archive" : "coming up"}
          </h2>
          {list.length === 0 ? (
            <div className="glass rounded-[28px] p-9 text-center">
              <p className="font-display text-[22px] font-bold">No bubbles here yet</p>
              <p className="mb-4 mt-1 text-muted">Nothing matches those filters. Try another type or clear the search.</p>
              <button type="button" onClick={reset} className="h-11 rounded-full bg-[#1A73E8] px-5 font-semibold text-white">
                Clear filters
              </button>
            </div>
          ) : (
            <ul ref={listRef} className="flex flex-col gap-3.5">
              {list.map((e, i) => {
                const t = typeStyle[e.type];
                const d = dateParts(e.start);
                const isShown = shown?.slug === e.slug;
                return (
                  <li key={e.slug} data-ev={e.slug}>
                    <Link
                      href={`/events/${e.slug}`}
                      className="capsule glass flex items-center gap-[18px] rounded-[28px] py-4 pl-4 pr-5 text-fg no-underline"
                      style={{ animationDelay: `${i * 0.08}s`, borderColor: isShown ? t.color : undefined }}
                    >
                      <span aria-hidden="true" className="datebub" style={{ background: bubbleBg(e.type), color: t.onColor }}>
                        <span className="font-display text-2xl font-bold">{d.day}</span>
                        <span className="mt-0.5 text-xs font-semibold tracking-wider">{d.mon}</span>
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-xs font-semibold tracking-wider text-(--c) dark:text-(--cd)" style={{ "--c": t.text, "--cd": t.light } as React.CSSProperties}>
                          {e.type.toUpperCase()} · {e.mode.toUpperCase()}
                        </span>
                        <span className="font-display text-xl font-bold leading-snug">{e.title}</span>
                        <span className="text-sm text-muted">{e.day} · {e.time}</span>
                        <span className="text-sm text-muted">{e.venue}</span>
                      </span>
                      <span aria-hidden="true" className="hidden flex-none text-sm font-semibold text-link sm:block">
                        {e.status === "past" ? "Recap" : "Details"} →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {shown && (
          <aside aria-label="Event preview" className="lg:sticky lg:top-6">
            <div className="glass rounded-[32px] p-4">
              <div className="relative h-[300px] overflow-hidden rounded-[22px]">
                {/* All covers are stacked; the active one fades in */}
                {events.map((e, i) => (
                  <div key={e.slug} aria-hidden={e.slug !== shown.slug} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: e.slug === shown.slug ? 1 : 0 }}>
                    <EventArt type={e.type} label={`${e.type}: ${e.title}`} variant={i} iconSize={38} className="h-full w-full" />
                    <span className="absolute bottom-4 left-[18px] font-display text-[40px] font-bold text-white/95 [text-shadow:0_2px_12px_rgba(0,0,0,.25)]">{e.type}</span>
                  </div>
                ))}
              </div>
              <div className="px-2 pb-1.5 pt-4">
                <p className="text-xs font-semibold tracking-wider text-(--c) dark:text-(--cd)" style={{ "--c": typeStyle[shown.type].text, "--cd": typeStyle[shown.type].light } as React.CSSProperties}>
                  {shown.type.toUpperCase()} · {shown.mode.toUpperCase()}
                </p>
                <p className="mt-1.5 font-display text-2xl font-bold leading-tight">{shown.title}</p>
                <p className="mt-1 text-sm text-muted">{shown.day} · {shown.time}</p>
                <p className="mb-3.5 mt-1.5 leading-relaxed">{shown.summary}</p>
                <Link href={`/events/${shown.slug}`} className="inline-flex h-12 items-center rounded-full bg-[#1A73E8] px-6 font-semibold text-white no-underline">
                  {shown.status === "past" ? "Read the recap" : "View details"}
                </Link>
              </div>
            </div>
          </aside>
        )}
      </div>
    </>
  );
}
