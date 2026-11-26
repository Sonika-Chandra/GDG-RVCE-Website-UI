import type { Metadata } from "next";
import EventsExplorer from "@/components/EventsExplorer";
import { Eyebrow, Hl } from "@/components/ui";
import { events, pastEvents, upcomingEvents } from "@/data/events";

export const metadata: Metadata = { title: "Events" };

// EVENTS PAGE: header, then (inside EventsExplorer) search and filters,
// the hexagonal drum, and the list with its scroll-linked preview.
export default function EventsPage() {
  return (
    <div className="page pb-4">
      <section aria-labelledby="ev-title" className="glass tint grid items-end gap-6 rounded-[32px] p-8 sm:px-10 md:grid-cols-[1fr_auto]" style={{ "--rgb": "234,67,53" } as React.CSSProperties}>
        <div>
          <Eyebrow color="red">What&apos;s flowing</Eyebrow>
          <h1 id="ev-title" className="mt-3 font-display text-4xl font-bold leading-[1.05] sm:text-6xl">
            <Hl color="red">Events</Hl> that keep ideas moving
          </h1>
          <p className="lede mt-3">Workshops, talks, hackathons and study jams, run by students for students. Pick one and dive in.</p>
        </div>
        <ul aria-label="At a glance" className="flex gap-2.5 sm:gap-3">
          <li className="stat" style={{ ["--c" as string]: "#EA4335" }}>
            <span className="stat-num">{upcomingEvents.length}</span><span className="stat-label">coming up</span>
          </li>
          <li className="stat" style={{ ["--c" as string]: "#4285F4" }}>
            <span className="stat-num">{pastEvents.length}</span><span className="stat-label">in the archive</span>
          </li>
        </ul>
      </section>
      <EventsExplorer events={events} />
    </div>
  );
}
