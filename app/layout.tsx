import type { Metadata } from "next";
import "./globals.css";
import PipeNav from "@/components/pipe/PipeNav";
import BubbleWall from "@/components/BubbleWall";
import SiteFooter from "@/components/SiteFooter";
import LoadingPipes from "@/components/LoadingPipes";
import ColourScrollbar from "@/components/ColourScrollbar";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.shortName}` },
  description: site.intro,
};

// Runs before the page paints:
// 1. Theme: dark by default. If someone picks light with the footer switch, that choice is
//    saved and used next time (no flash of the wrong theme).
// 2. Loading screen: shows once per browser tab. Later loads in the same tab add "lp-seen",
//    which hides it (see globals.css). Open a new tab to see it again.
// 3. Simple / Immersive: a saved choice of "simple" adds the "lite" class (lighter design).
//    No saved choice yet = first visit: "lp-choose" makes the loading screen ask.
//    A slow-looking device (4 or fewer processor cores, 4 GB or less memory, data saver
//    or reduce-motion on) adds "lp-rec-simple", which marks Simple as recommended.
const themeScript = `(function(){var h=document.documentElement;try{var t=localStorage.getItem('theme');var d=t?t==='dark':true;if(d)h.classList.add('dark');}catch(e){}try{if(sessionStorage.getItem('gdg-intro'))h.classList.add('lp-seen');else sessionStorage.setItem('gdg-intro','1');}catch(e){}try{var m=localStorage.getItem('gdg-mode');if(m==='simple')h.classList.add('lite');if(!m)h.classList.add('lp-choose');var n=navigator,c=n.connection;if((n.hardwareConcurrency||8)<=4||(n.deviceMemory||8)<=4||(c&&c.saveData)||matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('lp-rec-simple');}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Fonts: Fredoka (bubble lettering), Space Grotesk (headings), Inter (body). All Google Fonts, OFL. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap"
        />
      </head>
      <body className="relative flex min-h-full flex-col">
        {/* Accessibility: lets keyboard users jump past the pipe navigation */}
        <a href="#main" className="skip">Skip to content</a>
        <BubbleWall />
        <PipeNav />
        <main id="main" tabIndex={-1} className="relative z-10 flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        {/* Our own blue/red/yellow/green scrollbar (laptops), so the GDG cursor stays on it */}
        <ColourScrollbar />
        {/* Loading screen: four pipes fill blue, red, yellow, green, then it fades away */}
        <LoadingPipes mode="intro" />
      </body>
    </html>
  );
}
