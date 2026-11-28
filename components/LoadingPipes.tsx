// LOADING SCREEN: four glass pipes laid diagonally across the page.
// They fill one after another, like the four Google colours being poured in:
//   blue (flows up) → red (flows down) → yellow (flows up) → green (flows down)
// Glossy bubbles ride along in the direction of the flow, and the GDG logo
// sits in a round glass socket in the middle, with a ring of the four colours
// spinning round it like a loading spinner.
//
// mode="intro": shown once per browser tab when the site first opens. It is
//   plain HTML + CSS (no JavaScript needed), so it shows before anything else
//   has loaded, then fades itself out. The theme script in layout.tsx hides it
//   on later page loads in the same tab.
// mode="wait": used by app/loading.tsx while a page is slow to load. The pipes
//   keep filling in a loop until the page is ready.
//
// All the animation is CSS: see the "Loading screen" section in globals.css.
//
// SIMPLE OR IMMERSIVE: on someone's first visit (no saved choice), the loading
// screen doesn't fade by itself. Once the pipes are full it asks how they want to
// explore. The choice is saved, and can be changed later with the footer switch.
// The buttons are wired up by a tiny plain script (below), so they work even
// before the rest of the site's JavaScript has loaded.

// Runs as soon as the HTML arrives: handles the two buttons.
const chooseScript = `(function(){var h=document.documentElement;document.querySelectorAll('[data-gdg-mode]').forEach(function(b){b.addEventListener('click',function(){var m=b.getAttribute('data-gdg-mode');try{localStorage.setItem('gdg-mode',m);}catch(e){}h.classList.toggle('lite',m==='simple');h.classList.remove('lp-choose');h.classList.add('lp-chosen');});});})();`;

// rgb = the colour as "r, g, b" so the CSS can make it see-through (rgba)
const PIPES = [
  { name: "blue", dir: "up", rgb: "66, 133, 244" },
  { name: "red", dir: "down", rgb: "234, 67, 53" },
  { name: "yellow", dir: "up", rgb: "251, 188, 4" },
  { name: "green", dir: "down", rgb: "52, 168, 83" },
] as const;

// Bubbles inside each pipe: left (%), size (px), delay (s), duration (s). Fixed so server and browser match.
const BUBBLES = [
  { x: 12, s: 10, d: 0.0, t: 1.6 }, { x: 30, s: 18, d: 0.5, t: 2.2 }, { x: 52, s: 8, d: 0.2, t: 1.4 },
  { x: 68, s: 24, d: 0.9, t: 2.6 }, { x: 84, s: 12, d: 0.3, t: 1.8 }, { x: 22, s: 6, d: 1.1, t: 1.3 },
  { x: 44, s: 14, d: 1.4, t: 2.0 }, { x: 76, s: 8, d: 0.7, t: 1.5 }, { x: 60, s: 30, d: 1.8, t: 3.0 },
  { x: 8, s: 20, d: 2.1, t: 2.4 }, { x: 90, s: 6, d: 1.6, t: 1.2 }, { x: 36, s: 10, d: 2.4, t: 1.7 },
];

const FILL_GAP = 0.45; // seconds between one pipe starting to fill and the next

export default function LoadingPipes({ mode }: { mode: "intro" | "wait" }) {
  return (
    <div className={`lp lp-${mode}`} role="status" aria-live="polite">
      <span className="sr-only">Loading GDG on Campus RVCE…</span>

      {/* The four diagonal pipes */}
      <div className="lp-rot" aria-hidden="true">
        {PIPES.map((p, i) => (
          <div
            key={p.name}
            className={`lp-pipe lp-${p.dir}`}
            style={{ ["--rgb" as string]: p.rgb, ["--d" as string]: `${i * FILL_GAP}s` }}
          >
            <div className="lp-liq">
              {BUBBLES.map((b, k) => (
                <span
                  key={k}
                  className="lp-b"
                  style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDelay: `-${b.d + i * 0.37}s`, animationDuration: `${b.t}s` }}
                />
              ))}
            </div>
            {/* glass highlights on the tube */}
            <span className="lp-shine" />
          </div>
        ))}
      </div>

      {/* Spinning ring of the four colours around the socket */}
      <div className="lp-ring" aria-hidden="true" />

      {/* The GDG logo in a round glass socket */}
      <div className="lp-socket" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/gdg-logo.png" alt="" width={88} height={63} />
      </div>

      {mode === "intro" && (
        <>
          {/* First visit only: Simple or Immersive (shown by CSS when <html> has "lp-choose") */}
          <div className="lp-choice" role="group" aria-labelledby="lp-choice-title">
            <p id="lp-choice-title" className="lp-choice-title">How would you like to explore?</p>
            <div className="lp-choice-row">
              <button type="button" data-gdg-mode="immersive" className="lp-opt lp-opt-imm">
                <span className="lp-opt-name">Immersive</span>
                <span className="lp-opt-desc">Full glass, motion and bubbles</span>
                <span className="lp-opt-rec">Recommended</span>
              </button>
              <button type="button" data-gdg-mode="simple" className="lp-opt lp-opt-sim">
                <span className="lp-opt-name">Simple</span>
                <span className="lp-opt-desc">Lighter and calmer, for slower phones</span>
                <span className="lp-opt-rec">Recommended for this device</span>
              </button>
            </div>
            <p className="lp-choice-note">You can switch any time at the bottom of the page.</p>
          </div>
          <script dangerouslySetInnerHTML={{ __html: chooseScript }} />
        </>
      )}
    </div>
  );
}
