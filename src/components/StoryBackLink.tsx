"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CHAPTER_DESTINATIONS } from "@/experience/storyConfig";
import { getStoryReturnState, saveStoryReturnState } from "@/lib/storyNavigation";

type StoryBackLinkProps = {
  children: React.ReactNode;
  className?: string;
};

/**
 * Returns to the portfolio without assuming that the previous browser history
 * entry belongs to this site. A direct visit can otherwise send router.back()
 * to the browser's blank initial tab instead of the story.
 */
export function StoryBackLink({ children, className }: StoryBackLinkProps) {
  const returnToStory = () => {
    if (!getStoryReturnState()) {
      saveStoryReturnState({
        chapter: "projects",
        progress: CHAPTER_DESTINATIONS.projects,
        scrollY: 0,
      });
    }
    // The pinned story's provider is not reliable when restored from the App
    // Router cache. OpeningSequence keeps the page covered until this saved
    // position is applied, so this has no visible Hero-to-section scroll.
    window.location.assign("/");
  };

  useEffect(() => {
    const handlePopState = () => {
      window.setTimeout(() => {
        if (window.location.pathname === "/" && getStoryReturnState()) {
          window.location.reload();
        }
      }, 0);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return (
    <Link
      className={className}
      href="/"
      onClick={(event) => {
        if (
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }

        event.preventDefault();
        returnToStory();
      }}
    >
      {children}
    </Link>
  );
}
