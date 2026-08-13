"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { certifications } from "@/content/certifications";
import { ContactForm } from "@/components/ContactForm";
import { profile } from "@/content/profile";
import { workItems } from "@/content/projects";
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
import { StoryProjectLink } from "./StoryProjectLink";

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
    exitStart: pointInSegment("hero-to-about", 0),
    exitEnd: pointInSegment("hero-to-about", 0.34),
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
    return { opacity: 1, shift: 0, lift: 0 };
  }

  if (chapter === "home" && progress < timeline.exitEnd) {
    const local = smoothstep(
      rangeProgress(progress, timeline.exitStart, timeline.exitEnd),
    );
    return { opacity: 1, shift: 0, lift: -100 * local };
  }

  if (chapter === "home" && progress >= timeline.exitEnd) {
    return { opacity: 0, shift: 0, lift: -100 };
  }

  if (progress < timeline.enterStart) {
    return { opacity: 0, shift: direction * 12, lift: 0 };
  }

  if (progress < timeline.enterEnd) {
    const local = smoothstep(
      rangeProgress(progress, timeline.enterStart, timeline.enterEnd),
    );
    return { opacity: local, shift: direction * 12 * (1 - local), lift: 0 };
  }

  if (progress <= timeline.exitStart) {
    return { opacity: 1, shift: 0, lift: 0 };
  }

  if (progress < timeline.exitEnd) {
    const local = smoothstep(
      rangeProgress(progress, timeline.exitStart, timeline.exitEnd),
    );
    return { opacity: 1 - local, shift: direction * -12 * local, lift: 0 };
  }

  return { opacity: 0, shift: direction * -12, lift: 0 };
}

function usePanelMotion(chapter: ChapterName, enabled = true) {
  const sectionRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const { snapshot, runtimeRef, subscribeFrame } = useScrollProgress();

  useEffect(() => {
    const section = sectionRef.current;
    const surface = surfaceRef.current;
    if (!section || !surface) return;

    if (!enabled || !snapshot.desktopStory) {
      surface.style.removeProperty("opacity");
      surface.style.removeProperty("transform");
      surface.style.removeProperty("visibility");
      surface.style.removeProperty("pointer-events");
      section.inert = false;
      section.removeAttribute("aria-hidden");
      return;
    }

    const update = () => {
      const progress = runtimeRef.current.displayProgress;
      const { opacity, shift, lift } = getPanelPresentation(progress, chapter);
      surface.style.opacity = opacity.toFixed(4);
      surface.style.transform =
        `translate3d(${shift.toFixed(3)}%, ${lift.toFixed(3)}%, 0)`;
      surface.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
      surface.style.pointerEvents = opacity >= 0.96 ? "auto" : "none";
      const inactive = opacity < 0.96;
      section.inert = inactive;
      if (inactive) section.setAttribute("aria-hidden", "true");
      else section.removeAttribute("aria-hidden");
    };

    update();
    return subscribeFrame(update);
  }, [chapter, enabled, runtimeRef, snapshot.desktopStory, subscribeFrame]);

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
  flow = false,
  children,
}: {
  chapter: ChapterName;
  id: string;
  labelledBy: string;
  flow?: boolean;
  children: React.ReactNode;
}) {
  const { sectionRef, surfaceRef } = usePanelMotion(chapter, !flow);
  const side = panelTimelines[chapter].side;

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`story-panel story-panel--${chapter} story-panel--${side}`}
      aria-labelledby={labelledBy}
      data-scroll-chapter={chapter}
    >
      <div
        ref={surfaceRef}
        className="story-panel__surface"
        tabIndex={chapter === "contact" ? 0 : undefined}
      >
        <div className="story-panel__content">{children}</div>
      </div>
    </section>
  );
}

function WorkProjects() {
  const projectRefs = useRef<Array<HTMLElement | null>>([]);
  const { snapshot, runtimeRef, subscribeFrame } = useScrollProgress();

  useEffect(() => {
    const projects = projectRefs.current.filter(Boolean) as HTMLElement[];
    if (!projects.length) return;

    if (!snapshot.desktopStory) {
      for (const item of projects) {
        item.style.removeProperty("opacity");
        item.style.removeProperty("transform");
        item.style.removeProperty("visibility");
        item.inert = false;
      }
      return;
    }

    const firstTransition = STORY_SEGMENT_MAP["work-transition"];
    const secondTransition = STORY_SEGMENT_MAP["work-transition-two"];
    const update = () => {
      const progress = runtimeRef.current.displayProgress;
      const visibility = [0, 0, 0];

      if (progress < firstTransition.start) {
        visibility[0] = 1;
      } else if (progress <= firstTransition.end) {
        const local = smoothstep(
          rangeProgress(progress, firstTransition.start, firstTransition.end),
        );
        visibility[0] = 1 - local;
        visibility[1] = local;
      } else if (progress < secondTransition.start) {
        visibility[1] = 1;
      } else if (progress <= secondTransition.end) {
        const local = smoothstep(
          rangeProgress(progress, secondTransition.start, secondTransition.end),
        );
        visibility[1] = 1 - local;
        visibility[2] = local;
      } else {
        visibility[2] = 1;
      }

      projects.forEach((project, index) => {
        const opacity = visibility[index] ?? 0;
        const direction = index === 0 ? -1 : 1;
        const shift = opacity >= 1 ? 0 : direction * 8 * (1 - opacity);
        project.style.opacity = opacity.toFixed(4);
        project.style.transform = `translate3d(0, ${shift.toFixed(3)}%, 0)`;
        project.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
        project.inert = opacity < 0.96;
      });
    };

    update();
    return subscribeFrame(update);
  }, [runtimeRef, snapshot.desktopStory, subscribeFrame]);

  return (
    <div className="work-projects">
      {workItems.map((project, index) => (
        <article
          ref={(node) => {
            projectRefs.current[index] = node;
          }}
          className={`work-project${project.placeholder ? " work-project--placeholder" : ""}`}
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
          {project.placeholder ? (
            <p className="work-project__placeholder-note">
              Reserved for a future case study.
            </p>
          ) : (
          <StoryProjectLink className="text-link" slug={project.slug}>
            Read case study <span aria-hidden="true">→</span>
          </StoryProjectLink>
          )}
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
  const [certificatesOpen, setCertificatesOpen] = useState(false);
  const certificateDialogRef = useRef<HTMLDialogElement>(null);
  const certificateTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = certificateDialogRef.current;
    if (certificatesOpen && dialog && !dialog.open) dialog.showModal();
  }, [certificatesOpen]);

  const storyClass = snapshot.desktopStory
    ? "home-story home-story--pinned"
    : "home-story home-story--flow";

  return (
    <div className={storyClass}>
      <div className="story-stage">
        <StoryPanel chapter="home" id="home" labelledBy="hero-title">
          <h1 id="hero-title" aria-label={profile.name}>
            <span>Aw Sheng You.</span>
          </h1>
          <p className="hero-role">{profile.title}</p>
          <p className="hero-tagline">{profile.tagline}</p>
        </StoryPanel>

        <MobileIntermission>Curiosity becomes context.</MobileIntermission>

        <StoryPanel chapter="about" id="about" labelledBy="about-title">
          <SectionLabel number="01">About</SectionLabel>
          <div className="about-intro">
            <div>
              <h2 id="about-title">A designer who likes making the final thing too.</h2>
              <p className="lead">{profile.about}</p>
            </div>
            <div className="about-intro__portrait">
              <figure className="about-portrait">
                <Image
                  src="/images/profile/aw-sheng-you-portrait.jpg"
                  alt="Portrait of Aw Sheng You"
                  width={1365}
                  height={2048}
                  sizes="(max-width: 48rem) 8rem, 12rem"
                />
              </figure>
              <button
                ref={certificateTriggerRef}
                className="about-certificates-trigger"
                type="button"
                onClick={() => setCertificatesOpen(true)}
              >
                View 4 verified certificates <span aria-hidden="true">↗</span>
              </button>
            </div>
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
            <ContactForm />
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

      <dialog
        ref={certificateDialogRef}
        className="certificate-dialog"
        aria-labelledby="certificate-dialog-title"
        onClose={() => {
          setCertificatesOpen(false);
          window.requestAnimationFrame(() => certificateTriggerRef.current?.focus());
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) certificateDialogRef.current?.close();
        }}
      >
        <div className="certificate-dialog__content">
          <div className="certificate-dialog__header">
            <div>
              <p className="eyebrow">Selected credentials</p>
              <h2 id="certificate-dialog-title">Four verified certificates.</h2>
            </div>
            <button className="certificate-dialog__close" type="button" onClick={() => certificateDialogRef.current?.close()}>
              Close <span aria-hidden="true">×</span>
            </button>
          </div>
          <ul className="credential-gallery">
            {certifications.map((certification) => (
              <li key={certification.title}>
                {certification.thumbnail && certification.url ? (
                  <a
                    className="credential-gallery__thumbnail"
                    href={certification.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Verify ${certification.title}`}
                  >
                    <Image
                      src={certification.thumbnail}
                      alt={`Thumbnail of ${certification.title} awarded to Aw Sheng You`}
                      width={960}
                      height={720}
                      sizes="(max-width: 48rem) 100vw, 24rem"
                    />
                  </a>
                ) : null}
                <div className="credential-gallery__details">
                  <a href={certification.url} target="_blank" rel="noreferrer">
                    {certification.title}
                  </a>
                  <small>{certification.issuer}</small>
                  {certification.pdfUrl ? (
                    <a className="credential-gallery__pdf" href={certification.pdfUrl} target="_blank" rel="noreferrer">
                      Open certificate PDF <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </div>
  );
}
