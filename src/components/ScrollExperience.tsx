"use client";

import type { ReactNode } from "react";
import { OpeningSequence } from "./OpeningSequence";
import { ScrollProgressProvider } from "./ScrollProgressProvider";
import { SceneLayer } from "./SceneLayer";

export function ScrollExperience({ children }: { children: ReactNode }) {
  return (
    <ScrollProgressProvider>
      <div className="story-experience" data-story-experience>
        <SceneLayer />
        <OpeningSequence />
        {children}
      </div>
    </ScrollProgressProvider>
  );
}
