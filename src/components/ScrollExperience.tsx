"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { OpeningSequence } from "./OpeningSequence";
import { ScrollProgressProvider } from "./ScrollProgressProvider";
import { SceneLayer } from "./SceneLayer";
import { FloatingChapterMenu } from "./FloatingChapterMenu";

export function ScrollExperience({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ScrollProgressProvider key={pathname}>
      <div className="story-experience" data-story-experience>
        <SceneLayer />
        <OpeningSequence />
        <FloatingChapterMenu />
        {children}
      </div>
    </ScrollProgressProvider>
  );
}
