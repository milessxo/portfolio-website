"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CHAPTER_DESTINATIONS, type ChapterName } from "@/experience/storyConfig";
import { saveStoryReturnState } from "@/lib/storyNavigation";
import { useScrollProgress } from "./ScrollProgressProvider";

type StoryChapterLinkProps = {
  chapter: ChapterName;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
  title?: string;
  onNavigate?: () => void;
};

export function StoryChapterLink({
  chapter,
  children,
  className,
  "aria-label": ariaLabel,
  title,
  onNavigate,
}: StoryChapterLinkProps) {
  const { snapshot, scrollToProgress } = useScrollProgress();
  const router = useRouter();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (window.location.pathname !== "/") {
      event.preventDefault();
      saveStoryReturnState({
        chapter,
        progress: CHAPTER_DESTINATIONS[chapter],
        scrollY: 0,
      });
      router.push("/", { scroll: false });
      return;
    }

    event.preventDefault();
    onNavigate?.();

    if (snapshot.desktopStory) {
      window.requestAnimationFrame(() => {
        scrollToProgress(CHAPTER_DESTINATIONS[chapter], "smooth");
        window.dispatchEvent(new Event("scroll"));
      });
      return;
    }

    document.getElementById(chapter)?.scrollIntoView({
      behavior: snapshot.reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  return (
    <Link
      className={className}
      href="/"
      onClick={handleClick}
      aria-label={ariaLabel}
      title={title}
    >
      {children}
    </Link>
  );
}
