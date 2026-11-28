# Design note

_Draft: edit it into your own words before submitting._

## Concept: ideas flow here

GDG is a place where ideas move between people, so the whole site is built around a **glass pipe**
that carries them. The navigation is the pipe itself: the GDG logo and one glossy bubble per page
float inside it. When you scroll, the bubbles flow round the bend into a side pipe that stays on screen,
so you can reach any page from anywhere without scrolling back to the top.

## Style

A blend of **glassmorphism** and **soft 3D**. Content sits on frosted glass panels; behind them, glossy
balls drift slowly like a phone lock screen. The pipe is a clear 3D tube with highlights and darker edges,
and the bubbles and lettering are glossy and rounded. It is playful but still clean and readable, which
suits an open, friendly student developer community.

## Colour

The four Google colours each have one job, everywhere on the site:
**blue = Home, red = Events, yellow = The team, green = Join us.** They appear on the pipe bubbles, the
liquid that marks the current page, page headings and event types. Text on coloured backgrounds uses
darker shades (for example a dark icon on the yellow bubble) so contrast stays readable in light and dark mode.

## Type

- **Fredoka** for the bubble lettering in the pipe labels (round, friendly).
- **Space Grotesk** for headings (techy, developer feel).
- **Inter** for body text (very readable at small sizes).

## Signature details

- The **pipe navigation**: liquid follows your pointer between bubbles, and clicking a bubble pops it and
  floods the pipe with its colour before the page changes.
- **Bracket countdown:** the time left sits between two brackets drawn in the GDG logo colours (red/blue and green/yellow), which pulse once a second. They are drawn in code; the official logo is never altered.
- **Scroll-linked preview** on the Events page.

## GDG brand guidelines

- Logo: the official GDG logo, used unaltered inside a clear bubble.
- Name: "GDG on Campus RVCE" used consistently.
- Tone: open, friendly, developer-focused. The footer states it is not an official Google product.
- Third-party material: no other companies' logos; fonts credited in CREDITS.md; icons drawn in code.

## Accessibility and responsiveness

- Every bubble has a real link with a fixed click area underneath, reachable by keyboard, with visible focus.
- "Reduce motion" settings are respected: the pipe, bubbles, drum and loading screen all stand still.
- Skip link, labelled controls, alt text for images, readable contrast in both themes.
- On phones the pipe runs down the side of the screen with big tap targets, and layouts stack to one column.

## Feasibility

All content lives in `data/` files, separate from the pages, so the core team could later connect a CMS or
admin panel without redesigning anything. The pipe is one component used on every page.
