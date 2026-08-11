export type ChapterName = "home" | "about" | "skills" | "projects" | "contact";

export type StorySegmentId =
  | "intro-to-hero"
  | "hero-hold"
  | "hero-to-about"
  | "about-hold"
  | "about-to-skills"
  | "skills-hold"
  | "skills-to-work"
  | "work-discord"
  | "work-transition"
  | "work-rp-oss-job-board"
  | "work-transition-two"
  | "work-re-pause"
  | "work-to-contact"
  | "contact-hold";

type StorySegmentDefinition = {
  id: StorySegmentId;
  heightVh: number;
  chapter: ChapterName;
  label: string;
};

export type StorySegment = StorySegmentDefinition & {
  start: number;
  end: number;
};

const definitions: readonly StorySegmentDefinition[] = [
  { id: "intro-to-hero", heightVh: 220, chapter: "home", label: "Forming the introduction" },
  { id: "hero-hold", heightVh: 110, chapter: "home", label: "Introduction" },
  { id: "hero-to-about", heightVh: 180, chapter: "about", label: "From curiosity to context" },
  { id: "about-hold", heightVh: 160, chapter: "about", label: "About" },
  { id: "about-to-skills", heightVh: 180, chapter: "skills", label: "From context to systems" },
  { id: "skills-hold", heightVh: 150, chapter: "skills", label: "Toolkit" },
  { id: "skills-to-work", heightVh: 160, chapter: "projects", label: "From systems to evidence" },
  { id: "work-discord", heightVh: 140, chapter: "projects", label: "Discord Bot project" },
  { id: "work-transition", heightVh: 125, chapter: "projects", label: "Changing project focus" },
  { id: "work-rp-oss-job-board", heightVh: 140, chapter: "projects", label: "RP OSS Job Board project" },
  { id: "work-transition-two", heightVh: 125, chapter: "projects", label: "Changing project focus again" },
  { id: "work-re-pause", heightVh: 140, chapter: "projects", label: "Re:Pause design project" },
  { id: "work-to-contact", heightVh: 180, chapter: "contact", label: "From evidence to conversation" },
  { id: "contact-hold", heightVh: 120, chapter: "contact", label: "Contact" },
] as const;

export const STORY_HEIGHT_VH = definitions.reduce(
  (total, segment) => total + segment.heightVh,
  0,
);

let cumulativeHeight = 0;
export const STORY_SEGMENTS: readonly StorySegment[] = definitions.map((segment) => {
  const start = cumulativeHeight / STORY_HEIGHT_VH;
  cumulativeHeight += segment.heightVh;
  return {
    ...segment,
    start,
    end: cumulativeHeight / STORY_HEIGHT_VH,
  };
});

export const STORY_SEGMENT_MAP = Object.fromEntries(
  STORY_SEGMENTS.map((segment) => [segment.id, segment]),
) as Record<StorySegmentId, StorySegment>;

const chapterOrder: readonly ChapterName[] = [
  "home",
  "about",
  "skills",
  "projects",
  "contact",
];

export const CHAPTER_RANGES = Object.fromEntries(
  chapterOrder.map((chapter) => {
    const matching = STORY_SEGMENTS.filter((segment) => segment.chapter === chapter);
    return [
      chapter,
      {
        start: matching[0]?.start ?? 0,
        end: matching.at(-1)?.end ?? 1,
      },
    ];
  }),
) as Record<ChapterName, { start: number; end: number }>;

/**
 * Stable landing points for the floating navigation. These are deliberately
 * inside the readable part of each chapter rather than at the start of a
 * transition, where the incoming panel may still be hidden.
 */
export const CHAPTER_DESTINATIONS: Record<ChapterName, number> = {
  home: progressAtSegmentPosition("intro-to-hero", 1),
  about: progressAtSegmentPosition("about-hold", 0.2),
  skills: progressAtSegmentPosition("skills-hold", 0.2),
  projects: progressAtSegmentPosition("work-discord", 0.2),
  contact: progressAtSegmentPosition("contact-hold", 0.2),
};

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function rangeProgress(
  progress: number,
  start: number,
  end: number,
) {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp01((progress - start) / (end - start));
}

export function smoothstep(value: number) {
  const progress = clamp01(value);
  return progress * progress * (3 - 2 * progress);
}

export function getStoryPosition(progress: number) {
  const normalized = clamp01(progress);
  const segment =
    STORY_SEGMENTS.find((candidate) => normalized < candidate.end) ??
    STORY_SEGMENTS[STORY_SEGMENTS.length - 1];
  const chapterRange = CHAPTER_RANGES[segment.chapter];

  return {
    progress: normalized,
    segmentId: segment.id,
    segmentProgress: rangeProgress(normalized, segment.start, segment.end),
    chapterId: segment.chapter,
    chapterProgress: rangeProgress(
      normalized,
      chapterRange.start,
      chapterRange.end,
    ),
  };
}

export function progressAtSegmentPosition(
  segmentId: StorySegmentId,
  localProgress: number,
) {
  const segment = STORY_SEGMENT_MAP[segmentId];
  return segment.start + (segment.end - segment.start) * clamp01(localProgress);
}
