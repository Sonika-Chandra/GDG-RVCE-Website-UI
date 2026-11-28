import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EventArt from "@/components/EventArt";
import BracketCountdown from "@/components/BracketCountdown";
import { bubbleBg, events, getEvent, typeStyle, type EventType } from "@/data/events";
import { initials } from "@/data/team";
import { Eyebrow, Tinted, tintVars, typeBrand } from "@/components/ui";

// EVENT DETAIL PAGE: cover porthole, key facts, registration, agenda pipe,
// countdown between GDG-colour brackets, speakers, venue and (for past events) the recap.

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const e = getEvent(slug);
  return { title: e?.title ?? "Event", description: e?.summary };
}

// Agenda bubbles cycle through the four colours.
const AGENDA_COLORS: EventType[] = ["Talk", "Workshop", "Study jam", "Hackathon"];

export default async function EventDetailPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const e = getEvent(slug);
  if (!e) notFound();
  const t = typeStyle[e.type];
  const upcoming = e.status === "upcoming";
  const brand = typeBrand[e.type];

  return (
    <div className="page pb-4">
      <Link href="/events" className="mb-4 inline-flex font-semibold">← All events</Link>

      {/* HERO */}
      <Tinted color={brand} aria-labelledby="d-title" className="grid items-center gap-9 rounded-[32px] p-8 md:grid-cols-[0.9fr_1.2fr]">
        <div className="flex justify-center">
          <div className="relative aspect-square w-full max-w-[340px] rounded-full shadow-[0_20px_40px_rgba(30,40,60,.16)]">
            <EventArt type={e.type} label={`${e.type} artwork for ${e.title}`} round iconSize={42} className="h-full w-full" />
            {/* glass rim of the porthole */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_10px_rgba(255,255,255,.55),inset_0_-20px_40px_rgba(0,0,0,.12)]" />
          </div>
        </div>
        <div>
          <Eyebrow color={brand}>{e.type} · {e.mode}{!upcoming && " · Past event"}</Eyebrow>
          <h1 id="d-title" className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">{e.title}</h1>
          <p className="lede mt-3">{e.summary}</p>
          <ul aria-label="Key details" className="mt-5 flex flex-wrap gap-2.5">
            {[
              { k: "DATE", v: e.day },
              { k: "TIME", v: e.time },
              { k: e.mode === "Online" ? "WHERE" : "VENUE", v: e.venue },
              { k: "FORMAT", v: e.mode },
            ].map((f) => (
              <li key={f.k} className="flex flex-col rounded-[18px] border-[1.5px] bg-white/70 px-4 py-2.5 dark:bg-white/10" style={{ borderColor: t.color }}>
                <span className="text-xs font-bold tracking-wide" style={{ color: t.text }}>{f.k}</span>
                <span className="font-semibold">{f.v}</span>
              </li>
            ))}
          </ul>
          {upcoming && e.registrationUrl && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={e.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-blue px-7"
              >
                Register <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a href="#about" className="font-semibold">Read more ↓</a>
            </div>
          )}
        </div>
      </Tinted>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1.3fr_1fr]">
        <div className="flex flex-col gap-7">
          {/* ABOUT */}
          <section id="about" aria-labelledby="about-title" className="glass scroll-mt-6 rounded-[28px] p-7">
            <Eyebrow color="blue">The plan</Eyebrow>
            <h2 id="about-title" className="mt-3 font-display text-[28px] font-bold">About this event</h2>
            {(e.description ?? [e.summary]).map((p, i) => (
              <p key={i} className="mt-2.5 leading-relaxed">{p}</p>
            ))}
            {e.bring && (
              <>
                <p className="mt-5 font-semibold">Bring along</p>
                <ul className="mt-2 flex flex-wrap gap-2">{e.bring.map((b) => <li key={b} className="chip" style={tintVars(brand)}>{b}</li>)}</ul>
              </>
            )}
          </section>

          {/* AGENDA as a vertical pipe */}
          {e.agenda && (
            <section aria-labelledby="ag-title" className="glass rounded-[28px] p-7">
              <Eyebrow color="green">Schedule</Eyebrow>
              <h2 id="ag-title" className="mb-4 mt-3 font-display text-[28px] font-bold">Agenda</h2>
              <ol className="relative">
                <li aria-hidden="true" className="absolute bottom-2 left-[21px] top-2 w-3.5 rounded-full border-[1.5px] border-slate-400/45 bg-white/50 shadow-[inset_3px_0_0_rgba(255,255,255,.8)]" />
                {e.agenda.map((a, i) => {
                  const ct = AGENDA_COLORS[i % AGENDA_COLORS.length];
                  return (
                    <li key={a.time} className="relative flex items-start gap-[18px] py-2">
                      <span aria-hidden="true" className="flex h-14 w-14 flex-none items-center justify-center rounded-full text-xs font-bold shadow-[inset_0_-5px_10px_rgba(0,0,0,.15)]" style={{ background: bubbleBg(ct), color: typeStyle[ct].onColor }}>
                        {a.time.split(" ")[0]}
                      </span>
                      <span className="pt-1.5">
                        <span className="block text-[13px] font-semibold text-muted">{a.time}</span>
                        <span className="block font-semibold">{a.what}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* RECAP for past events */}
          {e.recap && (
            <section aria-labelledby="rc-title" className="glass rounded-[28px] p-7">
              <Eyebrow color="yellow">How it went</Eyebrow>
              <h2 id="rc-title" className="mt-3 font-display text-[28px] font-bold">Recap</h2>
              <p className="mt-2 leading-relaxed">{e.recap.summary}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5">{e.recap.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              <h3 className="mt-5 font-semibold">Gallery</h3>
              <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {e.recap.photos.map((p, i) => (
                  <li key={p}>
                    <figure className="relative m-0">
                      <EventArt type={e.type} label={p} variant={i} iconSize={34} className="aspect-square rounded-2xl" />
                      <figcaption className="absolute inset-x-2 bottom-2 rounded-full bg-black/35 px-2 py-1 text-center text-xs font-semibold text-white backdrop-blur-sm">{p}</figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="flex flex-col gap-7">
          {upcoming && (
            <section aria-labelledby="cd-title" className="glass rounded-[28px] p-6">
              <Eyebrow color="red">Countdown</Eyebrow>
              <h2 id="cd-title" className="mb-3.5 mt-3 font-display text-[22px] font-bold">Starts in</h2>
              <BracketCountdown to={e.start} />
            </section>
          )}

          {e.speakers && (
            <section aria-labelledby="sp-title" className="glass rounded-[28px] p-6">
              <Eyebrow color="blue">Who&apos;s talking</Eyebrow>
              <h2 id="sp-title" className="mb-4 mt-3 font-display text-[22px] font-bold">Speakers</h2>
              <ul className="flex flex-col gap-3.5">
                {e.speakers.map((p, i) => {
                  const ct = AGENDA_COLORS[(i + 3) % 4];
                  return (
                    <li key={p.name} className="flex items-center gap-3.5">
                      <span aria-hidden="true" className="avatar h-[60px] w-[60px] text-xl" style={{ background: bubbleBg(ct), color: typeStyle[ct].onColor, animationDelay: `${i * 1.5}s` }}>
                        {initials(p.name)}
                      </span>
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-sm text-muted">{p.role}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <section aria-labelledby="vn-title" className="glass rounded-[28px] p-6">
            <Eyebrow color="green">Find us</Eyebrow>
            <h2 id="vn-title" className="mt-3 font-display text-[22px] font-bold">{e.mode === "Online" ? "Where" : "Venue"}</h2>
            <p className="mb-3 mt-2">{e.venue}{e.mode !== "Online" && ", RV College of Engineering, Mysuru Road, Bengaluru"}</p>
            {e.mode === "Online" ? (
              <p className="text-sm text-muted">The joining link is emailed to you after you register.</p>
            ) : (
              <>
                {/* Small drawn campus map with a pin */}
                <svg viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Map showing ${e.venue} on the RVCE campus`} className="h-36 w-full rounded-2xl">
                  <rect width="300" height="140" fill="#E8F0FE" />
                  <path d="M0 98 C60 88 120 110 180 96 S260 80 300 90" stroke="#FFFFFF" strokeWidth="14" fill="none" />
                  <path d="M150 0 V140" stroke="#FFFFFF" strokeWidth="10" />
                  <rect x="28" y="22" width="70" height="46" rx="8" fill="#D2E3FC" />
                  <rect x="186" y="18" width="84" height="40" rx="8" fill="#D2E3FC" />
                  <rect x="196" y="104" width="70" height="28" rx="8" fill="#CEEAD6" />
                  <circle cx="60" cy="118" r="14" fill="#CEEAD6" />
                  <path d="M226 62c0-10-8-17-17-17s-17 7-17 17c0 13 17 30 17 30s17-17 17-30z" fill="#EA4335" stroke="#A50E0E" strokeWidth="2" />
                  <circle cx="209" cy="61" r="6" fill="#FFFFFF" />
                  <text x="20" y="134" fontSize="11" fill="#3A4150" fontFamily="Inter, sans-serif">Mysuru Road</text>
                </svg>
                <a href="https://www.google.com/maps/search/?api=1&query=RV+College+of+Engineering+Bengaluru" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold">
                  Open in Google Maps ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
