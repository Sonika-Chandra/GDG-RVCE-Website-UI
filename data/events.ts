// Mock event data. No backend: edit this file to change what the site shows.
// All events, venues and speakers are sample content.

export type EventType = "Workshop" | "Talk" | "Hackathon" | "Study jam" | "Meetup";
export type EventStatus = "upcoming" | "past";
export type EventMode = "In person" | "Online" | "Hybrid";

export type GdgEvent = {
  slug: string; // URL: /events/<slug>
  title: string;
  type: EventType;
  status: EventStatus;
  start: string; // ISO date-time with IST offset
  day: string; // e.g. "Sat 12 Dec"
  time: string; // e.g. "10:00 am – 1:00 pm IST"
  venue: string;
  mode: EventMode;
  summary: string;
  description?: string[];
  bring?: string[];
  agenda?: { time: string; what: string }[];
  speakers?: { name: string; role: string }[];
  registrationUrl?: string; // external form link (no RSVP counters)
  recap?: { summary: string; highlights: string[]; photos: string[] };
};

// Colours for each event type. Text colours are darker so they pass contrast checks.
export const typeStyle: Record<EventType, { color: string; text: string; light: string; dark: string; onColor: string }> = {
  Workshop: { color: "#FBBC04", text: "#8A5A00", light: "#FDE293", dark: "#E8A600", onColor: "#3D2A00" },
  Talk: { color: "#4285F4", text: "#174EA6", light: "#8AB4F8", dark: "#1A73E8", onColor: "#FFFFFF" },
  Hackathon: { color: "#EA4335", text: "#B31412", light: "#F28B82", dark: "#C5221F", onColor: "#FFFFFF" },
  "Study jam": { color: "#34A853", text: "#0D652D", light: "#81C995", dark: "#188038", onColor: "#FFFFFF" },
  Meetup: { color: "#4285F4", text: "#174EA6", light: "#8AB4F8", dark: "#1A73E8", onColor: "#FFFFFF" },
};

export const events: GdgEvent[] = [
  {
    slug: "build-with-ai",
    title: "Build with AI: Hands-on Workshop",
    type: "Workshop",
    status: "upcoming",
    start: "2026-12-12T10:00:00+05:30",
    day: "Sat 12 Dec",
    time: "10:00 am – 1:00 pm IST",
    venue: "Seminar Hall, RVCE",
    mode: "In person",
    summary: "Build and ship a small AI-powered app in three hours, with mentors at every table.",
    description: [
      "In three hours you'll go from an empty folder to a small working app that calls a generative AI model. Mentors will be on hand at every table, and you'll leave with code on your own GitHub.",
    ],
    bring: ["A laptop with a code editor installed", "A Google account", "Curiosity. No AI experience needed."],
    agenda: [
      { time: "10:00 am", what: "Welcome and setup" },
      { time: "10:20 am", what: "Intro to the Gemini API" },
      { time: "11:00 am", what: "Build session with mentors" },
      { time: "12:30 pm", what: "Demos" },
      { time: "12:55 pm", what: "Wrap-up and photos" },
    ],
    speakers: [
      { name: "Ananya Rao", role: "ML engineer" },
      { name: "Karthik Menon", role: "Developer advocate" },
    ],
    registrationUrl: "#",
  },
  {
    slug: "web-dev-study-jam",
    title: "Web Dev Study Jam",
    type: "Study jam",
    status: "upcoming",
    start: "2026-12-19T17:00:00+05:30",
    day: "Sat 19 Dec",
    time: "5:00 – 7:00 pm IST",
    venue: "Online · Google Meet",
    mode: "Online",
    summary: "Learn modern web basics together: HTML, CSS and your first deployed page.",
    description: ["A relaxed evening session where we learn the building blocks of the web side by side. By the end you'll have your own page live on the internet, with a link to share."],
    bring: ["A laptop with a browser and a code editor", "A GitHub account"],
    agenda: [
      { time: "5:00 pm", what: "How the web works, in 15 minutes" },
      { time: "5:15 pm", what: "HTML and CSS together" },
      { time: "6:15 pm", what: "Deploy your page" },
      { time: "6:45 pm", what: "Show and tell" },
    ],
    speakers: [{ name: "Varun Nair", role: "Web developer, GDG RVCE" }],
    registrationUrl: "#",
  },
  {
    slug: "open-source-101",
    title: "Open Source 101: How to Make Your First Contribution",
    type: "Talk",
    status: "upcoming",
    start: "2027-01-09T16:00:00+05:30",
    day: "Sat 9 Jan",
    time: "4:00 – 5:30 pm IST",
    venue: "Room 204, RVCE",
    mode: "In person",
    summary: "Maintainers share how to find a first issue, open a pull request and grow in open source.",
    description: ["Open source can feel hard to break into. Two maintainers walk through how they got started, how to pick a friendly first issue, and what makes a pull request easy to accept. Stay for live Q&A."],
    bring: ["A GitHub account", "Questions about projects you'd like to join"],
    agenda: [
      { time: "4:00 pm", what: "How we got started" },
      { time: "4:30 pm", what: "Finding a good first issue, live" },
      { time: "5:00 pm", what: "Q&A" },
    ],
    speakers: [
      { name: "Deepak Hegde", role: "Open source maintainer" },
      { name: "Sana Qureshi", role: "Software engineer" },
    ],
    registrationUrl: "#",
  },
  {
    slug: "winter-hackathon",
    title: "Winter Hackathon 2027",
    type: "Hackathon",
    status: "upcoming",
    start: "2027-01-16T09:00:00+05:30",
    day: "Sat 16 Jan",
    time: "24 hours from 9:00 am IST",
    venue: "Main Auditorium + Discord",
    mode: "Hybrid",
    summary: "24 hours to build something useful for the campus. Teams of up to four.",
    description: ["Form a team, pick a campus problem and build a working prototype in 24 hours. Mentors stay through the night, food is on us, and the best projects get demoed to the whole college."],
    bring: ["Laptops and chargers", "Your team (or come solo and we'll match you)", "A sleeping bag if you plan to nap"],
    agenda: [
      { time: "9:00 am", what: "Kick-off and problem statements" },
      { time: "10:00 am", what: "Hacking begins" },
      { time: "8:00 pm", what: "Mentor check-ins" },
      { time: "9:00 am", what: "Final demos and judging" },
    ],
    registrationUrl: "#",
  },
  {
    slug: "design-sprint",
    title: "Design Sprint: From Idea to Prototype",
    type: "Workshop",
    status: "upcoming",
    start: "2027-01-30T10:00:00+05:30",
    day: "Sat 30 Jan",
    time: "10:00 am – 4:00 pm IST",
    venue: "Design Studio, RVCE",
    mode: "In person",
    summary: "Run a one-day design sprint in teams and leave with a clickable prototype.",
    description: [
      "Learn the design sprint method used by product teams: map a problem, sketch solutions, vote, and build a clickable prototype in Figma before the day ends.",
      "No design background needed. Developers, designers and the simply curious all work in mixed teams of five.",
    ],
    bring: ["A laptop with a free Figma account", "Pens and sticky notes are on us"],
    agenda: [
      { time: "10:00 am", what: "Map the problem" },
      { time: "11:00 am", what: "Sketch and vote" },
      { time: "1:00 pm", what: "Lunch" },
      { time: "2:00 pm", what: "Prototype in Figma" },
      { time: "3:30 pm", what: "Test with real users" },
    ],
    speakers: [{ name: "Isha Patel", role: "Design lead, GDG RVCE" }],
    registrationUrl: "#",
  },
  {
    slug: "android-study-jam",
    title: "Android Study Jam",
    type: "Study jam",
    status: "upcoming",
    start: "2027-02-06T17:00:00+05:30",
    day: "Sat 6 Feb",
    time: "5:00 – 7:00 pm IST",
    venue: "Online · Google Meet",
    mode: "Online",
    summary: "Build your first Android app with Kotlin and Jetpack Compose.",
    description: ["A guided online session where you build a small Android app from scratch with Kotlin and Jetpack Compose, then run it on your own phone."],
    bring: ["A laptop with Android Studio installed", "An Android phone (optional)"],
    agenda: [
      { time: "5:00 pm", what: "Kotlin in 20 minutes" },
      { time: "5:20 pm", what: "Your first Compose screen" },
      { time: "6:15 pm", what: "Run it on your phone" },
      { time: "6:45 pm", what: "Share your build" },
    ],
    speakers: [{ name: "Meera Joshi", role: "Android developer, GDG RVCE" }],
    registrationUrl: "#",
  },
  {
    slug: "intro-to-git",
    title: "Intro to Git and GitHub",
    type: "Workshop",
    status: "past",
    start: "2026-11-20T14:00:00+05:30",
    day: "Fri 20 Nov",
    time: "2:00 – 4:00 pm IST",
    venue: "Lab 3, RVCE",
    mode: "In person",
    summary: "From your first commit to your first pull request.",
    description: ["A hands-on lab for first-years: set up Git, make commits, branch, merge and open a pull request on a shared practice repo."],
    agenda: [
      { time: "2:00 pm", what: "Why version control" },
      { time: "2:20 pm", what: "Commits and branches" },
      { time: "3:00 pm", what: "Your first pull request" },
      { time: "3:40 pm", what: "Fixing a merge conflict" },
    ],
    speakers: [{ name: "Sneha Kulkarni", role: "Tech lead, GDG RVCE" }],
    recap: {
      summary: "Over 90 first-years made their first commit, broke a branch on purpose and fixed it again. Thank you to our eight mentors for answering every \"why is it red?\" question.",
      highlights: ["92 students opened their first pull request", "A live merge-conflict rescue on the big screen", "Cheat sheets for every table to take home"],
      photos: ["Mentors helping at a table", "First pull requests on screen", "The whole room after the session"],
    },
  },
  {
    slug: "careers-in-cloud",
    title: "Careers in Cloud: Fireside Chat",
    type: "Talk",
    status: "past",
    start: "2026-11-08T16:00:00+05:30",
    day: "Sun 8 Nov",
    time: "4:00 – 5:30 pm IST",
    venue: "Room 101, RVCE",
    mode: "In person",
    summary: "A conversation about getting started in cloud engineering.",
    description: ["An informal fireside chat with a cloud engineer about what the job really involves, how to land a first internship and how to learn on free credits."],
    speakers: [{ name: "Priya Nandakumar", role: "Cloud engineer" }],
    recap: {
      summary: "A packed room heard how cloud engineers actually spend their day, which skills matter in a first internship and how to build a portfolio on free cloud credits. Thanks to our speaker and the volunteers who kept the questions flowing.",
      highlights: ["Start with one cloud and one real project", "Free-tier credits are enough to learn on", "An hour of questions that ran over time"],
      photos: ["Our speaker on stage", "Questions from the audience", "Volunteers at the welcome desk", "Group photo"],
    },
  },
  {
    slug: "flutter-meetup",
    title: "Flutter Community Meetup",
    type: "Meetup",
    status: "past",
    start: "2026-10-18T15:00:00+05:30",
    day: "Sun 18 Oct",
    time: "3:00 – 5:00 pm IST",
    venue: "Online · YouTube Live",
    mode: "Online",
    summary: "Lightning talks and demos from student Flutter developers.",
    description: ["Six student developers each had seven minutes to show an app they built with Flutter this semester, streamed live for everyone who couldn't make it in person."],
    speakers: [
      { name: "Meera Joshi", role: "Android developer, GDG RVCE" },
      { name: "Rahul Shetty", role: "Student developer" },
    ],
    recap: {
      summary: "Six student developers showed what they built with Flutter this semester, from a canteen ordering app to a bus tracker, and answered questions live on stream.",
      highlights: ["Six lightning talks in one hour", "A canteen app that's now used on campus"],
      photos: ["A live app demo", "The speaker panel"],
    },
  },
];

export const upcomingEvents = events.filter((e) => e.status === "upcoming").sort((a, b) => a.start.localeCompare(b.start));
export const pastEvents = events.filter((e) => e.status === "past").sort((a, b) => b.start.localeCompare(a.start));
export const featuredEvent = upcomingEvents[0];
export const latestRecap = pastEvents.find((e) => e.recap);
export const getEvent = (slug: string) => events.find((e) => e.slug === slug);

// "12" and "DEC" for the date bubbles, always in IST.
export function dateParts(iso: string) {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("en-IN", { day: "2-digit", timeZone: "Asia/Kolkata" }).format(d);
  const mon = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: "Asia/Kolkata" }).format(d).toUpperCase();
  return { day, mon };
}

// Glossy bubble and cover backgrounds built from an event type's colours.
export const bubbleBg = (t: EventType) => {
  // flat brand colour (yellow keeps its bright tone with dark text; the others use the deeper shade for white text)
  const s = typeStyle[t];
  return t === "Workshop" ? s.color : s.dark;
};
export const coverBg = (t: EventType) => {
  const s = typeStyle[t];
  return `radial-gradient(circle at 28% 30%, rgba(255,255,255,.85) 0 5%, rgba(255,255,255,0) 6%), radial-gradient(circle at 72% 62%, rgba(255,255,255,.35) 0 16%, rgba(255,255,255,0) 17%), radial-gradient(circle at 22% 78%, rgba(255,255,255,.28) 0 9%, rgba(255,255,255,0) 10%), radial-gradient(circle at 60% 20%, rgba(255,255,255,.22) 0 7%, rgba(255,255,255,0) 8%), linear-gradient(140deg, ${s.light}, ${s.color} 55%, ${s.dark})`;
};
