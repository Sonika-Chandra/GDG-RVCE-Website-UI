import type { Metadata } from "next";
import Link from "next/link";
import TeamBubbles from "@/components/TeamBubbles";
import { Eyebrow, Hl, Tinted } from "@/components/ui";
import { teamGroups, teamStats } from "@/data/team";

export const metadata: Metadata = { title: "The team" };

// TEAM PAGE: members grouped by team in colour-tinted glass, each opening a profile card.
export default function TeamPage() {
  return (
    <div className="page pb-4">
      <Tinted color="yellow" aria-labelledby="t-title" className="grid items-end gap-6 rounded-[32px] p-8 sm:px-10 md:grid-cols-[1fr_auto]">
        <div>
          <Eyebrow color="yellow">The people in the pipe</Eyebrow>
          <h1 id="t-title" className="mt-3 font-display text-5xl font-bold leading-[1.05] sm:text-6xl">
            Meet the <Hl color="yellow">team</Hl>
          </h1>
          <p className="lede mt-3">Students who keep the ideas flowing: organising events, building projects and welcoming everyone in. Tap a bubble to meet them.</p>
        </div>
        <ul aria-label="The team in numbers" className="flex flex-wrap gap-2.5 sm:gap-3">
          {teamStats.map((s, i) => (
            <li key={s.label} className="stat" style={{ ["--c" as string]: ["#FBBC04", "#4285F4", "#34A853"][i % 3] }}>
              <span className="stat-num">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </li>
          ))}
        </ul>
      </Tinted>

      <TeamBubbles groups={teamGroups} />

      <Tinted color="green" aria-labelledby="join-title" className="mt-8 flex flex-wrap items-center justify-between gap-5 rounded-[32px] p-8">
        <div>
          <Eyebrow color="green">We&apos;re recruiting</Eyebrow>
          <h2 id="join-title" className="mt-3 font-display text-3xl font-bold">Want to <Hl color="green">join the team</Hl>?</h2>
          <p className="mt-1.5 text-muted">Applications for tech, design and events open every semester.</p>
        </div>
        <Link href="/#community" className="btn btn-green">
          Get in touch
        </Link>
      </Tinted>
    </div>
  );
}
