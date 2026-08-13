"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CHAPTER_DESTINATIONS,
  type ChapterName,
} from "@/experience/storyConfig";
import { saveStoryReturnState } from "@/lib/storyNavigation";
import { getStoryReturnState } from "@/lib/storyNavigation";

type StoryReturnLinkProps = {
  chapter: ChapterName;
  children: React.ReactNode;
  className?: string;
  "aria-label"?: string;
  preserveStoryPosition?: boolean;
};

export function StoryReturnLink({
  chapter,
  children,
  className,
  "aria-label": ariaLabel,
  preserveStoryPosition = false,
}: StoryReturnLinkProps) {
  const router = useRouter();

  return (
    <Link
      className={className}
      href="/"
      aria-label={ariaLabel}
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
        if (!preserveStoryPosition || !getStoryReturnState()) {
          saveStoryReturnState({
            chapter,
            progress: CHAPTER_DESTINATIONS[chapter],
            scrollY: 0,
          });
        }
        router.push("/", { scroll: false });
      }}
    >
      {children}
    </Link>
  );
}
