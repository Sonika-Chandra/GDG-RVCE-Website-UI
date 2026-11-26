// Site-wide content. Replace sample text with the official values the organizers share.

export const site = {
  // Use the chapter's official name exactly as shared by the organizers.
  name: "GDG on Campus RVCE",
  shortName: "GDG RVCE",
  headline: "Ideas flow here. Join the current.",
  intro:
    "Workshops, talks, hackathons and study jams run by students at RV College of Engineering. Come build, break and learn with us.",
  // Required by the brand guidelines: the site must not look like an official Google product.
  disclaimer: "A student community. Not an official Google product.",
};

// The four colours of the pipe. Each page owns one colour everywhere on the site:
// Home = blue, Events = red, The team = yellow, Join us = green.
export type PipeSegment = { name: string; href: string; rgb: [number, number, number]; dark: string };

export const pipeSegments: PipeSegment[] = [
  { name: "Home", href: "/", rgb: [66, 133, 244], dark: "#174EA6" },
  { name: "Events", href: "/events", rgb: [234, 67, 53], dark: "#A50E0E" },
  { name: "The team", href: "/team", rgb: [251, 188, 4], dark: "#8A5A00" },
  { name: "Join us", href: "/#community", rgb: [52, 168, 83], dark: "#0D652D" },
];

// Numbers shown as glossy bubbles on the Home page (sample figures).
export const stats = [
  { value: "1,200+", label: "members", color: "#4285F4", dark: "#174EA6" },
  { value: "48", label: "events run", color: "#EA4335", dark: "#A50E0E" },
  { value: "14", label: "study jams", color: "#34A853", dark: "#0D652D" },
  { value: "12", label: "core team", color: "#FBBC04", dark: "#8A5A00" },
];

// "What we do" cards on the Home page.
export const whatWeDo = [
  { type: "Workshop" as const, title: "Workshops", text: "Hands-on sessions where you build something real in an afternoon." },
  { type: "Talk" as const, title: "Talks", text: "Engineers and alumni share what they learned the hard way." },
  { type: "Hackathon" as const, title: "Hackathons", text: "24 hours, a team and a campus problem worth solving." },
  { type: "Study jam" as const, title: "Study jams", text: "Learn a new technology together, at your own pace." },
];

// Community links (Home page). Sample URLs only.
export const communityLinks = [
  { label: "GDG community page", href: "#", description: "Join the chapter", color: "#4285F4" },
  { label: "WhatsApp", href: "#", description: "Chat with members", color: "#EA4335" },
  { label: "Instagram", href: "#", description: "Photos and news", color: "#FBBC04" },
  { label: "LinkedIn", href: "#", description: "Chapter updates", color: "#34A853" },
  { label: "GitHub", href: "#", description: "Community projects", color: "#4285F4" },
];
