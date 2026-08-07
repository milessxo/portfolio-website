import type { Project } from "@/types/content";

export const projects: Project[] = [
  {
    slug: "discord-bot",
    name: "Multifunctional Discord Bot",
    type: "Individual project",
    year: "Project evidence in preparation",
    summary:
      "A configurable community bot that connects Discord with livestream and game data.",
    role:
      "Independent developer - product design, bot logic, API integrations, data modelling, and supporting web services.",
    technologies: [
      "JavaScript",
      "Node.js",
      "Discord.js",
      "MongoDB",
      "Mongoose",
      "Express",
      "Twitch API",
      "Valorant API",
    ],
    overview:
      "A multifunctional Discord bot designed to bring community management, streaming updates, and player data into one cohesive server experience.",
    audience:
      "Discord communities that need moderation, livestream updates, and game information in one place.",
    problem:
      "Community features, streaming updates, and player information were spread across separate actions and services.",
    process: [
      "Mapped the server features and command responsibilities.",
      "Connected Discord interactions to external livestream and game data.",
      "Modelled user-linked data so the bot could respond with relevant information.",
    ],
    features: [
      "Slash commands",
      "Automated welcome messages",
      "Interactive role verification",
      "Configurable server features",
      "Twitch livestream notifications",
      "Valorant IGN registration",
      "Rank and match-record checking",
      "User-linked game data storage",
    ],
    outcome:
      "Project evidence and a verified outcome statement are being prepared. No performance claims have been added without supporting data.",
    challenges: [
      "Keeping multiple APIs and server-specific settings understandable.",
      "Designing commands that remain useful as the community grows.",
    ],
    reflection:
      "The project strengthened my interest in building tools where product design and backend logic need to work together.",
    media: [
      {
        type: "image",
        alt: "Discord bot interface preview placeholder",
        caption: "Discord screenshots and command examples coming soon",
        placeholder: true,
      },
    ],
    evidenceReady: false,
  },
  {
    slug: "study-buddy",
    name: "Study Buddy",
    type: "Two-person project",
    year: "Project evidence in preparation",
    summary:
      "A full-stack platform for creating, finding, and managing collaborative study sessions.",
    role:
      "Full-stack developer. Work was shared across the React frontend, Node.js and Express backend, and MySQL database.",
    technologies: ["React", "Node.js", "Express", "MySQL", "REST API"],
    overview:
      "Study Buddy helps students organize study sessions by module while keeping ownership and protected actions clear throughout the experience.",
    audience:
      "Students looking for structured study sessions with classmates around specific modules.",
    problem:
      "Students needed a clearer way to find and manage collaborative study sessions without losing ownership of protected actions.",
    process: [
      "Separated public session discovery from protected host actions.",
      "Connected the React interface to a Node.js and Express REST API.",
      "Used database ownership checks to keep create, edit, and delete actions scoped correctly.",
    ],
    features: [
      "User registration and login",
      "Create, view, edit, and delete study sessions",
      "Module filtering",
      "Host information",
      "Ownership checks",
      "Protected create, edit, and delete actions",
      "REST API integration",
      "Deployment support",
    ],
    outcome:
      "Final screenshots, deployment links, and an evidence-based outcome statement are coming soon.",
    challenges: [
      "Keeping shared work consistent across frontend, backend, and database layers.",
      "Making protected actions understandable to users without adding friction.",
    ],
    reflection:
      "This project helped me practise the connection between a clear interface and dependable full-stack behaviour.",
    media: [
      {
        type: "image",
        alt: "Study Buddy application preview placeholder",
        caption: "Application mock-ups coming soon",
        placeholder: true,
      },
    ],
    evidenceReady: false,
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);
