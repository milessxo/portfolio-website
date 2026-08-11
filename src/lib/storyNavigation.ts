import type { ChapterName } from "@/experience/storyConfig";

const STORY_RETURN_STORAGE_KEY = "asy-story-return";
const STORY_RETURN_LIFETIME_MS = 10 * 60 * 1000;

export type StoryReturnState = {
  chapter: ChapterName;
  progress: number;
  scrollY: number;
  expiresAt: number;
};

export function saveStoryReturnState(
  state: Omit<StoryReturnState, "expiresAt">,
) {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.setItem(
      STORY_RETURN_STORAGE_KEY,
      JSON.stringify({ ...state, expiresAt: Date.now() + STORY_RETURN_LIFETIME_MS }),
    );
  } catch {
    // Navigation still works when session storage is unavailable; it simply
    // returns to the chapter fallback instead of the exact scroll position.
  }
}

function readStoryReturnState(remove = false): StoryReturnState | null {
  if (typeof window === "undefined") return null;

  try {
    const value = window.sessionStorage.getItem(STORY_RETURN_STORAGE_KEY);
    if (remove) window.sessionStorage.removeItem(STORY_RETURN_STORAGE_KEY);
    if (!value) return null;

    const state = JSON.parse(value) as Partial<StoryReturnState>;
    if (
      typeof state.chapter !== "string" ||
      typeof state.progress !== "number" ||
      typeof state.scrollY !== "number" ||
      typeof state.expiresAt !== "number" ||
      state.expiresAt < Date.now()
    ) {
      return null;
    }

    return state as StoryReturnState;
  } catch {
    return null;
  }
}

export function getStoryReturnState() {
  return readStoryReturnState();
}

export function consumeStoryReturnState() {
  return readStoryReturnState(true);
}
