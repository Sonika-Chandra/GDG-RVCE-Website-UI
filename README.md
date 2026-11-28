# GDG on Campus RVCE: "Ideas flow here"

> Entry for the **Interface Unlocked UI Design Challenge** by GDG on Campus RVCE.
> A frontend for the community website: **Home**, **Events** (list + event detail) and **Team**.

**Live demo:** https://gdg-rvce-website-ui.vercel.app

> A student community project. Not an official Google product.

## The concept

GDG is where ideas flow, so the site is built around a **glass pipe**. The navigation is a clear 3D pipe
carrying glossy bubbles: the GDG logo, then **Home (blue)**, **Events (red)**, **The team (yellow)**,
and **Join us (green)**. Clicking one flushes the pipe with its colour. As you scroll, the bubbles flow round the bend and settle in a
side pipe that stays on screen, so every page is one tap away without scrolling back up.
Everything else is glassmorphism: frosted panels over slowly drifting coloured balls.

## Screenshots

| Page | Desktop | Mobile |
|------|---------|--------|
| Home | ![Home desktop](docs/screenshots/home-desktop.png) | ![Home mobile](docs/screenshots/home-mobile.png) |
| Events | ![Events desktop](docs/screenshots/events-desktop.png) | ![Events mobile](docs/screenshots/events-mobile.png) |
| Event detail | ![Event desktop](docs/screenshots/event-desktop.png) | ![Event mobile](docs/screenshots/event-mobile.png) |
| Team | ![Team desktop](docs/screenshots/team-desktop.png) | ![Team mobile](docs/screenshots/team-mobile.png) |

Light theme: ![Home light](docs/screenshots/home-light.png)

Loading screen: ![Loading screen](docs/screenshots/loading.png)

## Features

- **Pipe navigation:** floating icon bubbles, hover/focus labels in bubble lettering, coloured liquid that
  marks the current page and follows your pointer, a bubble-pop + colour-flood page transition, and a side
  pipe that keeps all tabs reachable while scrolling. On a phone held upright the pipe is a fixed bar across
  the top with names under the icons; held sideways it becomes the side pipe only.
- **Home:** intro and calls to action, featured event with a live countdown framed by brackets in the GDG logo colours, upcoming events,
  latest recap, community links.
- **Events:** search, an upcoming/past switch and filters, then a glass drum (a hexagon for the 6 upcoming
  events, a triangle for the 3 past ones) that turns by itself or with buttons, swipes and arrow keys, and a big
  card below it for the event at the front. Searching turns the drum to the first match. On phones the drum
  stands upright.
- **Event detail:** cover porthole, key facts, register button, agenda drawn as a pipe, countdown,
  speakers, venue, and recap + gallery for past events.
- **Team:** members as floating bubbles grouped by team; each opens a glass profile card.
- **Dark by default, with a light theme** (switch in the footer; the choice is remembered).
- **Loading screen and Simple / Immersive choice:** four diagonal pipes fill blue, red, yellow, green around
  the logo. On a first visit it then asks: Immersive (full glass and motion) or Simple (no glass blur, 6 still
  background bubbles, half the pipe bubbles at 30 fps, no drum auto-rotate, no loading screen). Slow-looking
  devices get Simple marked as recommended; the footer switch changes it any time.
- **GDG cursor and a four-colour scrollbar** (laptops).
- **Accessibility:** real links under every bubble with fixed click areas, keyboard focus states,
  skip link, labels on all controls, alt text, and full support for "reduce motion" (all animation stops).
- Static mock data only: no backend, analytics or RSVP counters.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) v4
- HTML canvas for the pipe (no animation libraries)
- Deployed on [Vercel](https://vercel.com/)

## Project structure

```
app/
  layout.tsx              Pipe, background, footer, theme script, skip link
  page.tsx                Home
  events/page.tsx         Events list
  events/[slug]/page.tsx  Event detail
  team/page.tsx           Team
  globals.css             Design tokens (colours, fonts), glass, bubbles, dark mode
components/
  pipe/PipeNav.tsx        The pipe navigation (links, hover, click flush)
  pipe/pipeEngine.js      Draws and animates the pipe on a canvas
  HexDrum.tsx             The rotating hexagonal events drum
  EventsExplorer.tsx      Search, filters and scroll-linked preview
  ui.tsx                  Shared text styling: Eyebrow pills, Hl highlights, Tinted glass panels
  TeamBubbles.tsx         Team bubbles + profile dialog
  BracketCountdown.tsx    Live countdown between brackets in the GDG logo colours
  BubbleWall.tsx          Drifting background balls
data/                     Mock content: site.ts, events.ts, team.ts
```

To change content, edit the files in `data/`. To change the look, start with `app/globals.css`.
To make the pipe thicker or thinner, change `PIPE_WIDTH` in `components/pipe/PipeNav.tsx`.

## Setup

Requires Node.js 20.9 or newer.

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`.

## Design note and credits

See [DESIGN_NOTE.md](./DESIGN_NOTE.md) and [CREDITS.md](./CREDITS.md).
