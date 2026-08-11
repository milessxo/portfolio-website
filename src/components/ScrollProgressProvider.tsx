"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type MutableRefObject,
  type ReactNode,
} from "react";
import {
  getStoryPosition,
  type ChapterName as StoryChapterName,
  type StorySegmentId,
} from "@/experience/storyConfig";
import { usePathname } from "next/navigation";

export type ChapterName = StoryChapterName;

export type ScrollSnapshot = {
  progress: number;
  activeChapter: ChapterName;
  segmentId: StorySegmentId;
  openingMode: ScrollRuntime["openingMode"];
  sceneReady: boolean;
  sceneFailed: boolean;
  reducedMotion: boolean;
  finePointer: boolean;
  coarsePointer: boolean;
  lowCapability: boolean;
  webglAvailable: boolean;
  desktopStory: boolean;
  capabilitiesResolved: boolean;
};

export type ScrollRuntime = {
  targetProgress: number;
  displayProgress: number;
  /** Compatibility aliases for scene prototypes that have not been retired yet. */
  storyProgress: number;
  activeChapter: ChapterName;
  segmentId: StorySegmentId;
  segmentProgress: number;
  chapterId: ChapterName;
  chapterProgress: number;
  direction: -1 | 0 | 1;
  pointerX: number;
  pointerY: number;
  reducedMotion: boolean;
  finePointer: boolean;
  coarsePointer: boolean;
  lowCapability: boolean;
  webglAvailable: boolean;
  desktopStory: boolean;
  sceneReady: boolean;
  sceneFailed: boolean;
  capabilitiesResolved: boolean;
  openingMode: "loading" | "intro" | "departing" | "story";
  departureProgress: number;
};

const initialPosition = getStoryPosition(0);

const initialSnapshot: ScrollSnapshot = {
  progress: 0,
  activeChapter: "home",
  segmentId: "intro-to-hero",
  openingMode: "loading",
  sceneReady: false,
  sceneFailed: false,
  reducedMotion: false,
  finePointer: false,
  coarsePointer: false,
  lowCapability: false,
  webglAvailable: false,
  desktopStory: false,
  capabilitiesResolved: false,
};

const initialRuntime: ScrollRuntime = {
  targetProgress: 0,
  displayProgress: 0,
  storyProgress: 0,
  activeChapter: "home",
  segmentId: initialPosition.segmentId,
  segmentProgress: initialPosition.segmentProgress,
  chapterId: initialPosition.chapterId,
  chapterProgress: initialPosition.chapterProgress,
  direction: 0,
  pointerX: 0,
  pointerY: 0,
  reducedMotion: false,
  finePointer: false,
  coarsePointer: false,
  lowCapability: false,
  webglAvailable: false,
  desktopStory: false,
  sceneReady: false,
  sceneFailed: false,
  capabilitiesResolved: false,
  openingMode: "loading",
  departureProgress: 0,
};

type StoryMetrics = {
  top: number;
  distance: number;
};

type ScrollContextValue = {
  snapshot: ScrollSnapshot;
  runtimeRef: MutableRefObject<ScrollRuntime>;
  subscribeFrame: (listener: () => void) => () => void;
  setSceneStatus: (ready: boolean, failed?: boolean) => void;
  scrollToProgress: (progress: number, behavior?: ScrollBehavior) => void;
  setOpeningMode: (
    mode: ScrollRuntime["openingMode"],
    departureProgress?: number,
  ) => void;
};

const defaultRuntimeRef = {
  current: initialRuntime,
} as MutableRefObject<ScrollRuntime>;

const ScrollContext = createContext<ScrollContextValue>({
  snapshot: initialSnapshot,
  runtimeRef: defaultRuntimeRef,
  subscribeFrame: () => () => undefined,
  setSceneStatus: () => undefined,
  scrollToProgress: () => undefined,
  setOpeningMode: () => undefined,
});

function snapshotsMatch(a: ScrollSnapshot, b: ScrollSnapshot) {
  return (
    a.progress === b.progress &&
    a.activeChapter === b.activeChapter &&
    a.segmentId === b.segmentId &&
    a.openingMode === b.openingMode &&
    a.sceneReady === b.sceneReady &&
    a.sceneFailed === b.sceneFailed &&
    a.reducedMotion === b.reducedMotion &&
    a.finePointer === b.finePointer &&
    a.coarsePointer === b.coarsePointer &&
    a.lowCapability === b.lowCapability &&
    a.webglAvailable === b.webglAvailable &&
    a.desktopStory === b.desktopStory &&
    a.capabilitiesResolved === b.capabilitiesResolved
  );
}

function detectWebgl() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch {
    return false;
  }
}

export function ScrollProgressProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const runtimeRef = useRef<ScrollRuntime>({ ...initialRuntime });
  const snapshotRef = useRef<ScrollSnapshot>(initialSnapshot);
  const metricsRef = useRef<StoryMetrics>({ top: 0, distance: 1 });
  const snapshotListenersRef = useRef(new Set<() => void>());
  const frameListenersRef = useRef(new Set<() => void>());
  const scrollFrameRef = useRef<number | null>(null);
  const storyFrameRef = useRef<number | null>(null);
  const previousStoryTimeRef = useRef<number | null>(null);

  const subscribe = useCallback((listener: () => void) => {
    snapshotListenersRef.current.add(listener);
    return () => snapshotListenersRef.current.delete(listener);
  }, []);

  const subscribeFrame = useCallback((listener: () => void) => {
    frameListenersRef.current.add(listener);
    return () => frameListenersRef.current.delete(listener);
  }, []);

  const getSnapshot = useCallback(() => snapshotRef.current, []);

  const publishSnapshot = useCallback(() => {
    const runtime = runtimeRef.current;
    const next: ScrollSnapshot = {
      progress: runtime.targetProgress,
      activeChapter: runtime.chapterId,
      segmentId: runtime.segmentId,
      openingMode: runtime.openingMode,
      sceneReady: runtime.sceneReady,
      sceneFailed: runtime.sceneFailed,
      reducedMotion: runtime.reducedMotion,
      finePointer: runtime.finePointer,
      coarsePointer: runtime.coarsePointer,
      lowCapability: runtime.lowCapability,
      webglAvailable: runtime.webglAvailable,
      desktopStory: runtime.desktopStory,
      capabilitiesResolved: runtime.capabilitiesResolved,
    };

    if (!snapshotsMatch(snapshotRef.current, next)) {
      snapshotRef.current = next;
      snapshotListenersRef.current.forEach((listener) => listener());
    }
  }, []);

  const setSceneStatus = useCallback(
    (ready: boolean, failed = false) => {
      runtimeRef.current.sceneReady = ready;
      runtimeRef.current.sceneFailed = failed;
      publishSnapshot();
      frameListenersRef.current.forEach((listener) => listener());
    },
    [publishSnapshot],
  );

  const setOpeningMode = useCallback(
    (mode: ScrollRuntime["openingMode"], departureProgress = 0) => {
      runtimeRef.current.openingMode = mode;
      runtimeRef.current.departureProgress = Math.min(
        1,
        Math.max(0, departureProgress),
      );
      frameListenersRef.current.forEach((listener) => listener());
      publishSnapshot();
    },
    [publishSnapshot],
  );

  const scrollToProgress = useCallback(
    (progress: number, behavior: ScrollBehavior = "auto") => {
      const normalized = Math.min(1, Math.max(0, progress));
      const metrics = metricsRef.current;
      const top = metrics.top + metrics.distance * normalized;
      window.scrollTo({ top, left: 0, behavior });
    },
    [],
  );

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");
    const desktopQuery = window.matchMedia("(min-width: 48.001rem)");
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
      .deviceMemory;
    const lowCapability =
      navigator.hardwareConcurrency <= 4 ||
      (deviceMemory !== undefined && deviceMemory <= 4);
    const webglAvailable = detectWebgl();
    let observedStoryTrack: HTMLElement | null = null;
    const resizeObserver = new ResizeObserver(() => {
      updateMetrics();
      requestScrollUpdate();
    });

    const updateMetrics = () => {
      const storyTrack = document.querySelector<HTMLElement>("[data-story-track]");
      if (storyTrack !== observedStoryTrack) {
        if (observedStoryTrack) resizeObserver.unobserve(observedStoryTrack);
        observedStoryTrack = storyTrack;
        if (observedStoryTrack) resizeObserver.observe(observedStoryTrack);
      }
      if (storyTrack && runtimeRef.current.desktopStory) {
        const rect = storyTrack.getBoundingClientRect();
        metricsRef.current = {
          top: rect.top + window.scrollY,
          distance: Math.max(storyTrack.offsetHeight - window.innerHeight, 1),
        };
        return;
      }

      metricsRef.current = {
        top: 0,
        distance: Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1,
        ),
      };
    };

    const applyPosition = (progress: number) => {
      const position = getStoryPosition(progress);
      runtimeRef.current.segmentId = position.segmentId;
      runtimeRef.current.segmentProgress = position.segmentProgress;
      runtimeRef.current.chapterId = position.chapterId;
      runtimeRef.current.activeChapter = position.chapterId;
      runtimeRef.current.chapterProgress = position.chapterProgress;

      const root = document.querySelector<HTMLElement>("[data-story-experience]");
      if (root) {
        root.dataset.storySegment = position.segmentId;
        root.dataset.storyChapter = position.chapterId;
        root.dataset.storyProgress = progress.toFixed(4);
        root.dataset.storyComplete = progress >= 0.999 ? "true" : "false";
      }
      document.documentElement.dataset.sceneSide =
        position.chapterId === "about" || position.chapterId === "projects"
          ? "left"
          : "right";
    };

    const updateStoryProgress = (time: number) => {
      storyFrameRef.current = null;
      const previousTime = previousStoryTimeRef.current ?? time;
      const delta = Math.min((time - previousTime) / 1000, 0.08);
      previousStoryTimeRef.current = time;
      const runtime = runtimeRef.current;
      const speed = runtime.reducedMotion
        ? Number.POSITIVE_INFINITY
        : runtime.coarsePointer
          ? 6
          : 2.4;
      const response = runtime.reducedMotion
        ? 1
        : 1 - Math.exp(-speed * delta);

      runtime.displayProgress +=
        (runtime.targetProgress - runtime.displayProgress) * response;

      if (Math.abs(runtime.targetProgress - runtime.displayProgress) < 0.0005) {
        runtime.displayProgress = runtime.targetProgress;
      }
      runtime.storyProgress = runtime.displayProgress;

      applyPosition(runtime.displayProgress);
      frameListenersRef.current.forEach((listener) => listener());
      publishSnapshot();

      if (runtime.displayProgress !== runtime.targetProgress) {
        storyFrameRef.current = window.requestAnimationFrame(updateStoryProgress);
      } else {
        previousStoryTimeRef.current = null;
      }
    };

    const requestStoryFrame = () => {
      if (storyFrameRef.current === null) {
        storyFrameRef.current = window.requestAnimationFrame(updateStoryProgress);
      }
    };

    const updateScroll = () => {
      scrollFrameRef.current = null;
      const runtime = runtimeRef.current;
      const previousTarget = runtime.targetProgress;
      const rawProgress =
        (window.scrollY - metricsRef.current.top) / metricsRef.current.distance;
      const target = Math.min(1, Math.max(0, rawProgress));

      runtime.direction =
        target > previousTarget ? 1 : target < previousTarget ? -1 : runtime.direction;
      runtime.targetProgress = target;
      if (runtime.reducedMotion) {
        runtime.displayProgress = target;
        runtime.storyProgress = target;
        applyPosition(target);
      }

      requestStoryFrame();
      publishSnapshot();
    };

    const requestScrollUpdate = () => {
      if (scrollFrameRef.current === null) {
        scrollFrameRef.current = window.requestAnimationFrame(updateScroll);
      }
    };

    const updateCapabilities = () => {
      const runtime = runtimeRef.current;
      runtime.reducedMotion = reducedQuery.matches;
      runtime.finePointer = finePointerQuery.matches;
      runtime.coarsePointer = coarsePointerQuery.matches;
      runtime.lowCapability = lowCapability;
      runtime.webglAvailable = webglAvailable;
      runtime.capabilitiesResolved = true;
      runtime.desktopStory =
        desktopQuery.matches &&
        !runtime.reducedMotion &&
        !runtime.lowCapability &&
        runtime.webglAvailable;

      updateMetrics();
      requestScrollUpdate();
      publishSnapshot();
    };

    const updatePointer = (event: PointerEvent) => {
      const runtime = runtimeRef.current;
      if (!runtime.finePointer || runtime.reducedMotion || runtime.lowCapability) {
        return;
      }
      runtime.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
      runtime.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      frameListenersRef.current.forEach((listener) => listener());
    };

    updateCapabilities();
    updateMetrics();
    requestScrollUpdate();

    const mutationObserver = new MutationObserver(() => {
      updateMetrics();
      requestScrollUpdate();
    });
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    updateMetrics();

    window.addEventListener("scroll", requestScrollUpdate, { passive: true });
    window.addEventListener("resize", updateCapabilities, { passive: true });
    window.addEventListener("pointermove", updatePointer, { passive: true });
    reducedQuery.addEventListener("change", updateCapabilities);
    finePointerQuery.addEventListener("change", updateCapabilities);
    coarsePointerQuery.addEventListener("change", updateCapabilities);
    desktopQuery.addEventListener("change", updateCapabilities);

    return () => {
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("scroll", requestScrollUpdate);
      window.removeEventListener("resize", updateCapabilities);
      window.removeEventListener("pointermove", updatePointer);
      reducedQuery.removeEventListener("change", updateCapabilities);
      finePointerQuery.removeEventListener("change", updateCapabilities);
      coarsePointerQuery.removeEventListener("change", updateCapabilities);
      desktopQuery.removeEventListener("change", updateCapabilities);
      if (scrollFrameRef.current !== null) {
        window.cancelAnimationFrame(scrollFrameRef.current);
      }
      if (storyFrameRef.current !== null) {
        window.cancelAnimationFrame(storyFrameRef.current);
      }
    };
  }, [pathname, publishSnapshot]);

  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => initialSnapshot,
  );

  return (
    <ScrollContext.Provider
      value={{
        snapshot,
        runtimeRef,
        subscribeFrame,
        setSceneStatus,
        scrollToProgress,
        setOpeningMode,
      }}
    >
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollProgress() {
  return useContext(ScrollContext);
}
