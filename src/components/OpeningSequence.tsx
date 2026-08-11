"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CHAPTER_DESTINATIONS,
  progressAtSegmentPosition,
  type ChapterName,
} from "@/experience/storyConfig";
import { PixelThemeSwitch } from "./PixelThemeSwitch";
import { useScrollProgress } from "./ScrollProgressProvider";
import { consumeStoryReturnState } from "@/lib/storyNavigation";

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type OpeningPhase = "loading" | "intro";

// The landing experience is intentionally split into two authored beats:
// three seconds of loading, then a six-second scene reveal. The controls take
// 550ms to fade, so readiness begins at 5.45s into the intro and completes at 6s.
const MINIMUM_LOADING_TIME = 3000;
const INTRO_SEQUENCE_TIME = 5450;
const DEPARTURE_DURATION = 900;
const chapterNames: readonly ChapterName[] = [
  "home",
  "about",
  "skills",
  "projects",
  "contact",
];

function getRequestedChapter() {
  const searchChapter = new URLSearchParams(window.location.search).get("story");
  return chapterNames.includes(searchChapter as ChapterName)
    ? (searchChapter as ChapterName)
    : null;
}

function notifyStoryScroll() {
  window.dispatchEvent(new Event("scroll"));
  window.requestAnimationFrame(() => window.dispatchEvent(new Event("scroll")));
}

export function OpeningSequence() {
  const { snapshot, scrollToProgress, setOpeningMode } = useScrollProgress();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<OpeningPhase>("loading");
  const [introReady, setIntroReady] = useState(false);
  const [departing, setDeparting] = useState(false);
  const openingRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const dismissedRef = useRef(false);
  const departingRef = useRef(false);
  const departurePixelsRef = useRef(0);
  const restoreMainFocusRef = useRef(false);
  // Effects mount twice in development Strict Mode. Keep the result for this
  // component lifetime so the second pass cannot consume an already-read
  // return state and incorrectly initialise the blocking opening overlay.
  const returnStateRef = useRef<ReturnType<typeof consumeStoryReturnState> | undefined>(
    undefined,
  );

  const backgroundElements = useCallback(
    () =>
      [
        document.querySelector<HTMLElement>("#main-content"),
        document.querySelector<HTMLElement>("footer"),
        document.querySelector<HTMLElement>(".floating-theme-switch"),
        document.querySelector<HTMLElement>(".skip-link"),
        document.querySelector<HTMLElement>(".floating-menu-trigger"),
      ].filter(Boolean) as HTMLElement[],
    [],
  );

  const releaseBackground = useCallback(() => {
    document.body.style.overflow = "";
    backgroundElements().forEach((element) => {
      element.inert = false;
      element.removeAttribute("aria-hidden");
    });
  }, [backgroundElements]);

  const dismiss = useCallback(
    (focusMain = false) => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      restoreMainFocusRef.current = focusMain;
      releaseBackground();
      setVisible(false);
    },
    [releaseBackground],
  );

  const skipIntro = useCallback(() => {
    setOpeningMode("story");
    dismiss(true);
    window.requestAnimationFrame(() => {
      const chapter = getRequestedChapter();
      if (snapshot.desktopStory) {
        scrollToProgress(
          chapter ? CHAPTER_DESTINATIONS[chapter] : progressAtSegmentPosition("intro-to-hero", 1),
        );
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        if (chapter && chapter !== "home") {
          document.getElementById(chapter)?.scrollIntoView({ block: "start" });
        }
      }
      notifyStoryScroll();
    });
  }, [dismiss, scrollToProgress, setOpeningMode, snapshot.desktopStory]);

  const handOffScroll = useCallback(
    (pixels: number) => {
      if (departingRef.current) return;
      departingRef.current = true;
      departurePixelsRef.current = pixels;
      setDeparting(true);
    },
    [],
  );

  useEffect(() => {
    if (returnStateRef.current === undefined) {
      returnStateRef.current = consumeStoryReturnState();
    }
    const returnState = returnStateRef.current;
    if (returnState) {
      setOpeningMode("story");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (returnState.scrollY > 0) {
            window.scrollTo({ top: returnState.scrollY, left: 0, behavior: "auto" });
          } else {
            scrollToProgress(returnState.progress);
          }
          notifyStoryScroll();
          // Keep the opening layer in place until the saved point is applied;
          // otherwise the Hero flashes before the returned chapter appears.
          window.requestAnimationFrame(() => {
            dismissedRef.current = true;
            releaseBackground();
            setVisible(false);
          });
        });
      });
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setOpeningMode("loading");
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const previousOverflow = document.body.style.overflow;
    const background = backgroundElements();

    document.body.style.overflow = "hidden";
    background.forEach((element) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });
    window.requestAnimationFrame(() => openingRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      background.forEach((element) => {
        element.inert = false;
        element.removeAttribute("aria-hidden");
      });
      if (!dismissedRef.current) {
        previousFocusRef.current?.focus();
      }
    };
  }, [backgroundElements, releaseBackground, scrollToProgress, setOpeningMode]);

  useEffect(() => {
    if (!visible || phase !== "loading") return;
    const timer = window.setTimeout(
      () => setPhase("intro"),
      snapshot.reducedMotion ? 0 : MINIMUM_LOADING_TIME,
    );
    return () => window.clearTimeout(timer);
  }, [phase, snapshot.reducedMotion, visible]);

  useEffect(() => {
    if (!visible || phase !== "intro") return;
    setOpeningMode("intro");
    const timer = window.setTimeout(
      () => setIntroReady(true),
      snapshot.reducedMotion ? 0 : INTRO_SEQUENCE_TIME,
    );
    return () => window.clearTimeout(timer);
  }, [phase, setOpeningMode, snapshot.reducedMotion, visible]);

  useEffect(() => {
    if (!departing || !visible) return;

    const startedAt = performance.now();
    let frame = 0;
    const updateDeparture = (time: number) => {
      const progress = Math.min(1, (time - startedAt) / DEPARTURE_DURATION);
      setOpeningMode("departing", progress);
      if (progress < 1) {
        frame = window.requestAnimationFrame(updateDeparture);
        return;
      }

      dismiss(true);
      setOpeningMode("story");
      window.requestAnimationFrame(() => {
        const chapter = getRequestedChapter();
        if (snapshot.desktopStory) {
          scrollToProgress(
            chapter ? CHAPTER_DESTINATIONS[chapter] : progressAtSegmentPosition("intro-to-hero", 1),
          );
        } else {
          if (chapter && chapter !== "home") {
            document.getElementById(chapter)?.scrollIntoView({ block: "start" });
          } else {
            const distance = Math.sign(departurePixelsRef.current || 1) * 24;
            window.scrollBy({ top: distance, left: 0, behavior: "auto" });
          }
        }
        notifyStoryScroll();
      });
    };

    frame = window.requestAnimationFrame(updateDeparture);
    return () => window.cancelAnimationFrame(frame);
  }, [departing, dismiss, scrollToProgress, setOpeningMode, snapshot.desktopStory, visible]);

  useEffect(() => {
    if (!visible) return;
    window.requestAnimationFrame(() => openingRef.current?.focus());
  }, [phase, visible]);

  useEffect(() => {
    if (visible || !restoreMainFocusRef.current) return;
    restoreMainFocusRef.current = false;
    const timeout = window.setTimeout(() => {
      const main = document.querySelector<HTMLElement>("#main-content");
      if (!main) return;
      main.inert = false;
      main.removeAttribute("aria-hidden");
      main.focus({ preventScroll: true });
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 2 && Math.abs(event.deltaX) < 2) return;
      event.preventDefault();
      if (phase === "loading" || !introReady || departingRef.current) return;
      const direction = event.deltaY < 0 ? -1 : 1;
      const distance = Math.min(
        120,
        Math.max(24, Math.abs(event.deltaY) * 0.35),
      );
      handOffScroll(distance * direction);
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartRef.current = event.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (phase === "loading" || !introReady || departingRef.current) {
        event.preventDefault();
        return;
      }
      const startY = touchStartRef.current;
      const currentY = event.touches[0]?.clientY;
      if (startY === null || currentY === undefined) return;
      const delta = startY - currentY;
      if (Math.abs(delta) < 8) return;
      event.preventDefault();
      handOffScroll(
        Math.sign(delta) * Math.min(120, Math.max(24, Math.abs(delta))),
      );
    };

    const handleKey = (event: KeyboardEvent) => {
      if (phase === "loading" || !introReady || departingRef.current) {
        if (["Escape", "Enter", "ArrowDown", "PageDown", " "].includes(event.key)) {
          event.preventDefault();
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        skipIntro();
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        skipIntro();
        return;
      }

      const distances: Record<string, number> = {
        ArrowDown: window.innerHeight * 0.1,
        PageDown: window.innerHeight * 0.4,
        " ": window.innerHeight * 0.4,
      };
      const distance = distances[event.key];
      if (!distance) return;
      event.preventDefault();
      handOffScroll(distance);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKey);
    };
  }, [handOffScroll, introReady, phase, skipIntro, visible]);

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(focusableSelector),
    );
    if (!focusable.length) {
      event.preventDefault();
      event.currentTarget.focus();
      return;
    }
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

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={openingRef}
          className={`opening opening--${phase}${departing ? " opening--departing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-busy={phase === "loading" || !introReady}
          aria-labelledby="opening-title"
          aria-describedby="opening-description"
          tabIndex={-1}
          onKeyDown={trapFocus}
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: snapshot.reducedMotion ? 0.08 : 0.24 }}
        >
          <div className="opening-panel">
            {phase === "intro" && <div className="opening-object-scene" aria-hidden="true" />}
            <AnimatePresence mode="wait" initial={false}>
              {phase === "loading" ? (
                <motion.div
                  key="loader"
                  className="opening-loader"
                  role="status"
                  aria-live="polite"
                  exit={{ opacity: 0 }}
                  transition={{ duration: snapshot.reducedMotion ? 0.08 : 0.42 }}
                >
                  <div
                    className="opening-loader__gate"
                    onAnimationEnd={(event) => {
                      if (event.animationName === "opening-loader-gate") {
                        setPhase("intro");
                      }
                    }}
                  >
                    <div className="ball-loader" aria-hidden="true">
                      <span className="ball-loader__ball" />
                    </div>
                    <span id="opening-title" className="sr-only">
                      Loading portfolio
                    </span>
                    <span id="opening-description" className="sr-only">
                      Preparing the interactive portfolio experience.
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="intro" className="opening-stage">
                  <div className="opening-composition">
                    <div className="opening-object-anchor" aria-hidden="true" />
                    <motion.p
                      id="opening-title"
                      className="opening-welcome"
                      initial={
                        snapshot.reducedMotion
                          ? false
                          : {
                              opacity: 0,
                              clipPath: "inset(0 100% 0 0)",
                              y: 10,
                            }
                      }
                      animate={{
                        opacity: departing ? 0 : 1,
                        clipPath: departing
                          ? "inset(0 100% 0 0)"
                          : "inset(0 0% 0 0)",
                        x: departing ? -24 : 0,
                        y: departing ? 0 : 0,
                      }}
                      transition={{
                        duration: snapshot.reducedMotion
                          ? 0.08
                            : departing
                              ? 0.7
                              : 1.6,
                        delay: snapshot.reducedMotion || departing ? 0 : 1.65,
                        ease: [0.23, 1, 0.32, 1],
                      }}
                    >
                      <span>Welcome.</span> This is where ideas take shape.
                    </motion.p>
                  </div>
                  <span id="opening-description" className="sr-only">
                    Scroll down when the arrow appears to begin the portfolio story.
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {phase === "intro" && introReady && (
                <>
                  <motion.div
                    key="theme-control"
                    className="opening-theme-control"
                    initial={snapshot.reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: departing ? 0 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: snapshot.reducedMotion ? 0.08 : departing ? 0.35 : 0.55 }}
                  >
                    <PixelThemeSwitch />
                  </motion.div>
                  <motion.button
                    key="scroll-cue"
                    className="opening-scroll-cue"
                    type="button"
                    aria-label="Begin the portfolio story"
                    onClick={() => handOffScroll(window.innerHeight * 0.1)}
                    initial={snapshot.reducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: departing ? 0 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: snapshot.reducedMotion ? 0.08 : departing ? 0.35 : 0.55 }}
                  >
                    <span aria-hidden="true" />
                  </motion.button>
                </>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
