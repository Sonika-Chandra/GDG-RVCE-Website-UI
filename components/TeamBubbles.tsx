"use client";

import { useEffect, useRef, useState } from "react";
import { bubbleBg, typeStyle } from "@/data/events";
import { initials, type TeamGroup, type TeamMember } from "@/data/team";
import { Eyebrow, Hl, Tinted, tintVars, typeBrand } from "./ui";

// Team members as floating bubbles in colour-tinted glass panels, one per team.
// Tapping a member opens a glass profile card (a native <dialog>).
export default function TeamBubbles({ groups }: { groups: TeamGroup[] }) {
  const [sel, setSel] = useState<{ m: TeamMember; g: TeamGroup } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A native <dialog> gives focus trapping and Escape-to-close for free.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (sel && !d.open) d.showModal();
    if (!sel && d.open) d.close();
  }, [sel]);

  let n = 0;
  const t = sel ? typeStyle[sel.g.colorType] : null;

  return (
    <>
      {groups.map((g, gi) => {
        const gt = typeStyle[g.colorType];
        const color = typeBrand[g.colorType];
        return (
          <Tinted key={g.name} color={color} aria-labelledby={`team-g${gi}`} className="mt-8 rounded-[32px] p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <Eyebrow color={color}>{g.members.length} {g.members.length === 1 ? "person" : "people"}</Eyebrow>
                <h2 id={`team-g${gi}`} className="mt-3 font-display text-3xl font-bold"><Hl color={color}>{g.name}</Hl></h2>
                <p className="mt-1.5 text-muted">{g.blurb}</p>
              </div>
            </div>
            <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">
              {g.members.map((m) => {
                n++;
                return (
                  <li key={m.name}>
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      aria-label={`${m.name}, ${m.role}. Open profile`}
                      onClick={() => setSel({ m, g })}
                      className="glass glass-strong group flex h-full w-full flex-col items-center gap-2 rounded-3xl px-4 pb-5 pt-6 text-center transition-transform hover:-translate-y-1"
                    >
                      <span aria-hidden="true" className="avatar h-24 w-24 text-[28px] transition-transform group-hover:scale-105" style={{ background: bubbleBg(g.colorType), color: gt.onColor, animationDelay: `${(n * 0.7) % 4}s` }}>
                        {initials(m.name)}
                      </span>
                      <span className="mt-2 font-display text-lg font-bold">{m.name}</span>
                      <span className="chip" style={tintVars(color)}>{m.role}</span>
                      {m.bio && <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{m.bio}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Tinted>
        );
      })}

      <dialog
        ref={dialogRef}
        aria-labelledby="m-name"
        onClose={() => setSel(null)}
        onClick={(e) => { if (e.target === e.currentTarget) setSel(null); }}
        className="glass glass-strong m-auto w-[min(480px,90vw)] rounded-[32px] p-8 text-center text-fg backdrop:bg-slate-100/50 backdrop:backdrop-blur-sm"
      >
        {sel && t && (
          <div className="relative">
            <button type="button" onClick={() => setSel(null)} aria-label="Close profile" className="absolute -right-3 -top-3 h-11 w-11 rounded-full border border-slate-400/40 bg-white/80 text-xl dark:bg-white/10">
              ×
            </button>
            <span aria-hidden="true" className="avatar mx-auto h-[120px] w-[120px] text-4xl" style={{ background: bubbleBg(sel.g.colorType), color: t.onColor }}>
              {initials(sel.m.name)}
            </span>
            <h2 id="m-name" className="mt-4 font-display text-[28px] font-bold">{sel.m.name}</h2>
            <p className="mt-1"><span className="chip" style={tintVars(typeBrand[sel.g.colorType])}>{sel.m.role} · {sel.g.name}</span></p>
            <p className="mt-4 leading-relaxed">{sel.m.bio}</p>
            {sel.m.skills && (
              <ul aria-label="Skills" className="mt-4 flex flex-wrap justify-center gap-2">
                {sel.m.skills.map((s) => <li key={s} className="chip" style={tintVars("blue")}>{s}</li>)}
              </ul>
            )}
            <div className="mt-6 flex justify-center gap-2.5">
              {sel.m.links?.github && (
                <a href={sel.m.links.github} className="btn btn-dark">GitHub</a>
              )}
              {sel.m.links?.linkedin && (
                <a href={sel.m.links.linkedin} className="btn btn-linkedin">LinkedIn</a>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
