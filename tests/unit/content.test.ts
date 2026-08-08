import { describe, expect, it } from "vitest";
import { certifications } from "@/content/certifications";
import { projects } from "@/content/projects";
import { skills } from "@/content/skills";
import {
  STORY_HEIGHT_VH,
  STORY_SEGMENTS,
  getStoryPosition,
  progressAtSegmentPosition,
} from "@/experience/storyConfig";

describe("portfolio content", () => {
  it("contains both routable projects", () => {
    expect(projects.map((project) => project.slug)).toEqual([
      "discord-bot",
      "study-buddy",
    ]);
  });

  it("does not include Unity", () => {
    expect(skills.map((skill) => skill.name)).not.toContain("Unity");
    expect(skills).toHaveLength(15);
  });

  it("keeps unavailable evidence honest", () => {
    expect(
      projects.every((project) =>
        project.media.some((media) => media.placeholder),
      ),
    ).toBe(true);
    expect(certifications.every((certification) => !certification.url)).toBe(true);
  });
});

describe("story configuration", () => {
  it("covers one continuous normalized timeline", () => {
    expect(STORY_SEGMENTS[0].start).toBe(0);
    expect(STORY_SEGMENTS.at(-1)?.end).toBe(1);
    expect(STORY_HEIGHT_VH).toBe(1840);

    STORY_SEGMENTS.forEach((segment, index) => {
      expect(segment.heightVh).toBeGreaterThan(0);
      expect(segment.end).toBeGreaterThan(segment.start);
      if (index > 0) {
        expect(segment.start).toBeCloseTo(STORY_SEGMENTS[index - 1].end, 10);
      }
    });
  });

  it("maps progress without timeline gaps", () => {
    for (let index = 0; index <= 100; index += 1) {
      const position = getStoryPosition(index / 100);
      expect(position.segmentId).toBeTruthy();
      expect(position.chapterId).toBeTruthy();
      expect(position.segmentProgress).toBeGreaterThanOrEqual(0);
      expect(position.segmentProgress).toBeLessThanOrEqual(1);
    }
  });

  it("returns stable segment-local positions", () => {
    const start = progressAtSegmentPosition("hero-to-about", 0);
    const middle = progressAtSegmentPosition("hero-to-about", 0.5);
    const end = progressAtSegmentPosition("hero-to-about", 1);

    expect(start).toBeLessThan(middle);
    expect(middle).toBeLessThan(end);
    expect(getStoryPosition(middle).segmentId).toBe("hero-to-about");
  });
});
