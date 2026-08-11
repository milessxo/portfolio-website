"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, type ReactNode } from "react";
import { useScrollProgress } from "./ScrollProgressProvider";

const FogWorldCanvas = dynamic(
  () =>
    import("@/experience/scene/FogWorldCanvas").then(
      (module) => module.FogWorldCanvas,
    ),
  { ssr: false },
);

class SceneErrorBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.error("FogWorld scene failed; using the static fallback.", error);
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function SceneLayer() {
  const { snapshot, setSceneStatus } = useScrollProgress();
  const canRender =
    snapshot.capabilitiesResolved &&
    snapshot.desktopStory &&
    snapshot.webglAvailable &&
    !snapshot.reducedMotion &&
    !snapshot.lowCapability;

  useEffect(() => {
    if (snapshot.capabilitiesResolved && !canRender) {
      setSceneStatus(true, true);
    }
  }, [canRender, setSceneStatus, snapshot.capabilitiesResolved]);

  return (
    <div
      className={`scene-shell ${canRender ? "scene-shell--live" : "scene-shell--fallback"}`}
      aria-hidden="true"
    >
      <div className="scene-fallback">
        <span />
        <span />
        <span />
      </div>
      {canRender && (
        <SceneErrorBoundary onFailure={() => setSceneStatus(true, true)}>
          <FogWorldCanvas />
        </SceneErrorBoundary>
      )}
    </div>
  );
}
