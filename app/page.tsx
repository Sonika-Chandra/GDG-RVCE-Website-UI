import Link from "next/link";
import EventArt from "@/components/EventArt";
import TestTubeCountdown from "@/components/TestTubeCountdown";
import { Eyebrow, Hl, Tinted, tintVars, typeBrand } from "@/components/ui";
import { bubbleBg, dateParts, featuredEvent, latestRecap, typeStyle, upcomingEvents } from "@/data/events";
import { communityLinks, site, stats, whatWeDo } from "@/data/site";

// HOME PAGE: hero with calls to action, featured event, what we do,
// upcoming events, latest recap and community links.
export default function HomePage() {
  const upcoming = upcomingEvents.slice(1, 4);
  const recapType = latestRecap?.type ?? "Workshop";

  return (
    <div className="page space-y-16 pb-4">
      {/* 1. HERO + FEATURED EVENT */}
      <Tinted color="blue" aria-labelledby="hero-title" className="grid items-center gap-8 rounded-[32px] p-8 sm:p-11 md:grid-cols-[1.35fr_1fr]">
        <div>
          <Eyebrow color="blue">{site.name}</Eyebrow>
          <h1 id="hero-title" className="mt-4 font-display text-4xl font-bold leading-[1.04] sm:text-[56px]">
            Ideas <Hl color="blue">flow</Hl> here. Join the <Hl color="green">current</Hl>.
          </h1>
          <p className="lede mt-4">{site.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/events" className="btn btn-blue">
              Explore events
            </Link>
            <a href="#community" className="btn btn-outline">
              Join the community
            </a>
          </div>
          <ul aria-label="GDG RVCE in numbers" className="mt-8 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            {stats.map((s) => (
              <li key={s.label} className="stat" style={{ ["--c" as string]: s.color }}>
                <span className="stat-num">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {featuredEvent && (
          <article aria-labelledby="featured-title" className="glass glass-strong rounded-3xl p-6">
            <Eyebrow color="red">Featured event</Eyebrow>
            <h2 id="featured-title" className="mt-3 font-display text-2xl font-bold leading-tight">{featuredEvent.title}</h2>
            <p className="mb-4 mt-1.5 text-sm leading-normal text-muted">
              <strong className="text-fg">{featuredEvent.day}</strong> · {featuredEvent.time}
              <br />
              {featuredEvent.venue}
            </p>
            <TestTubeCountdown to={featuredEvent.start} />
            <Link href={`/events/${featuredEvent.slug}`} className="btn btn-blue mt-4 w-full">
              Register
            </Link>
          </article>
        )}
      </Tinted>

      {/* 2. WHAT WE DO */}
      <section aria-labelledby="do-title">
        <Eyebrow color="yellow">What we do</Eyebrow>
        <h2 id="do-title" className="mt-3 font-display text-4xl font-bold">Four ways to <Hl color="yellow">dive in</Hl></h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {whatWeDo.map((w, i) => (
            <li key={w.title}>
              <Tinted as="div" color={typeBrand[w.type]} className="h-full rounded-3xl p-5">
                <EventArt type={w.type} label="" round iconSize={46} variant={i} className="h-16 w-16 shadow-[0_6px_14px_rgba(30,40,60,.15)]" />
                <h3 className="mt-4 font-display text-xl font-bold">{w.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{w.text}</p>
              </Tinted>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. UPCOMING EVENTS */}
      <section aria-labelledby="up-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow color="red">Coming up</Eyebrow>
            <h2 id="up-title" className="mt-3 font-display text-4xl font-bold">Upcoming <Hl color="red">events</Hl></h2>
          </div>
          <Link href="/events" className="font-semibold">See all events →</Link>
        </div>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {upcoming.map((e) => {
            const t = typeStyle[e.type];
            const d = dateParts(e.start);
            return (
              <li key={e.slug}>
                <Link href={`/events/${e.slug}`} className="glass flex h-full flex-col gap-2 rounded-3xl p-5 text-fg no-underline transition-transform hover:-translate-y-1">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="datebub h-14 w-14" style={{ background: bubbleBg(e.type), color: t.onColor }}>
                      <span className="font-display text-lg font-bold">{d.day}</span>
                      <span className="text-[10px] font-semibold tracking-wider">{d.mon}</span>
                    </span>
                    <span className="chip" style={tintVars(typeBrand[e.type])}>{e.type}</span>
                  </div>
                  <span className="mt-1 font-display text-xl font-bold leading-snug">{e.title}</span>
                  <span className="text-sm text-muted">{e.time}</span>
                  <span className="text-sm text-muted">{e.venue}</span>
                  <span className="mt-auto pt-1 text-sm font-semibold text-link">View details →</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 4. LATEST RECAP */}
      {latestRecap?.recap && (
        <Tinted color="yellow" aria-labelledby="recap-title" className="grid gap-7 rounded-[32px] p-8 md:grid-cols-2">
          <div>
            <Eyebrow color="yellow">Latest recap</Eyebrow>
            <h2 id="recap-title" className="mt-3 font-display text-3xl font-bold leading-tight">{latestRecap.title}</h2>
            <p className="mt-1 text-sm font-semibold text-muted">{latestRecap.day} · {latestRecap.venue}</p>
            <p className="mt-3 leading-relaxed">{latestRecap.recap.summary}</p>
            <ul className="mt-4 space-y-2">
              {latestRecap.recap.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-3 w-3 flex-none rounded-full" style={{ background: bubbleBg(recapType) }} />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <Link href={`/events/${latestRecap.slug}`} className="mt-5 inline-block font-semibold">Read the full recap →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {latestRecap.recap.photos.slice(0, 4).map((p, i) => (
              <figure key={p} className="relative m-0">
                <EventArt type={recapType} label={p} variant={i} iconSize={34} className="h-36 rounded-2xl" />
                <figcaption className="absolute inset-x-2 bottom-2 rounded-full bg-black/35 px-3 py-1 text-center text-xs font-semibold text-white backdrop-blur-sm">{p}</figcaption>
              </figure>
            ))}
          </div>
        </Tinted>
      )}

      {/* 5. COMMUNITY LINKS */}
      <Tinted color="green" id="community" aria-labelledby="comm-title" className="scroll-mt-6 rounded-[32px] p-8">
        <Eyebrow color="green">Join us</Eyebrow>
        <h2 id="comm-title" className="mt-3 font-display text-4xl font-bold">Join the <Hl color="green">community</Hl></h2>
        <p className="lede mt-2">Find us where you already are. Everyone is welcome, from first-years to final-years.</p>
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {communityLinks.map((l) => (
            <li key={l.label}>
              <a href={l.href} className="glass glass-strong block h-full rounded-2xl p-4 text-fg no-underline transition-transform hover:-translate-y-1">
                <span aria-hidden="true" className="mb-3 block h-8 w-8 rounded-full shadow-[inset_0_-3px_6px_rgba(0,0,0,.15)]" style={{ background: `radial-gradient(circle at 35% 30%, #fff 0 12%, ${l.color} 30%)` }} />
                <span className="block font-semibold">{l.label}</span>
                <span className="mt-1 block text-[13px] text-muted">{l.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </Tinted>
    </div>
  );
}
