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
  const targetRef = useRef(new THREE.Vector3());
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
      const compositionX = size.width < 1024 ? 0 : scene.rootX;
      rootRef.current.position.set(
        compositionX + pointerRef.current.x * 0.08,
        scene.rootY - pointerRef.current.y * 0.05,
        0,
      );
      rootRef.current.rotation.y =
        scene.rootRotationY + pointerRef.current.x * THREE.MathUtils.degToRad(2);
      rootRef.current.rotation.x =
        pointerRef.current.y * THREE.MathUtils.degToRad(1.5);
      rootRef.current.scale.setScalar(scene.rootScale);
    }

    if (leftFoundationRef.current && rightFoundationRef.current) {
      leftFoundationRef.current.position.x = -0.48 - scene.foundationSpread;
      rightFoundationRef.current.position.x = 0.48 + scene.foundationSpread;
      leftFoundationRef.current.rotation.z = scene.foundationFold;
      rightFoundationRef.current.rotation.z = -scene.foundationFold;
    }

    if (seedRef.current) {
      seedRef.current.rotation.y = runtime.displayProgress * Math.PI * 1.2;
      seedRef.current.rotation.x = runtime.displayProgress * Math.PI * 0.35;
      seedRef.current.scale.setScalar(
        Math.max(0.45, 0.78 + scene.threadAmount * 0.22 - scene.frameAmount * 0.45),
      );
    }

    if (roundFormRef.current && angularFormRef.current) {
      roundFormRef.current.position.x = -0.28 - scene.dualSpread * 0.58;
      angularFormRef.current.position.x = 0.28 + scene.dualSpread * 0.58;
      roundFormRef.current.scale.setScalar(0.25 + scene.dualSpread * 0.75);
      angularFormRef.current.scale.setScalar(0.25 + scene.dualSpread * 0.75);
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
        dummy.scale.setScalar(0.04 + scene.nodeSpread * 0.16);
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
        dummy.scale.setScalar(0.035 + (index % 2) * 0.018);
        dummy.updateMatrix();
        dustInstancesRef.current.setMatrixAt(index, dummy.matrix);
      }
      dustInstancesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (firstFrameRef.current && secondFrameRef.current) {
      const frameScale = Math.max(0.001, scene.frameAmount);
      firstFrameRef.current.scale.setScalar(
        frameScale * (1.08 - scene.projectFocus * 0.16),
      );
      secondFrameRef.current.scale.setScalar(
        frameScale * (0.92 + scene.projectFocus * 0.16),
      );
      firstFrameRef.current.position.set(
        -0.74 - scene.gatewayAmount * 0.2,
        1.03,
        -scene.projectFocus * 0.22,
      );
      secondFrameRef.current.position.set(
        0.74 + scene.gatewayAmount * 0.2,
        1.03,
        -(1 - scene.projectFocus) * 0.22,
      );
      firstFrameRef.current.rotation.y = -scene.gatewayAmount * 0.42;
      secondFrameRef.current.rotation.y = scene.gatewayAmount * 0.42;
    }

    if (threadRef.current) {
      threadRef.current.scale.setScalar(Math.max(0.001, scene.threadAmount));
      threadRef.current.rotation.z = runtime.displayProgress * Math.PI * 0.65;
    }

    camera.position.set(
      scene.cameraX + pointerRef.current.x * 0.035,
      scene.cameraY - pointerRef.current.y * 0.025,
      scene.cameraZ,
    );
    targetRef.current.set(
      size.width < 1024 ? 0 : scene.targetX,
      scene.targetY,
      scene.targetZ,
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
          <dodecahedronGeometry args={[0.48, 0]} />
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
