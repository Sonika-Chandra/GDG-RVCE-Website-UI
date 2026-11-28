"use client";

// The glass pipe navigation used on every page.
// - The <canvas> (drawn by PipeEngine) is purely decorative: aria-hidden.
// - Real, keyboard-accessible <Link>s sit on top of each bubble. Their
//   positions come from the engine through onHits, and they stay still while
//   the bubbles float, so they are easy to click.

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PipeEngine } from "./pipeEngine";
import { pipeSegments } from "@/data/site";

type Box = [number, number, number, number];
type Hits = { logo: Box; boxes: Box[] };

const PIPE_WIDTH = 108; // change this to make the pipe thicker or thinner

// Which bubble is "current" for a given URL.
function currentIndex(path: string) {
  if (path.startsWith("/events")) return 1;
  if (path.startsWith("/team")) return 2;
  return 0;
}

// Window size ("width x height") without calling setState inside an effect.
// Turning a phone sideways fires resize, so the pipe switches layout.
function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
const getSize = () => `${window.innerWidth}x${window.innerHeight}`;
const getServerSize = () => "1280x800";

const zero: Box = [0, 0, 0, 0];
const box = (b: Box) => ({ left: b[0], top: b[1], width: b[2], height: b[3] });

export default function PipeNav() {
  const pathname = usePathname();
  const router = useRouter();
  const current = currentIndex(pathname);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<PipeEngine | null>(null);
  const [hits, setHits] = useState<Hits>({ logo: zero, boxes: [zero, zero, zero, zero] });
  const size = useSyncExternalStore(subscribeResize, getSize, getServerSize);
  const [vw, vh] = size.split("x").map(Number);
  // mode: 'full' (laptop), 'top' (phone upright), 'side' (phone sideways). See pipeEngine.js.
  const { mode, spacer, pad, bar } = PipeEngine.layout(vw, vh, PIPE_WIDTH);

  // Create the engine once.
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const engine = new PipeEngine(cv, {
      current: currentIndex(window.location.pathname),
      pipeWidth: PIPE_WIDTH,
      segs: pipeSegments,
      logoSrc: "/gdg-logo.png",
      onHits: (h: Hits) => setHits(h),
    });
    engine.setTint(pipeSegments[currentIndex(window.location.pathname)].rgb);
    engine.tintMix = 1; // start in the page's colour, no fade-in
    engineRef.current = engine;
    // Simple mode: follow the "lite" class on <html> (set by the mode chooser / footer switch)
    const html = document.documentElement;
    const syncLite = () => engine.setLite(html.classList.contains("lite"));
    syncLite();
    const mo = new MutationObserver(syncLite);
    mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    const onScroll = () => engine.setScroll(window.scrollY);
    const onResize = () => engine.resize();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();
    engine.start();
    return () => {
      engine.stop();
      mo.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  // On the home page, the "Join us" bubble counts as current while the
  // community section is on screen.
  const [communityOn, setCommunityOn] = useState(false);
  useEffect(() => {
    const el = document.getElementById("community");
    if (!el) return;
    const io = new IntersectionObserver(([en]) => setCommunityOn(en.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); setCommunityOn(false); };
  }, [pathname]);
  const active = pathname === "/" && communityOn ? 3 : current;

  // Keep the engine in sync with the page: the liquid sits at the current bubble,
  // and all the small bubbles take that page's colour
  // (Home blue, Events red, The team yellow, Join us green).
  useEffect(() => {
    const en = engineRef.current;
    if (!en) return;
    en.setCurrent(active);
    en.setTint(pipeSegments[active].rgb);
  }, [active]);

  // Leave room on the right for the fixed side pipe (none needed in top mode),
  // and mark the page with its pipe layout (CSS uses it: html.pipe-top etc.).
  useEffect(() => {
    const html = document.documentElement;
    html.style.setProperty("--pipe-pad", Math.round(pad) + "px");
    html.classList.remove("pipe-full", "pipe-top", "pipe-side");
    html.classList.add(`pipe-${mode}`);
  }, [pad, mode]);

  // Tell the engine which bubble is hovered or focused (-1 = none).
  const setHover = (i: number) => { const en = engineRef.current; if (en) en.hover = i; };

  // Click: pop the bubble, flush the pipe (the other icons are swept away and
  // come back), then change page. The animation is in pipeEngine.js (pop / flush).
  const go = (e: React.MouseEvent, i: number, href: string) => {
    e.preventDefault();
    const target = href.includes("#") && href.split("#")[0] === pathname ? href.split("#")[1] : null;
    if (i === current && !target) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const finish = () => {
      if (target) document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
      else router.push(href);
    };
    if (engineRef.current) engineRef.current.pop(i + 1, finish);
    else finish();
  };

  return (
    <header>
      {/* Top mode (phone upright): a frosted bar behind the pipe so text scrolling under it stays readable */}
      {mode === "top" && <div aria-hidden="true" className="pipebar" style={{ height: bar }} />}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-30 block h-screen w-screen"
      />
      <nav aria-label="Main">
        <Link
          href="/"
          aria-label="GDG on Campus RVCE home"
          className="navhit"
          style={{ ...box(hits.logo), borderRadius: "50%" }}
          onMouseEnter={() => setHover(0)} onMouseLeave={() => setHover(-1)} onFocus={() => setHover(0)} onBlur={() => setHover(-1)}
        />
        {pipeSegments.map((sg, i) => (
          <Link
            key={sg.name}
            href={sg.href}
            aria-label={sg.name}
            aria-current={i === current ? "page" : undefined}
            className="navhit"
            style={{ ...box(hits.boxes[i]), borderRadius: "50%" }}
            onClick={(e) => go(e, i, sg.href)}
            onMouseEnter={() => setHover(i + 1)} onMouseLeave={() => setHover(-1)} onFocus={() => setHover(i + 1)} onBlur={() => setHover(-1)}
          />
        ))}
      </nav>
      {/* Space at the top of the page for the pipe and its labels */}
      <div aria-hidden="true" style={{ height: spacer }} />
    </header>
  );
}
