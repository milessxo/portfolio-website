"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useScrollProgress } from "@/components/ScrollProgressProvider";
import { useTheme } from "@/components/ThemeProvider";
import {
  createMutableSceneState,
  writeSceneState,
} from "./sceneStates";

const nodeTargets = [
  [-0.72, 1.25, 0.12],
  [0.72, 1.25, 0.12],
  [-0.72, 0.48, 0.12],
  [0.72, 0.48, 0.12],
] as const;

const dustPositions = [
  [-1.8, 0.25, -0.7],
  [-0.9, 1.85, -0.4],
  [0.2, 2.15, -0.9],
  [1.25, 1.7, -0.5],
  [1.8, 0.55, -0.8],
] as const;

function getSceneAvoidanceX(segmentId: string, segmentProgress: number) {
  const easedProgress = Math.min(1, Math.max(0, segmentProgress / 0.42));
  const eased = easedProgress * easedProgress * (3 - 2 * easedProgress);

  switch (segmentId) {
    case "hero-to-about":
      return -0.4 * eased;
    case "about-hold":
      return -0.4;
    case "about-to-skills":
      return -0.4 + 1.25 * eased;
    case "skills-hold":
      return 0.85;
    case "skills-to-work":
      return 0.85 - 1.85 * eased;
    case "work-discord":
    case "work-transition":
    case "work-study-buddy":
      return -1;
    case "work-to-contact":
      return -1 + 1.85 * eased;
    case "contact-hold":
      return 0.85;
    default:
      return 0;
  }
}

function SceneRig() {
  const { runtimeRef, subscribeFrame } = useScrollProgress();
  const { theme } = useTheme();
  const { camera, invalidate, size } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const leftFoundationRef = useRef<THREE.Mesh>(null);
  const rightFoundationRef = useRef<THREE.Mesh>(null);
  const seedRef = useRef<THREE.Mesh>(null);
  const roundFormRef = useRef<THREE.Mesh>(null);
  const angularFormRef = useRef<THREE.Mesh>(null);
  const nodeInstancesRef = useRef<THREE.InstancedMesh>(null);
  const dustInstancesRef = useRef<THREE.InstancedMesh>(null);
  const firstFrameRef = useRef<THREE.Group>(null);
  const secondFrameRef = useRef<THREE.Group>(null);
  const threadRef = useRef<THREE.Mesh>(null);
  const stateRef = useRef(createMutableSceneState());
  const storyStartRef = useRef(createMutableSceneState());
  const targetRef = useRef(new THREE.Vector3());
  const openingElapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isDark = theme === "dark";
  const palette = isDark
    ? {
        background: "#1f1f1f",
        foundation: "#4b4540",
        surface: "#c2ae9b",
        highlight: "#f6f3ee",
        line: "#d8cfc4",
      }
    : {
        background: "#f6f3ee",
        foundation: "#d8cfc4",
        surface: "#a8927d",
        highlight: "#1f1f1f",
        line: "#735d4c",
      };

  useEffect(() => {
    invalidate();
    return subscribeFrame(invalidate);
  }, [invalidate, subscribeFrame]);

  useFrame((_, delta) => {
    const runtime = runtimeRef.current;
    const scene = writeSceneState(runtime.displayProgress, stateRef.current);
    const storyStart = writeSceneState(0, storyStartRef.current);
    const isStory = runtime.openingMode === "story";
    const isLoading = runtime.openingMode === "loading";
    if (runtime.openingMode === "intro") {
      openingElapsedRef.current += delta;
    }
    if (isLoading) {
      openingElapsedRef.current = 0;
    }

    const emergence = THREE.MathUtils.smoothstep(
      Math.min(1, openingElapsedRef.current / 1.55),
      0,
      1,
    );
    const moveToLeft = THREE.MathUtils.smoothstep(
      Math.min(1, Math.max(0, (openingElapsedRef.current - 1.2) / 1.45)),
      0,
      1,
    );
    const handoff = isStory
      ? 1
      : runtime.openingMode === "departing"
        ? THREE.MathUtils.smoothstep(runtime.departureProgress, 0, 1)
        : 0;

    if (!isStory) {
      const openingRootScale = isLoading ? 0 : 0.025 + emergence * 0.46;
      const openingValues = {
        rootX: -2.3 * moveToLeft,
        rootY: 0.06,
        rootRotationY: 0.2 + emergence * 0.35,
        rootScale: openingRootScale,
        cameraX: 0,
        cameraY: 0.2,
        cameraZ: 7.2,
        targetX: 0,
        targetY: 0.34,
        targetZ: 0,
        foundationFold: Math.PI * 0.5,
        foundationSpread: 0,
        dualSpread: 0.001,
        nodeSpread: 0.001,
        frameAmount: 0.001,
        projectFocus: 0,
        gatewayAmount: 0,
        threadAmount: 0.001,
      };

      (Object.keys(openingValues) as Array<keyof typeof openingValues>).forEach(
        (key) => {
          scene[key] = THREE.MathUtils.lerp(
            openingValues[key],
            storyStart[key],
            handoff,
          );
        },
      );
    }
    const pointerEnabled =
      runtime.finePointer && !runtime.reducedMotion && !runtime.lowCapability;
    pointerRef.current.x = THREE.MathUtils.damp(
      pointerRef.current.x,
      pointerEnabled ? runtime.pointerX : 0,
      6,
      delta,
    );
    pointerRef.current.y = THREE.MathUtils.damp(
      pointerRef.current.y,
      pointerEnabled ? runtime.pointerY : 0,
      6,
      delta,
    );

    if (rootRef.current) {
      rootRef.current.visible = !isLoading;
      const sceneAvoidanceX = isStory && size.width >= 1024
        ? getSceneAvoidanceX(runtime.segmentId, runtime.segmentProgress)
        : 0;
      const compositionX = size.width < 1024 ? 0 : scene.rootX + sceneAvoidanceX;
      const targetRootX = compositionX + pointerRef.current.x * 0.08;
      const targetRootY = scene.rootY - pointerRef.current.y * 0.05;
    const storyScaleFactor = size.width >= 1024 ? 0.58 : 1;
    const targetRootScale =
      scene.rootScale * THREE.MathUtils.lerp(1, storyScaleFactor, isStory ? 1 : handoff);
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, targetRootX, 4.2, delta);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, targetRootY, 4.2, delta);
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, 0, 4.2, delta);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        scene.rootRotationY + pointerRef.current.x * THREE.MathUtils.degToRad(2),
        3.8,
        delta,
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        pointerRef.current.y * THREE.MathUtils.degToRad(1.5),
        3.8,
        delta,
      );
      rootRef.current.scale.setScalar(
        THREE.MathUtils.damp(rootRef.current.scale.x, targetRootScale, 4.2, delta),
      );
    }

    if (leftFoundationRef.current && rightFoundationRef.current) {
      leftFoundationRef.current.position.x = THREE.MathUtils.damp(leftFoundationRef.current.position.x, -0.48 - scene.foundationSpread, 4.5, delta);
      rightFoundationRef.current.position.x = THREE.MathUtils.damp(rightFoundationRef.current.position.x, 0.48 + scene.foundationSpread, 4.5, delta);
      leftFoundationRef.current.rotation.z = THREE.MathUtils.damp(leftFoundationRef.current.rotation.z, scene.foundationFold, 4.5, delta);
      rightFoundationRef.current.rotation.z = THREE.MathUtils.damp(rightFoundationRef.current.rotation.z, -scene.foundationFold, 4.5, delta);
    }

    if (seedRef.current) {
      seedRef.current.rotation.y = THREE.MathUtils.damp(seedRef.current.rotation.y, runtime.displayProgress * Math.PI * 1.2, 3.4, delta);
      seedRef.current.rotation.x = THREE.MathUtils.damp(seedRef.current.rotation.x, runtime.displayProgress * Math.PI * 0.35, 3.4, delta);
      seedRef.current.scale.setScalar(
        THREE.MathUtils.damp(
          seedRef.current.scale.x,
          Math.max(0.45, 0.78 + scene.threadAmount * 0.22 - scene.frameAmount * 0.45),
          4.2,
          delta,
        ),
      );
    }

    if (roundFormRef.current && angularFormRef.current) {
      roundFormRef.current.position.x = THREE.MathUtils.damp(roundFormRef.current.position.x, -0.28 - scene.dualSpread * 0.58, 4.5, delta);
      angularFormRef.current.position.x = THREE.MathUtils.damp(angularFormRef.current.position.x, 0.28 + scene.dualSpread * 0.58, 4.5, delta);
      const dualScale = 0.02 + scene.dualSpread * 0.75;
      roundFormRef.current.scale.setScalar(THREE.MathUtils.damp(roundFormRef.current.scale.x, dualScale, 4.5, delta));
      angularFormRef.current.scale.setScalar(THREE.MathUtils.damp(angularFormRef.current.scale.x, dualScale, 4.5, delta));
    }

    if (nodeInstancesRef.current) {
      for (let index = 0; index < nodeTargets.length; index += 1) {
        const target = nodeTargets[index];
        dummy.position.set(
          target[0] * scene.nodeSpread,
          0.85 + (target[1] - 0.85) * scene.nodeSpread,
          target[2],
        );
        dummy.rotation.set(0, runtime.displayProgress * 2 + index * 0.4, 0);
        dummy.scale.setScalar(isStory ? 0.04 + scene.nodeSpread * 0.16 : scene.nodeSpread * 0.16);
        dummy.updateMatrix();
        nodeInstancesRef.current.setMatrixAt(index, dummy.matrix);
      }
      nodeInstancesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (dustInstancesRef.current) {
      for (let index = 0; index < dustPositions.length; index += 1) {
        const position = dustPositions[index];
        dummy.position.set(position[0], position[1], position[2]);
        dummy.rotation.set(0, runtime.displayProgress * 0.8 + index, 0);
        dummy.scale.setScalar(isStory ? 0.035 + (index % 2) * 0.018 : 0);
        dummy.updateMatrix();
        dustInstancesRef.current.setMatrixAt(index, dummy.matrix);
      }
      dustInstancesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (firstFrameRef.current && secondFrameRef.current) {
      const frameScale = Math.max(0.001, scene.frameAmount);
      firstFrameRef.current.scale.setScalar(
        THREE.MathUtils.damp(firstFrameRef.current.scale.x, frameScale * (1.08 - scene.projectFocus * 0.16), 4.5, delta),
      );
      secondFrameRef.current.scale.setScalar(
        THREE.MathUtils.damp(secondFrameRef.current.scale.x, frameScale * (0.92 + scene.projectFocus * 0.16), 4.5, delta),
      );
      firstFrameRef.current.position.x = THREE.MathUtils.damp(firstFrameRef.current.position.x, -0.74 - scene.gatewayAmount * 0.2, 4.5, delta);
      firstFrameRef.current.position.y = THREE.MathUtils.damp(firstFrameRef.current.position.y, 1.03, 4.5, delta);
      firstFrameRef.current.position.z = THREE.MathUtils.damp(firstFrameRef.current.position.z, -scene.projectFocus * 0.22, 4.5, delta);
      secondFrameRef.current.position.x = THREE.MathUtils.damp(secondFrameRef.current.position.x, 0.74 + scene.gatewayAmount * 0.2, 4.5, delta);
      secondFrameRef.current.position.y = THREE.MathUtils.damp(secondFrameRef.current.position.y, 1.03, 4.5, delta);
      secondFrameRef.current.position.z = THREE.MathUtils.damp(secondFrameRef.current.position.z, -(1 - scene.projectFocus) * 0.22, 4.5, delta);
      firstFrameRef.current.rotation.y = THREE.MathUtils.damp(firstFrameRef.current.rotation.y, -scene.gatewayAmount * 0.42, 4.5, delta);
      secondFrameRef.current.rotation.y = THREE.MathUtils.damp(secondFrameRef.current.rotation.y, scene.gatewayAmount * 0.42, 4.5, delta);
    }

    if (threadRef.current) {
      threadRef.current.scale.setScalar(THREE.MathUtils.damp(threadRef.current.scale.x, Math.max(0.001, scene.threadAmount), 4.5, delta));
      threadRef.current.rotation.z = THREE.MathUtils.damp(threadRef.current.rotation.z, runtime.displayProgress * Math.PI * 0.65, 3.4, delta);
    }

    const cameraDistance = scene.cameraZ;
    const cameraAzimuth = scene.cameraX;
    const cameraElevation = scene.cameraY;
    const cameraTargetX = size.width < 1024 ? 0 : scene.targetX;
    const desiredCameraX =
      cameraTargetX +
      Math.sin(cameraAzimuth) * Math.cos(cameraElevation) * cameraDistance;
    const desiredCameraY =
      scene.targetY + Math.sin(cameraElevation) * cameraDistance;
    const desiredCameraZ =
      scene.targetZ +
      Math.cos(cameraAzimuth) * Math.cos(cameraElevation) * cameraDistance;

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      desiredCameraX + pointerRef.current.x * 0.035,
      4.5,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      desiredCameraY - pointerRef.current.y * 0.025,
      4.5,
      delta,
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      desiredCameraZ,
      4.5,
      delta,
    );
    targetRef.current.x = THREE.MathUtils.damp(
      targetRef.current.x,
      cameraTargetX,
      4.5,
      delta,
    );
    targetRef.current.y = THREE.MathUtils.damp(
      targetRef.current.y,
      scene.targetY,
      4.5,
      delta,
    );
    targetRef.current.z = THREE.MathUtils.damp(
      targetRef.current.z,
      scene.targetZ,
      4.5,
      delta,
    );
    camera.lookAt(targetRef.current);
  });

  return (
    <>
      <color attach="background" args={[palette.background]} />
      <fog attach="fog" args={[palette.background, 4.8, 9]} />
      <ambientLight intensity={isDark ? 1.25 : 1.65} />
      <directionalLight
        castShadow
        position={[3, 5, 4]}
        intensity={isDark ? 2.1 : 2.35}
        color={palette.highlight}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight
        position={[-3, 2, -2]}
        intensity={0.75}
        color={palette.surface}
      />

      <group ref={rootRef}>
        <mesh castShadow receiveShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[1.48, 1.7, 0.18, 8]} />
          <meshStandardMaterial color={palette.foundation} roughness={0.9} />
        </mesh>

        <mesh ref={leftFoundationRef} castShadow position={[-0.48, 0.22, 0]}>
          <boxGeometry args={[0.92, 0.16, 1.08]} />
          <meshStandardMaterial color={palette.surface} roughness={0.76} />
        </mesh>
        <mesh ref={rightFoundationRef} castShadow position={[0.48, 0.22, 0]}>
          <boxGeometry args={[0.92, 0.16, 1.08]} />
          <meshStandardMaterial color={palette.surface} roughness={0.76} />
        </mesh>

        <mesh ref={seedRef} castShadow position={[0, 0.83, 0]}>
          <cylinderGeometry args={[0.48, 0.54, 0.58, 6]} />
          <meshStandardMaterial
            color={palette.highlight}
            roughness={0.58}
            metalness={0.06}
          />
        </mesh>

        <mesh ref={roundFormRef} castShadow position={[-0.28, 0.88, 0.1]}>
          <sphereGeometry args={[0.27, 12, 8]} />
          <meshStandardMaterial color={palette.surface} roughness={0.72} />
        </mesh>
        <mesh ref={angularFormRef} castShadow position={[0.28, 0.88, 0.1]}>
          <icosahedronGeometry args={[0.31, 0]} />
          <meshStandardMaterial color={palette.line} roughness={0.68} />
        </mesh>

        <instancedMesh ref={nodeInstancesRef} args={[undefined, undefined, 4]} castShadow>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={palette.line} roughness={0.6} />
        </instancedMesh>

        <group ref={firstFrameRef} scale={0.001}>
          <mesh castShadow position={[0, 0.64, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshStandardMaterial color={palette.highlight} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0, -0.64, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshStandardMaterial color={palette.highlight} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[-0.51, 0, 0]}>
            <boxGeometry args={[0.08, 1.36, 0.08]} />
            <meshStandardMaterial color={palette.highlight} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0.51, 0, 0]}>
            <boxGeometry args={[0.08, 1.36, 0.08]} />
            <meshStandardMaterial color={palette.highlight} roughness={0.62} />
          </mesh>
        </group>
        <group ref={secondFrameRef} scale={0.001}>
          <mesh castShadow position={[0, 0.64, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshStandardMaterial color={palette.line} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0, -0.64, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.08]} />
            <meshStandardMaterial color={palette.line} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[-0.51, 0, 0]}>
            <boxGeometry args={[0.08, 1.36, 0.08]} />
            <meshStandardMaterial color={palette.line} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[0.51, 0, 0]}>
            <boxGeometry args={[0.08, 1.36, 0.08]} />
            <meshStandardMaterial color={palette.line} roughness={0.62} />
          </mesh>
        </group>

        <mesh ref={threadRef} rotation={[Math.PI / 2, 0, 0]} scale={0.001}>
          <torusGeometry args={[1.42, 0.018, 6, 40]} />
          <meshBasicMaterial color={palette.line} />
        </mesh>

        <instancedMesh ref={dustInstancesRef} args={[undefined, undefined, 5]}>
          <sphereGeometry args={[1, 5, 4]} />
          <meshBasicMaterial color={palette.highlight} />
        </instancedMesh>
      </group>
    </>
  );
}

export function FogWorld() {
  return <SceneRig />;
}
