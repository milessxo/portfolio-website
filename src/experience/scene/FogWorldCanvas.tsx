"use client";

import { Canvas, type RootState } from "@react-three/fiber";
import { useCallback } from "react";
import { useScrollProgress } from "@/components/ScrollProgressProvider";
import { FogWorld } from "./FogWorld";

export function FogWorldCanvas() {
  const { snapshot, setSceneStatus } = useScrollProgress();
  const markReady = useCallback((state: RootState) => {
    state.invalidate();
    window.requestAnimationFrame(() => {
      state.invalidate();
      setSceneStatus(true, false);
    });
  }, [setSceneStatus]);

  return (
    <Canvas
      camera={{ position: [0, 0.8, 7.2], fov: 34, near: 0.1, far: 30 }}
      dpr={snapshot.coarsePointer ? 1 : [1, 1.25]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      }}
      shadows={snapshot.coarsePointer ? false : "percentage"}
      frameloop={
        snapshot.openingMode === "intro" || snapshot.openingMode === "departing"
          ? "always"
          : "demand"
      }
      onCreated={markReady}
    >
      <FogWorld />
    </Canvas>
  );
}
