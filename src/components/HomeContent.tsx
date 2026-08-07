"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { certifications } from "@/content/certifications";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import {
  STORY_SEGMENTS,
  STORY_SEGMENT_MAP,
  progressAtSegmentPosition,
  rangeProgress,
  smoothstep,
  type ChapterName,
} from "@/experience/storyConfig";
import { useScrollProgress } from "./ScrollProgressProvider";

type PanelSide = "left" | "right";

type PanelTimeline = {
  side: PanelSide;
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
};

function pointInSegment(segmentId: keyof typeof STORY_SEGMENT_MAP, local: number) {
  return progressAtSegmentPosition(segmentId, local);
}

const panelTimelines: Record<ChapterName, PanelTimeline> = {
  home: {
    side: "left",
    enterStart: 0,
    enterEnd: 0,
    exitStart: pointInSegment("hero-to-about", 0.05),
    exitEnd: pointInSegment("hero-to-about", 0.38),
  },
  about: {
    side: "right",
    enterStart: pointInSegment("hero-to-about", 0.42),
    enterEnd: pointInSegment("hero-to-about", 0.74),
    exitStart: pointInSegment("about-to-skills", 0.05),
    exitEnd: pointInSegment("about-to-skills", 0.38),
  },
  skills: {
    side: "left",
    enterStart: pointInSegment("about-to-skills", 0.42),
    enterEnd: pointInSegment("about-to-skills", 0.74),
    exitStart: pointInSegment("skills-to-work", 0.05),
    exitEnd: pointInSegment("skills-to-work", 0.38),
  },
  projects: {
    side: "right",
    enterStart: pointInSegment("skills-to-work", 0.42),
    enterEnd: pointInSegment("skills-to-work", 0.74),
    exitStart: pointInSegment("work-to-contact", 0.05),
    exitEnd: pointInSegment("work-to-contact", 0.38),
  },
  contact: {
    side: "left",
    enterStart: pointInSegment("work-to-contact", 0.42),
    enterEnd: pointInSegment("work-to-contact", 0.74),
    exitStart: 1,
    exitEnd: 1,
  },
};

function getPanelPresentation(progress: number, chapter: ChapterName) {
  const timeline = panelTimelines[chapter];
  const direction = timeline.side === "left" ? -1 : 1;

  if (chapter === "home" && progress <= timeline.exitStart) {
    return { opacity: 1, shift: 0 };
  }

  if (progress < timeline.enterStart) {
    return { opacity: 0, shift: direction * 12 };
  }

  if (progress < timeline.enterEnd) {
    const local = smoothstep(
      rangeProgress(progress, timeline.enterStart, timeline.enterEnd),
    );
    return { opacity: local, shift: direction * 12 * (1 - local) };
  }

  if (progress <= timeline.exitStart) {
    return { opacity: 1, shift: 0 };
  }

  if (progress < timeline.exitEnd) {
    const local = smoothstep(
      rangeProgress(progress, timeline.exitStart, timeline.exitEnd),
    );
    return { opacity: 1 - local, shift: direction * -12 * local };
  }

  return { opacity: 0, shift: direction * -12 };
}

function usePanelMotion(chapter: ChapterName) {
  const sectionRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { snapshot, runtimeRef, subscribeFrame } = useScrollProgress();

  useEffect(() => {
    const section = sectionRef.current;
    const surface = surfaceRef.current;
    if (!section || !surface) return;

    if (!snapshot.desktopStory) {
      surface.style.removeProperty("opacity");
      surface.style.removeProperty("transform");
      surface.style.removeProperty("visibility");
      surface.style.removeProperty("pointer-events");
      section.inert = false;
      section.removeAttribute("aria-hidden");
      return;
    }

    const update = () => {
      const { opacity, shift } = getPanelPresentation(
        runtimeRef.current.displayProgress,
        chapter,
      );
      surface.style.opacity = opacity.toFixed(4);
      surface.style.transform = `translate3d(${shift.toFixed(3)}%, 0, 0)`;
      surface.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
      surface.style.pointerEvents = opacity >= 0.96 ? "auto" : "none";
      const inactive = opacity < 0.96;
      section.inert = inactive;
      if (inactive) section.setAttribute("aria-hidden", "true");
      else section.removeAttribute("aria-hidden");
    };

    update();
    return subscribeFrame(update);
  }, [chapter, runtimeRef, snapshot.desktopStory, subscribeFrame]);

  return { sectionRef, surfaceRef };
}

function SectionLabel({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return (
    <p className="eyebrow section-label">
      <span>{number}</span> {children}
    </p>
  );
}

function StoryPanel({
  chapter,
  id,
  labelledBy,
  children,
}: {
  chapter: ChapterName;
  id: string;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const { sectionRef, surfaceRef } = usePanelMotion(chapter);
  const side = panelTimelines[chapter].side;

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`story-panel story-panel--${chapter} story-panel--${side}`}
      aria-labelledby={labelledBy}
      data-scroll-chapter={chapter}
    >
      <div ref={surfaceRef} className="story-panel__surface">
        <div className="story-panel__content">{children}</div>
      </div>
    </section>
  );
}

function StoryAction({
  segment,
  className,
  children,
}: {
  segment: Parameters<typeof progressAtSegmentPosition>[0];
  className: string;
  children: React.ReactNode;
}) {
  const { snapshot, scrollToProgress } = useScrollProgress();
  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (!snapshot.desktopStory) return;
      event.preventDefault();
      scrollToProgress(progressAtSegmentPosition(segment, 0.5), "smooth");
    },
    [scrollToProgress, segment, snapshot.desktopStory],
  );

  const hash = segment.includes("work") ? "#projects" : "#contact";
  return (
    <a className={className} href={hash} onClick={handleClick}>
      {children}
    </a>
  );
}

function WorkProjects() {
  const firstRef = useRef<HTMLElement>(null);
  const secondRef = useRef<HTMLElement>(null);
  const { snapshot, runtimeRef, subscribeFrame } = useScrollProgress();

  useEffect(() => {
    const first = firstRef.current;
    const second = secondRef.current;
    if (!first || !second) return;

    if (!snapshot.desktopStory) {
      for (const item of [first, second]) {
        item.style.removeProperty("opacity");
        item.style.removeProperty("transform");
        item.style.removeProperty("visibility");
        item.inert = false;
      }
      return;
    }

    const transition = STORY_SEGMENT_MAP["work-transition"];
    const update = () => {
      const local = rangeProgress(
        runtimeRef.current.displayProgress,
        transition.start,
        transition.end,
      );
      const firstExit = smoothstep(rangeProgress(local, 0.08, 0.46));
      const secondEnter = smoothstep(rangeProgress(local, 0.54, 0.92));

      first.style.opacity = (1 - firstExit).toFixed(4);
      first.style.transform = `translate3d(0, ${(-8 * firstExit).toFixed(3)}%, 0)`;
      first.style.visibility = firstExit >= 0.999 ? "hidden" : "visible";
      first.inert = firstExit > 0.04;

      second.style.opacity = secondEnter.toFixed(4);
      second.style.transform = `translate3d(0, ${(8 * (1 - secondEnter)).toFixed(3)}%, 0)`;
      second.style.visibility = secondEnter <= 0.001 ? "hidden" : "visible";
      second.inert = secondEnter < 0.96;
    };

    update();
    return subscribeFrame(update);
  }, [runtimeRef, snapshot.desktopStory, subscribeFrame]);

  return (
    <div className="work-projects">
      {projects.slice(0, 2).map((project, index) => (
        <article
          ref={index === 0 ? firstRef : secondRef}
          className="work-project"
          key={project.slug}
        >
          <div className="project-meta">
            <span>0{index + 1} / {project.type}</span>
            <span>{project.year}</span>
          </div>
          <h3>{project.name}</h3>
          <p className="project-summary">{project.summary}</p>
          <dl className="project-facts">
            <div>
              <dt>Problem</dt>
              <dd>{project.problem}</dd>
            </div>
            <div>
              <dt>My role</dt>
              <dd>{project.role}</dd>
            </div>
          </dl>
          <div className="tags" aria-label={`${project.name} technologies`}>
            {project.technologies.slice(0, 5).map((technology) => (
              <span key={technology}>{technology}</span>
            ))}
          </div>
          <Link className="text-link" href={`/projects/${project.slug}`}>
            Read case study <span aria-hidden="true">→</span>
          </Link>
        </article>
      ))}
    </div>
  );
}

function MobileIntermission({ children }: { children: React.ReactNode }) {
  return (
    <div className="mobile-intermission" aria-hidden="true">
      <span>{children}</span>
    </div>
  );
}

export function HomeContent() {
  const { snapshot } = useScrollProgress();
  const storyClass = snapshot.desktopStory
    ? "home-story home-story--pinned"
    : "home-story home-story--flow";

  return (
    <div className={storyClass}>
      <div className="story-stage">
        <StoryPanel chapter="home" id="home" labelledBy="hero-title">
          <p className="eyebrow">Hello, I&apos;m</p>
          <h1 id="hero-title">
            <span>Aw Sheng</span>
            <span>You.</span>
          </h1>
          <p className="hero-role">{profile.title}</p>
          <p className="hero-tagline">{profile.tagline}</p>
          <p className="hero-intro">
            I move between visual systems and working code to make digital
            products feel clear, useful, and considered.
          </p>
          <div className="hero-actions">
            <StoryAction className="button button--solid" segment="work-discord">
              View selected work <span aria-hidden="true">↘</span>
            </StoryAction>
            <StoryAction className="text-link" segment="contact-hold">
              Let&apos;s connect <span aria-hidden="true">→</span>
            </StoryAction>
          </div>
          <div className="hero-details" aria-label="Profile highlights">
            <span>{profile.location}</span>
            <span>{profile.education}</span>
          </div>
        </StoryPanel>

        <MobileIntermission>Curiosity becomes context.</MobileIntermission>

        <StoryPanel chapter="about" id="about" labelledBy="about-title">
          <SectionLabel number="01">About</SectionLabel>
          <h2 id="about-title">A designer who likes making the final thing too.</h2>
          <p className="lead">{profile.about}</p>
          <div className="about-facts">
            <div>
              <strong>Focus</strong>
              <span>Design and development, together.</span>
            </div>
            <div>
              <strong>Education</strong>
              <span>{profile.education}</span>
            </div>
            <div>
              <strong>Interested in</strong>
              <span>Websites, apps, and interactive experiences.</span>
            </div>
          </div>
          <div className="credential-summary" aria-label="Credentials">
            <p className="mini-heading">Selected credentials</p>
            <ul>
              {certifications.map((certification) => (
                <li key={certification.title}>
                  <span>{certification.title}</span>
                  <small>{certification.issuer}</small>
                </li>
              ))}
            </ul>
          </div>
        </StoryPanel>

        <MobileIntermission>The parts organize into systems.</MobileIntermission>

        <StoryPanel chapter="skills" id="skills" labelledBy="skills-title">
          <SectionLabel number="02">Toolkit</SectionLabel>
          <h2 id="skills-title">The tools change. The thinking stays.</h2>
          <p className="section-intro">
            Four capabilities I use to move from a rough idea to a working
            digital product.
          </p>
          <div className="skill-groups">
            {skillGroups.map((group, index) => (
              <article className="skill-group" key={group.name}>
                <span className="skill-group__number">0{index + 1}</span>
                <div>
                  <h3>{group.name}</h3>
                  <p>{group.intro}</p>
                  <div className="skill-list">
                    {group.items.slice(0, 5).map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </StoryPanel>

        <MobileIntermission>The system becomes evidence.</MobileIntermission>

        <StoryPanel chapter="projects" id="projects" labelledBy="projects-title">
          <SectionLabel number="03">Selected work</SectionLabel>
          <h2 id="projects-title">Projects with purpose.</h2>
          <WorkProjects />
        </StoryPanel>

        <MobileIntermission>Evidence opens a conversation.</MobileIntermission>

        <StoryPanel chapter="contact" id="contact" labelledBy="contact-title">
          <SectionLabel number="04">Contact</SectionLabel>
          <h2 id="contact-title">
            Let&apos;s make the next useful thing.
          </h2>
          <p className="contact-copy">{profile.availability}</p>
          <div className="contact-panel">
            <p>Best way to reach me</p>
            <a className="contact-email" href={`mailto:${profile.email}`}>
              {profile.email}
              <span aria-hidden="true">↗</span>
            </a>
            <div className="contact-links">
              <a href={profile.linkedin} target="_blank" rel="noreferrer">
                LinkedIn <span aria-hidden="true">↗</span>
              </a>
              {profile.resumeUrl ? (
                <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                  Resume <span aria-hidden="true">↗</span>
                </a>
              ) : (
                <span className="content-status">Resume link pending</span>
              )}
            </div>
          </div>
        </StoryPanel>
      </div>

      <div className="story-track" data-story-track aria-hidden="true">
        {STORY_SEGMENTS.map((segment) => (
          <div
            className="story-track__segment"
            data-story-track-segment={segment.id}
            key={segment.id}
            style={{ "--segment-height": `${segment.heightVh}vh` } as CSSProperties}
          />
        ))}
      </div>
    </div>
  );
}
