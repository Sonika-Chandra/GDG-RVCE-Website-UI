// Mock team data. Sample names only: replace with the real team.
import type { EventType } from "./events";

export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  skills?: string[];
  links?: { github?: string; linkedin?: string };
};

export type TeamGroup = {
  name: string;
  blurb: string;
  colorType: EventType; // reuses the event colour set: Talk = blue, Hackathon = red, Workshop = yellow, Study jam = green
  members: TeamMember[];
};

export const teamGroups: TeamGroup[] = [
  {
    name: "Leads",
    blurb: "Steering the chapter and its partners.",
    colorType: "Talk",
    members: [
      { name: "Aditi Sharma", role: "Chapter lead", skills: ["Kotlin", "Public speaking"], bio: "Third-year CSE student who started the chapter's first study jam. Loves Kotlin and long whiteboard sessions.", links: { github: "#", linkedin: "#" } },
      { name: "Rohan Iyer", role: "Co-lead", skills: ["Partnerships", "Google Cloud"], bio: "Handles partnerships and speakers. Will happily talk about cloud computing and cricket for hours.", links: { linkedin: "#" } },
    ],
  },
  {
    name: "Tech",
    blurb: "Building the projects, workshops and this website.",
    colorType: "Hackathon",
    members: [
      { name: "Sneha Kulkarni", role: "Tech lead", skills: ["TensorFlow", "Python"], bio: "Leads the tech team and mentors at every workshop. Currently obsessed with on-device ML.", links: { github: "#", linkedin: "#" } },
      { name: "Varun Nair", role: "Web developer", skills: ["Next.js", "Web performance"], bio: "Builds the chapter's websites. Believes every page should load in under a second.", links: { github: "#" } },
      { name: "Meera Joshi", role: "Android developer", skills: ["Kotlin", "Jetpack Compose"], bio: "Android developer who has shipped two apps to the Play Store. Runs the Android study jams.", links: { github: "#" } },
      { name: "Arjun Reddy", role: "Cloud and DevOps", skills: ["Docker", "CI/CD"], bio: "Keeps our projects deployed and running. Enjoys automating anything he has to do twice.", links: { github: "#", linkedin: "#" } },
    ],
  },
  {
    name: "Design",
    blurb: "Shaping how everything looks and feels.",
    colorType: "Workshop",
    members: [
      { name: "Isha Patel", role: "Design lead", skills: ["Figma", "Branding"], bio: "Leads design for events and social media. Sketches everything on paper first.", links: { linkedin: "#" } },
      { name: "Kabir Das", role: "UI designer", skills: ["UI design", "Accessibility"], bio: "UI designer who prototypes in Figma and checks every colour for contrast.", links: { linkedin: "#" } },
      { name: "Nidhi Bhat", role: "Graphic designer", skills: ["Illustration", "Print"], bio: "Makes the posters, stickers and banners you see around campus." },
    ],
  },
  {
    name: "Community and events",
    blurb: "Running events and welcoming new members.",
    colorType: "Study jam",
    members: [
      { name: "Tanvi Hegde", role: "Events lead", skills: ["Event planning", "Logistics"], bio: "Plans every event from booking halls to ordering pizza. Has never missed a deadline.", links: { linkedin: "#" } },
      { name: "Siddharth Rao", role: "Community manager", skills: ["Community", "Discord"], bio: "Welcomes new members and runs the community chat. Ask him anything." },
      { name: "Pooja Shenoy", role: "Social media", skills: ["Photography", "Social media"], bio: "Runs our Instagram and LinkedIn, and takes most of the event photos." },
    ],
  },
];

// Small numbers for the Team page header (sample figures).
export const teamStats = [
  { value: "12", label: "people" },
  { value: "4", label: "teams" },
  { value: "3", label: "years running" },
];

export const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2);
