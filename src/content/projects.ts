import type { Project } from "@/types/content";

export const projects: Project[] = [
  {
    slug: "rp-oss-job-board",
    name: "RP OSS Job Board",
    type: "Final Year Project / Group project",
    category: "app-development",
    evidenceStatus: "verified",
    visibility: "published",
    year: "2026",
    summary:
      "A role-based job portal that helps Republic Polytechnic students and alumni explore opportunities while giving employers a structured way to manage their listings and applicants.",
    role:
      "Employer workstream owner - designed and built the employer-facing frontend, backend APIs, and database flows; implemented the AI chatbot; and delivered email flows for jobseeker sign-up and employer notifications.",
    technologies: [
      "React",
      "JavaScript",
      "Node.js",
      "Express.js",
      "Firebase",
      "Firestore",
      "Firebase Admin SDK",
      "Nodemailer",
    ],
    overview:
      "RP OSS Job Board is a full-stack team project for the Republic Polytechnic Office of Student Support. It replaces manual, SharePoint-based job-opportunity handling with a centralised experience for jobseekers, employers, and administrators.",
    technicalImplementation:
      "The application uses a React frontend with React Router, an Express.js API, and Firebase services for authentication and data management. The employer workstream connects listing and application interfaces to backend and database operations, while the chatbot and email workflows support timely guidance and communication.",
    audience:
      "Republic Polytechnic PET and CET students, alumni, employers posting opportunities, and RP OSS administrators reviewing listings and access.",
    problem:
      "Managing opportunities through SharePoint-based file storage required manual processing and made it harder for jobseekers, employers, and administrators to complete their tasks in one connected place.",
    process: [
      "Mapped the distinct needs and permissions of jobseekers, employers, and administrators.",
      "Designed the employer dashboard around listing status, profile readiness, applications, and actions requiring attention.",
      "Built the employer-facing UI, backend endpoints, and database flows so employers could manage opportunities and incoming applications.",
      "Added role-aware chatbot support and email delivery for jobseeker sign-up and employer communication.",
      "Tested and refined the integrated flows with the team, including search, listing management, applications, and administrative review.",
    ],
    features: [
      "Jobseeker job browsing, keyword search, filters, and applications",
      "Employer dashboard with listing status, profile readiness, and application visibility",
      "Employer job creation and listing management",
      "Role-based access for jobseekers, employers, and administrators",
      "Administrator review and approval states for listings",
      "AI chatbot support across user roles",
      "Email delivery for jobseeker sign-up and employer notifications",
    ],
    outcome:
      "Delivered and demonstrated a connected job portal with separate jobseeker, employer, and administrator experiences. My contribution made the employer workflow usable end-to-end, from the frontend interface through backend and database flows, with chatbot and email support integrated into the wider product.",
    challenges: [
      "Keeping independently developed modules visually consistent while integrating them into one role-based product.",
      "Connecting employer-facing interfaces reliably to backend, database, chatbot, and email workflows.",
      "Balancing the different needs of employers, jobseekers, and administrators without exposing the wrong actions to the wrong role.",
    ],
    reflection:
      "This project taught me how much detail is involved in turning a role-specific interface into a dependable full-stack workflow, especially when frontend, backend, data, AI support, and email delivery must work together.",
    media: [
      {
        type: "image",
        src: "/images/rp-oss-job-board/employer-dashboard.png",
        alt: "RP OSS Job Board employer dashboard with listing statuses, application totals, priority actions, and company profile readiness",
        caption: "Employer dashboard brings listing status, applications, and profile readiness into one workspace",
        placeholder: false,
        width: 1247,
        height: 1005,
      },
      {
        type: "image",
        src: "/images/rp-oss-job-board/employer-listings.png",
        alt: "RP OSS Job Board employer listings page showing job management controls and listing information",
        caption: "Employers can monitor and manage their job opportunities",
        placeholder: false,
        width: 1247,
        height: 861,
      },
      {
        type: "image",
        src: "/images/rp-oss-job-board/jobseeker-home.png",
        alt: "RP OSS Job Board homepage with job search controls, filters, and featured opportunities",
        caption: "Jobseeker home combines search, filters, and featured roles",
        placeholder: false,
        width: 1247,
        height: 2134,
      },
      {
        type: "image",
        src: "/images/rp-oss-job-board/jobseeker-search.png",
        alt: "RP OSS Job Board jobseeker search view with filtering controls and job opportunity cards",
        caption: "Search and filtering help jobseekers narrow relevant opportunities",
        placeholder: false,
        width: 1247,
        height: 2912,
      },
      {
        type: "image",
        src: "/images/rp-oss-job-board/application-success.png",
        alt: "RP OSS Job Board confirmation screen showing that a job application was submitted successfully",
        caption: "Application confirmation provides a clear completion state for jobseekers",
        placeholder: false,
        width: 928,
        height: 900,
      },
      {
        type: "image",
        src: "/images/rp-oss-job-board/admin-dashboard.png",
        alt: "RP OSS Job Board administrator dashboard with job, employer, and submission management areas",
        caption: "Administrator view supports oversight of the shared platform",
        placeholder: false,
        width: 1247,
        height: 1523,
      },
    ],
    repositoryUrl: "https://github.com/awshengyou/FYP-Job-Portal",
    evidenceReady: true,
  },
  {
    slug: "discord-bot",
    name: "Multifunctional Discord Bot",
    type: "Individual project",
    category: "app-development",
    evidenceStatus: "verified",
    visibility: "published",
    year: "Aug 2025",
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
    technicalImplementation:
      "The bot loads command modules from a commands directory, registers Discord slash commands, and routes interactions to feature-specific handlers. Discord.js handles embeds, buttons, and select menus; MongoDB with Mongoose stores user-linked Valorant IGNs; Twitch and Valorant APIs provide external service data.",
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
      "Implemented and demonstrated a working Discord bot with slash commands for 8-ball responses, Valorant IGN registration, rank and match-record lookup, and IGN deletion. The repository also contains Twitch notifications, welcome messages, role verification, and MongoDB-backed user data.",
    challenges: [
      "Keeping multiple APIs and server-specific settings understandable.",
      "Designing commands that remain useful as the community grows.",
    ],
    reflection:
      "The project strengthened my interest in building tools where product design and backend logic need to work together.",
    media: [
      {
        type: "image",
        src: "/images/discord-bot/command-list.png",
        alt: "Discord command picker showing the bot's 8ball and Valorant slash commands",
        caption: "Slash command menu for 8ball and Valorant features",
        placeholder: false,
        width: 641,
        height: 394,
      },
      {
        type: "image",
        src: "/images/discord-bot/eight-ball-result.png",
        alt: "Discord embed showing an 8-ball question and answer response",
        caption: "8-ball response embed",
        placeholder: false,
        width: 436,
        height: 282,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-rank-region-option.png",
        alt: "Discord Valorant rank command showing the region selection option",
        caption: "Valorant rank region selection",
        placeholder: false,
        width: 600,
        height: 359,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-rank-ign-option.png",
        alt: "Discord Valorant rank command showing the optional IGN field",
        caption: "Optional Valorant IGN input",
        placeholder: false,
        width: 1072,
        height: 223,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-rank-result.png",
        alt: "Discord embed showing the current Valorant rank response",
        caption: "Current rank response",
        placeholder: false,
        width: 406,
        height: 192,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-record-result.png",
        alt: "Discord embed showing today's Valorant match record response",
        caption: "Daily match record response",
        placeholder: false,
        width: 389,
        height: 186,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-register-option.png",
        alt: "Discord Valorant register command showing the IGN field",
        caption: "Valorant IGN registration",
        placeholder: false,
        width: 397,
        height: 116,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-delete-picker.png",
        alt: "Discord Valorant delete command showing the registered IGN picker",
        caption: "Registered IGN deletion picker",
        placeholder: false,
        width: 611,
        height: 172,
      },
      {
        type: "image",
        src: "/images/discord-bot/valorant-delete-result.png",
        alt: "Discord confirmation message showing a deleted Valorant IGN",
        caption: "IGN deletion confirmation",
        placeholder: false,
        width: 424,
        height: 114,
      },
    ],
    repositoryUrl: "https://github.com/milessxo/DISCORD-BOT",
    evidenceReady: true,
  },
  {
    slug: "re-pause",
    name: "Re:Pause",
    type: "Individual UX/UI design project",
    category: "design",
    evidenceStatus: "verified",
    visibility: "published",
    year: "2026",
    summary:
      "A mobile prototype of short, calming mini-games that help students and working adults reset during study or work breaks.",
    role:
      "Independent designer responsible for UX research, personas, journeys, ideation, wireframes, UI design, Figma prototyping, and usability testing.",
    technologies: ["Figma", "UX Research", "UX Design", "UI Design", "Prototyping", "Usability Testing"],
    overview:
      "Re:Pause is a mobile-app concept for quick, low-pressure mini-games that give people a meaningful mental reset without drawing them into a long or overstimulating break.",
    technicalImplementation:
      "Designed as an interactive high-fidelity Figma prototype with a defined onboarding, game-selection, gameplay, completion, profile, and settings flow.",
    audience:
      "Polytechnic students and working adults who need short, calming breaks during focused work.",
    problem:
      "People can feel mentally fatigued during long study or work sessions, while many existing break activities are either too time-consuming or too stimulating to restore focus.",
    process: [
      "Ran an online survey, informal user interviews, and a competitive review of relaxation and game apps.",
      "Synthesised the research into student and working-adult personas, user stories, and a mental-reset journey.",
      "Explored the concept through hand-drawn sketches, low-fidelity wireframes, a user flow, and a sitemap.",
      "Built a high-fidelity Figma prototype and UI kit around calm visuals, low-effort interaction, and one-tap game access.",
      "Tested the prototype with two participants, then increased button visibility, improved success feedback, and simplified returning home.",
    ],
    features: [
      "Onboarding with log-in and sign-up entry points",
      "Short, tap-based mini-games designed for under-five-minute breaks",
      "Game information and clear play instructions",
      "In-game progress feedback and a completion state",
      "Profile, recommendations, and settings screens",
      "Persistent home and settings navigation",
    ],
    outcome:
      "Two usability-test participants found the prototype calming and easy to navigate, with clear instructions and an appreciated short session length. The final prototype incorporated their feedback on button visibility, success feedback, and the route back home.",
    challenges: [
      "Creating an activity that feels restorative rather than competitive or distracting.",
      "Keeping game instructions and feedback clear without adding cognitive load.",
    ],
    reflection:
      "Re:Pause reinforced how research, interaction design, and visual restraint can work together to make a digital product feel calmer and easier to use.",
    media: [
      {
        type: "image",
        src: "/images/re-pause/onboarding.png",
        alt: "Re:Pause onboarding screen with the app logo, a game-controller visual, and log-in and sign-up buttons",
        caption: "Onboarding introduces the app's reset-focused purpose and entry points",
        placeholder: false,
        width: 402,
        height: 840,
      },
      {
        type: "image",
        src: "/images/re-pause/game-overview.png",
        alt: "Re:Pause game information screen for Tap the Shape with instructions, category, and a play button",
        caption: "Game information keeps the interaction and expected effort clear before play",
        placeholder: false,
        width: 402,
        height: 842,
      },
      {
        type: "image",
        src: "/images/re-pause/gameplay.png",
        alt: "Re:Pause Tap the Shape gameplay screen with coloured geometric shapes and a progress bar",
        caption: "The tap-based game uses a simple prompt and visible progress feedback",
        placeholder: false,
        width: 402,
        height: 874,
      },
      {
        type: "image",
        src: "/images/re-pause/completion.png",
        alt: "Re:Pause completion screen with a Nice work message, points total, and Return home button",
        caption: "Completion feedback gives users a clear, low-friction return path",
        placeholder: false,
        width: 402,
        height: 874,
      },
      {
        type: "image",
        src: "/images/re-pause/profile.png",
        alt: "Re:Pause profile screen showing a user avatar, progress statistics, and recommended games",
        caption: "Profile combines progress context with recommendations for the next short break",
        placeholder: false,
        width: 402,
        height: 842,
      },
      {
        type: "image",
        src: "/images/re-pause/settings.png",
        alt: "Re:Pause settings screen with account details, language, and push notification controls",
        caption: "Settings keeps account choices and notifications straightforward",
        placeholder: false,
        width: 402,
        height: 874,
      },
    ],
    demoUrl: "https://www.figma.com/proto/vJhn3ej744o7uUO92FZA6i/C218_FA-Re-Pause-?node-id=13-50&p=f&t=DtRYyFhuKYgPyW2f-1&scaling=scale-down&content-scaling=fixed&page-id=4%3A2&starting-point-node-id=11%3A2",
    evidenceReady: true,
  },
];

export const getProject = (slug: string) =>
  projects.find((project) => project.slug === slug);

const publishedProjectOrder = [
  "discord-bot",
  "rp-oss-job-board",
  "re-pause",
] as const;

export const publishedProjects = publishedProjectOrder.flatMap((slug) => {
  const project = projects.find((candidate) => candidate.slug === slug);
  return project?.visibility === "published" ? [project] : [];
});

/**
 * Reserved visual slots for future work. These are intentionally separate
 * from `publishedProjects` so they can appear in the story without creating
 * unfinished case-study routes, metadata, or navigation links.
 */
export const workItems = publishedProjects;

export const getPublishedProject = (slug: string) =>
  publishedProjects.find((project) => project.slug === slug);
