"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { publishedProjects } from "@/content/projects";
import type { ChapterName } from "@/experience/storyConfig";
import { StoryChapterLink } from "./StoryChapterLink";
import { StoryProjectLink } from "./StoryProjectLink";

const primaryLinks = [
  { chapter: "home", label: "Home" },
  { chapter: "about", label: "About" },
  { chapter: "skills", label: "Toolkit" },
  { chapter: "projects", label: "Selected work" },
  { chapter: "contact", label: "Contact" },
] as const satisfies readonly { chapter: ChapterName; label: string }[];

const focusableSelector =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function FloatingChapterMenu() {
  const [open, setOpen] = useState(false);
  const [workExpanded, setWorkExpanded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = () => {
    setOpen(false);
    setWorkExpanded(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const backgroundElements = [
      document.querySelector<HTMLElement>("#main-content"),
      document.querySelector<HTMLElement>("footer"),
      document.querySelector<HTMLElement>(".floating-theme-switch"),
      triggerRef.current,
    ].filter(Boolean) as HTMLElement[];
    backgroundElements.forEach((element) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });

    const focusFirst = () => {
      dialogRef.current?.querySelector<HTMLElement>(focusableSelector)?.focus();
    };
    window.requestAnimationFrame(focusFirst);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      backgroundElements.forEach((element) => {
        element.inert = false;
        element.removeAttribute("aria-hidden");
      });
    };
  }, [open]);

  return (
    <>
      <div className="floating-brand" aria-label="Aw Sheng You">
        <Image src="/asy-logo.svg" width={56} height={56} alt="ASY" priority />
      </div>
      <button
        ref={triggerRef}
        className="floating-menu-trigger"
        type="button"
        aria-label={open ? "Close portfolio navigation" : "Open portfolio navigation"}
        aria-expanded={open}
        aria-controls="portfolio-navigation"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="floating-menu-trigger__lines" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="sr-only">{open ? "Close portfolio navigation" : "Open portfolio navigation"}</span>
      </button>

      {open ? (
        <div
          ref={dialogRef}
          id="portfolio-navigation"
          className="floating-menu"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portfolio-navigation-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div className="floating-menu__panel">
            <div className="floating-menu__header">
              <p id="portfolio-navigation-title">Navigate the story</p>
              <button className="floating-menu__close" type="button" onClick={close}>
                Close <span aria-hidden="true">×</span>
              </button>
            </div>

            <nav aria-label="Portfolio navigation">
              <ol className="floating-menu__links">
                {primaryLinks.map((link, index) => (
                  <li key={link.chapter}>
                    {link.label === "Selected work" ? (
                      <>
                        <button
                          className="floating-menu__link floating-menu__link--button"
                          type="button"
                          aria-expanded={workExpanded}
                          aria-controls="portfolio-work-links"
                          onClick={() => setWorkExpanded((current) => !current)}
                        >
                          <span>{String(index + 1).padStart(2, "0")}</span>
                          {link.label}
                          <span aria-hidden="true">{workExpanded ? "−" : "+"}</span>
                        </button>
                        {workExpanded ? (
                          <ul id="portfolio-work-links" className="floating-menu__sub-links">
                            <li>
                              <StoryChapterLink chapter={link.chapter} onNavigate={close}>
                                All selected work
                              </StoryChapterLink>
                            </li>
                            {publishedProjects.map((project) => (
                              <li key={project.slug}>
                                <StoryProjectLink slug={project.slug} onNavigate={close}>
                                  {project.name}
                                </StoryProjectLink>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </>
                    ) : (
                      <StoryChapterLink className="floating-menu__link" chapter={link.chapter} onNavigate={close}>
                        <span>{String(index + 1).padStart(2, "0")}</span>
                        {link.label}
                        <span aria-hidden="true">↗</span>
                      </StoryChapterLink>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <p className="floating-menu__note">
              A small map for a scroll-led portfolio.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
