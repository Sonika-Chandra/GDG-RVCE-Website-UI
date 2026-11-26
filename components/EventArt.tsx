import { coverBg, type EventType } from "@/data/events";

// Illustrated cover art for an event: the type's colour with soft bubbles
// and a big glossy icon. Used instead of photos until real photos exist.
// `variant` shifts the bubbles so gallery tiles don't all look the same.

function Icon({ type }: { type: EventType }) {
  const common = { fill: "none", stroke: "#FFFFFF", strokeWidth: 3.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (type) {
    case "Workshop": // laptop with code
      return (
        <g {...common}>
          <rect x="14" y="16" width="52" height="34" rx="4" fill="rgba(255,255,255,.18)" />
          <path d="M6 58h68l-5 6H11z" fill="rgba(255,255,255,.9)" stroke="none" />
          <path d="M30 28l-6 5 6 5M50 28l6 5-6 5M43 25l-6 16" />
        </g>
      );
    case "Talk": // microphone
    case "Meetup":
      return (
        <g {...common}>
          <rect x="30" y="10" width="20" height="34" rx="10" fill="rgba(255,255,255,.9)" stroke="none" />
          <path d="M22 36a18 18 0 0 0 36 0M40 54v10M30 66h20" />
        </g>
      );
    case "Hackathon": // lightning bolt
      return <path d="M46 6L20 44h18l-6 30 28-42H42z" fill="rgba(255,255,255,.92)" />;
    default: // Study jam: open book
      return (
        <g {...common}>
          <path d="M40 22c-8-6-20-7-30-5v42c10-2 22-1 30 5 8-6 20-7 30-5V17c-10-2-22-1-30 5z" fill="rgba(255,255,255,.18)" />
          <path d="M40 22v42M17 28c6-1 12 0 17 3M17 38c6-1 12 0 17 3M46 31c5-3 11-4 17-3M46 41c5-3 11-4 17-3" />
        </g>
      );
  }
}

export default function EventArt({
  type,
  label,
  variant = 0,
  className = "",
  iconSize = 40,
  round = false,
}: {
  type: EventType;
  label: string; // alt text
  variant?: number;
  className?: string;
  iconSize?: number; // % of the box
  round?: boolean;
}) {
  const shift = [0, 18, -14, 9][variant % 4];
  // Each variant places the icon differently so gallery tiles look distinct
  const spot = [
    { x: 50, y: 50, s: 1, r: 0 },
    { x: 36, y: 42, s: 0.85, r: -10 },
    { x: 62, y: 46, s: 1.15, r: 8 },
    { x: 46, y: 58, s: 0.95, r: -4 },
  ][variant % 4];
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative overflow-hidden ${round ? "rounded-full" : ""} ${className}`}
      style={{ background: coverBg(type), backgroundPosition: `${shift}% ${-shift}%` }}
    >
      <svg
        viewBox="0 0 80 80"
        aria-hidden="true"
        className="absolute drop-shadow-[0_6px_14px_rgba(0,0,0,.18)]"
        style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${iconSize * spot.s}%`, height: `${iconSize * spot.s}%`, transform: `translate(-50%,-50%) rotate(${spot.r}deg)` }}
      >
        <Icon type={type} />
      </svg>
      <div className="pointer-events-none absolute left-[14%] top-[8%] h-[24%] w-[46%] rounded-full bg-gradient-to-b from-white/45 to-white/0" />
    </div>
  );
}
