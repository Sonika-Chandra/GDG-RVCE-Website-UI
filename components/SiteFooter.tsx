import Link from "next/link";
import { site } from "@/data/site";
import ThemeToggle from "./ThemeToggle";
import ModeToggle from "./ModeToggle";

export default function SiteFooter() {
  return (
    <footer className="page relative z-10">
      <div className="mt-16 flex flex-wrap justify-between gap-5 border-t border-line pb-24 pt-7 text-sm text-muted">
        <div>
          <span className="font-display font-bold text-fg">{site.name}</span>
          <br />
          {site.disclaimer} Fonts and assets are credited in CREDITS.md.
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <nav aria-label="Footer" className="flex gap-5">
            <Link href="/">Home</Link>
            <Link href="/events">Events</Link>
            <Link href="/team">The team</Link>
          </nav>
          <ModeToggle />
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
