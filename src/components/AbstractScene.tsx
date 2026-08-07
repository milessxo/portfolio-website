"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useScrollProgress } from "./ScrollProgressProvider";
import { useTheme } from "./ThemeProvider";

function SceneObjects() {
  const { runtimeRef } = useScrollProgress();
  const { theme } = useTheme();
  const platform = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const monolith = useRef<THREE.Mesh>(null);
  const accent = useRef<THREE.Mesh>(null);
  const isDark = theme === "dark";
  const palette = isDark
    ? { background: "#242321", surface: "#b7a99b", accent: "#d8cfc4", shadow: "#554b42" }
    : { background: "#f6f3ee", surface: "#a8927d", accent: "#1f1f1f", shadow: "#d8cfc4" };

  const particles = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        x: Math.cos(index * 1.7) * (1.8 + (index % 2) * 0.45),
        y: 0.25 + (index % 3) * 0.42,
        z: Math.sin(index * 1.7) * 1.45,
        scale: 0.025 + (index % 3) * 0.012,
      })),
    [],
  );

  useFrame((_, delta) => {
    const runtime = runtimeRef.current;
    const { activeChapter, storyProgress, pointerX, pointerY, reducedMotion, finePointer } = runtime;
    const chapterIndex =
      activeChapter === "home"
        ? 0
        : activeChapter === "about"
          ? 1
          : activeChapter === "skills"
            ? 2
            : activeChapter === "projects"
              ? 3
              : 4;
    const targetRotation = chapterIndex * 0.25 + storyProgress * 0.45;
    const targetY = (chapterIndex - 1.5) * 0.08;
    const pointerRotation = finePointer && !reducedMotion ? pointerX * 0.055 : 0;
    const pointerLift = finePointer && !reducedMotion ? pointerY * 0.04 : 0;
    const drift = reducedMotion ? 0 : Math.sin(performance.now() * 0.00035) * 0.035;

    if (platform.current) {
      platform.current.rotation.y = THREE.MathUtils.damp(
        platform.current.rotation.y,
        targetRotation + pointerRotation,
        2.6,
        delta,
      );
      platform.current.position.y = THREE.MathUtils.damp(
        platform.current.position.y,
        targetY + pointerLift + drift,
        2.4,
        delta,
      );
    }
    if (orbit.current) {
      orbit.current.rotation.y = THREE.MathUtils.damp(
        orbit.current.rotation.y,
        -targetRotation * 0.7,
        2.2,
        delta,
      );
      orbit.current.rotation.x = THREE.MathUtils.damp(
        orbit.current.rotation.x,
        reducedMotion ? 0.18 : 0.18 + Math.sin(performance.now() * 0.00025) * 0.08,
        2,
        delta,
      );
    }
    if (monolith.current) {
      monolith.current.rotation.y = THREE.MathUtils.damp(
        monolith.current.rotation.y,
        targetRotation * 1.5,
        2,
        delta,
      );
      monolith.current.rotation.z = THREE.MathUtils.damp(
        monolith.current.rotation.z,
        chapterIndex >= 3 ? -0.12 : 0,
        2,
        delta,
      );
    }
    if (accent.current) {
      accent.current.position.y = THREE.MathUtils.damp(
        accent.current.position.y,
        0.9 + chapterIndex * 0.08,
        2.5,
        delta,
      );
    }
  });

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.background, 4.5, 9]} />
      <ambientLight intensity={isDark ? 1.1 : 1.7} />
      <directionalLight position={[3, 4, 3]} intensity={isDark ? 2 : 2.4} color={palette.accent} />
      <directionalLight position={[-3, 1, -2]} intensity={0.8} color={palette.surface} />

      <group ref={platform} position={[1.05, 0, 0]}>
        <mesh castShadow receiveShadow rotation={[-0.12, 0.18, 0.08]}>
          <cylinderGeometry args={[1.55, 1.8, 0.24, 8]} />
          <meshStandardMaterial color={palette.shadow} roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh castShadow position={[0, 0.25, 0]} rotation={[0.08, 0.15, -0.04]}>
          <boxGeometry args={[1.35, 0.25, 1.08]} />
          <meshStandardMaterial color={palette.surface} roughness={0.78} />
        </mesh>
        <mesh ref={monolith} castShadow position={[-0.05, 0.82, 0]} rotation={[0, 0.2, 0]}>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color={palette.accent} roughness={0.68} metalness={0.08} />
        </mesh>
        <mesh castShadow position={[0.82, 0.65, -0.2]} rotation={[0.15, 0.1, 0.22]}>
          <icosahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color={palette.surface} roughness={0.7} />
        </mesh>
        <mesh ref={accent} castShadow position={[-0.74, 0.75, 0.25]}>
          <sphereGeometry args={[0.22, 12, 8]} />
          <meshStandardMaterial color={palette.accent} roughness={0.5} emissive={palette.shadow} emissiveIntensity={0.12} />
        </mesh>
      </group>

      <group ref={orbit} position={[1.05, 0.28, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.35, 0.018, 6, 32]} />
          <meshBasicMaterial color={palette.surface} transparent opacity={0.65} />
        </mesh>
        {particles.map((particle) => (
          <mesh key={`${particle.x}-${particle.z}`} position={[particle.x, particle.y, particle.z]} scale={particle.scale}>
            <sphereGeometry args={[1, 6, 4]} />
            <meshBasicMaterial color={palette.accent} transparent opacity={0.72} />
          </mesh>
        ))}
      </group>
    </>
  );
}

export function AbstractScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.35, 4.8], fov: 34 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      shadows
      frameloop="always"
    >
      <SceneObjects />
    </Canvas>
  );
}
