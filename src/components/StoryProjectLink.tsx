"use client";

import Link from "next/link";
import { useScrollProgress } from "./ScrollProgressProvider";
import { saveStoryReturnState } from "@/lib/storyNavigation";

type StoryProjectLinkProps = {
  slug: string;
  children: React.ReactNode;
  className?: string;
  onNavigate?: () => void;
};

export function StoryProjectLink({
  slug,
  children,
  className,
  onNavigate,
}: StoryProjectLinkProps) {
  const { runtimeRef } = useScrollProgress();

  return (
    <Link
      className={className}
      href={`/projects/${slug}`}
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

        const runtime = runtimeRef.current;
        saveStoryReturnState({
          chapter: runtime.chapterId,
          progress: runtime.targetProgress,
          scrollY: window.scrollY,
        });
        onNavigate?.();
      }}
    >
      {children}
    </Link>
  );
}
