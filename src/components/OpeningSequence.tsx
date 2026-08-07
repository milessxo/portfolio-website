"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { progressAtSegmentPosition } from "@/experience/storyConfig";
import { PixelThemeSwitch } from "./PixelThemeSwitch";
import { useScrollProgress } from "./ScrollProgressProvider";

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type OpeningPhase = "loading" | "intro";

const MINIMUM_LOADING_TIME = 600;
const FALLBACK_TIMEOUT = 5000;

export function OpeningSequence() {
  const { snapshot, setSceneStatus, scrollToProgress } = useScrollProgress();
  const [visible, setVisible] = useState(true);
  const [phase, setPhase] = useState<OpeningPhase>("loading");
  const enterButtonRef = useRef<HTMLButtonElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const mountedAtRef = useRef(0);
  const touchStartRef = useRef<number | null>(null);
  const dismissedRef = useRef(false);

  const backgroundElements = useCallback(
    () =>
      [
        document.querySelector<HTMLElement>("#main-content"),
        document.querySelector<HTMLElement>("footer"),
        document.querySelector<HTMLElement>(".floating-theme-switch"),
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
      releaseBackground();
      setVisible(false);

      if (focusMain) {
        window.requestAnimationFrame(() => {
          document.querySelector<HTMLElement>("#main-content")?.focus();
        });
      }
    },
    [releaseBackground],
  );

  const skipIntro = useCallback(() => {
    dismiss(true);
    window.requestAnimationFrame(() => {
      if (snapshot.desktopStory) {
        scrollToProgress(progressAtSegmentPosition("intro-to-hero", 1));
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      }
    });
  }, [dismiss, scrollToProgress, snapshot.desktopStory]);

  const handOffScroll = useCallback(
    (pixels: number) => {
      dismiss(false);
      window.requestAnimationFrame(() => {
        const distance = snapshot.desktopStory
          ? pixels
          : Math.sign(pixels || 1) * 24;
        window.scrollBy({ top: distance, left: 0, behavior: "auto" });
      });
    },
    [dismiss, snapshot.desktopStory],
  );

  useEffect(() => {
    mountedAtRef.current = performance.now();
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    const previousOverflow = document.body.style.overflow;
    const background = backgroundElements();

    document.body.style.overflow = "hidden";
    background.forEach((element) => {
      element.inert = true;
      element.setAttribute("aria-hidden", "true");
    });
    window.requestAnimationFrame(() => skipButtonRef.current?.focus());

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
  }, [backgroundElements]);

  useEffect(() => {
    if (!visible || phase !== "loading" || !snapshot.sceneReady) return;
    const elapsed = performance.now() - mountedAtRef.current;
    const timer = window.setTimeout(
      () => setPhase("intro"),
      Math.max(0, MINIMUM_LOADING_TIME - elapsed),
    );
    return () => window.clearTimeout(timer);
  }, [phase, snapshot.sceneReady, visible]);

  useEffect(() => {
    if (!visible || phase !== "loading") return;
    const timer = window.setTimeout(() => {
      setSceneStatus(true, true);
      setPhase("intro");
    }, FALLBACK_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [phase, setSceneStatus, visible]);

  useEffect(() => {
    if (!visible) return;
    window.requestAnimationFrame(() => {
      if (phase === "loading") skipButtonRef.current?.focus();
      else enterButtonRef.current?.focus();
    });
  }, [phase, visible]);

  useEffect(() => {
    if (!visible) return;

    const handleWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) < 2 && Math.abs(event.deltaX) < 2) return;
      event.preventDefault();
      if (phase === "loading") {
        setPhase("intro");
        return;
      }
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
      if (phase === "loading") return;
      const startY = touchStartRef.current;
      const currentY = event.touches[0]?.clientY;
      if (startY === null || currentY === undefined) return;
      const delta = startY - currentY;
      if (Math.abs(delta) < 8) return;
      event.preventDefault();
      handOffScroll(Math.sign(delta) * Math.min(120, Math.max(24, Math.abs(delta))));
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter") {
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
      if (phase === "loading") {
        setPhase("intro");
        return;
      }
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
  }, [handOffScroll, phase, skipIntro, visible]);

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const focusable = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(focusableSelector),
    );
    if (!focusable.length) return;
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
          className={`opening opening--${phase}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="opening-title"
          aria-describedby="opening-description"
          onKeyDown={trapFocus}
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: snapshot.reducedMotion ? 0.08 : 0.24 }}
        >
          <div className="opening-panel">
            <PixelThemeSwitch className="opening-theme-switch" />
            {phase === "loading" ? (
              <div className="opening-loader" role="status" aria-live="polite">
                <div className="loader-mark" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <p className="eyebrow">Preparing the fog world</p>
                <p id="opening-title" className="loader-title">
                  Building the first idea.
                </p>
                <p id="opening-description" className="loader-copy">
                  Loading the shared scene and its scroll-controlled story.
                </p>
                <div className="loader-track" aria-hidden="true">
                  <span />
                </div>
                <button
                  ref={skipButtonRef}
                  className="opening-skip"
                  type="button"
                  onClick={() => setPhase("intro")}
                >
                  Skip loading
                </button>
              </div>
            ) : (
              <motion.div
                className="opening-stage"
                initial={snapshot.reducedMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: snapshot.reducedMotion ? 0.08 : 0.8,
                  ease: [0.23, 1, 0.32, 1],
                }}
              >
                <p className="eyebrow">Aw Sheng You / Digital portfolio</p>
                <h1 id="opening-title">
                  Thoughtful ideas,
                  <em>made tangible.</em>
                </h1>
                <p id="opening-description">
                  Scroll to unfold one idea into the systems and projects behind my work.
                </p>
                <button
                  ref={enterButtonRef}
                  className="opening-enter"
                  type="button"
                  onClick={skipIntro}
                >
                  <span>Enter portfolio</span>
                  <span aria-hidden="true">↓</span>
                </button>
                <p className="opening-hint">
                  One scroll begins the story / Escape skips
                </p>
              </motion.div>
            )}
          </div>
          <div className="opening-scene-label" aria-hidden="true">
            <span>{snapshot.sceneFailed ? "Static mode" : "Interactive study 01"}</span>
            <span>Scroll-controlled / reversible</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
