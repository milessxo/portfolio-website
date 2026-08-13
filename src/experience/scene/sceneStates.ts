import {
  STORY_SEGMENT_MAP,
  clamp01,
  smoothstep,
} from "@/experience/storyConfig";

export type MutableSceneState = {
  rootX: number;
  rootY: number;
  rootRotationY: number;
  rootScale: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  foundationFold: number;
  foundationSpread: number;
  dualSpread: number;
  nodeSpread: number;
  frameAmount: number;
  projectFocus: number;
  gatewayAmount: number;
  threadAmount: number;
};

type SceneKeyframe = Readonly<MutableSceneState & { at: number }>;

const heroAt = STORY_SEGMENT_MAP["intro-to-hero"].end;
const aboutAt = STORY_SEGMENT_MAP["hero-to-about"].end;
const skillsAt = STORY_SEGMENT_MAP["about-to-skills"].end;
const workAt = STORY_SEGMENT_MAP["skills-to-work"].end;
const secondProjectAt = STORY_SEGMENT_MAP["work-transition"].end;
const thirdProjectAt = STORY_SEGMENT_MAP["work-transition-two"].end;
const contactAt = STORY_SEGMENT_MAP["work-to-contact"].end;

// This is one continuous scene rail. These are waypoints in one scrubbed
// animation, not section triggers: every scroll position between them is
// interpolated, while FogWorld damps the rendered transform each frame.
const keyframes: readonly SceneKeyframe[] = [
  {
    at: 0,
    rootX: 0,
    rootY: -0.12,
    rootRotationY: 0.02,
    rootScale: 0.78,
    cameraX: -0.15,
    cameraY: 0.22,
    cameraZ: 6.4,
    targetX: 0,
    targetY: 0.35,
    targetZ: 0,
    foundationFold: Math.PI * 0.4,
    foundationSpread: 0,
    dualSpread: 0,
    nodeSpread: 0,
    frameAmount: 0,
    projectFocus: 0,
    gatewayAmount: 0,
    threadAmount: 0,
  },
  {
    at: heroAt,
    rootX: 0.95,
    rootY: -0.02,
    rootRotationY: 0.28,
    rootScale: 1.02,
    cameraX: 0.18,
    cameraY: 0.18,
    cameraZ: 5.5,
    targetX: 0.05,
    targetY: 0.42,
    targetZ: 0,
    foundationFold: 0,
    foundationSpread: 0,
    dualSpread: 0.2,
    nodeSpread: 0,
    frameAmount: 0,
    projectFocus: 0,
    gatewayAmount: 0,
    threadAmount: 1,
  },
  {
    at: aboutAt,
    rootX: -1.8,
    rootY: 0.95,
    rootRotationY: 1.02,
    rootScale: 0.42,
    cameraX: -1.02,
    cameraY: 0.58,
    cameraZ: 5,
    targetX: -0.25,
    targetY: 0.38,
    targetZ: -0.1,
    foundationFold: -0.22,
    foundationSpread: 0.45,
    dualSpread: 1,
    nodeSpread: 0.1,
    frameAmount: 0,
    projectFocus: 0,
    gatewayAmount: 0,
    threadAmount: 1,
  },
  {
    at: skillsAt,
    rootX: 1.6,
    rootY: -0.02,
    rootRotationY: -1.22,
    rootScale: 1.01,
    cameraX: 0.62,
    cameraY: 0.2,
    cameraZ: 4.65,
    targetX: 0.3,
    targetY: 0.22,
    targetZ: 0.18,
    foundationFold: 0.15,
    foundationSpread: 0.18,
    dualSpread: 0.7,
    nodeSpread: 1,
    frameAmount: 0,
    projectFocus: 0,
    gatewayAmount: 0,
    threadAmount: 1,
  },
  {
    at: workAt,
    rootX: -2.4,
    rootY: -0.9,
    rootRotationY: 0.76,
    rootScale: 0.68,
    cameraX: 1.34,
    cameraY: 0.78,
    cameraZ: 4.25,
    targetX: 0,
    targetY: 0.52,
    targetZ: -0.18,
    foundationFold: Math.PI * 0.5,
    foundationSpread: 0.3,
    dualSpread: 0.25,
    nodeSpread: 0.15,
    frameAmount: 1,
    projectFocus: 0,
    gatewayAmount: 0,
    threadAmount: 1,
  },
  {
    at: secondProjectAt,
    rootX: -2.05,
    rootY: 0.16,
    rootRotationY: -1.08,
    rootScale: 0.68,
    cameraX: -0.55,
    cameraY: 0.3,
    cameraZ: 3.95,
    targetX: 0,
    targetY: 0.28,
    targetZ: 0.2,
    foundationFold: Math.PI * 0.5,
    foundationSpread: 0.3,
    dualSpread: 0.25,
    nodeSpread: 0.15,
    frameAmount: 1,
    projectFocus: 1,
    gatewayAmount: 0,
    threadAmount: 1,
  },
  {
    at: thirdProjectAt,
    rootX: -1.95,
    rootY: -0.08,
    rootRotationY: 1.58,
    rootScale: 0.71,
    cameraX: 1.12,
    cameraY: -0.18,
    cameraZ: 3.55,
    targetX: 0.12,
    targetY: 0.4,
    targetZ: 0.18,
    foundationFold: Math.PI * 0.5,
    foundationSpread: 0.24,
    dualSpread: 0.35,
    nodeSpread: 0.3,
    frameAmount: 1,
    projectFocus: 0.72,
    gatewayAmount: 0.1,
    threadAmount: 1,
  },
  {
    at: contactAt,
    rootX: 1.5,
    rootY: 0.02,
    rootRotationY: 0.34,
    rootScale: 1,
    cameraX: 0.12,
    cameraY: 0.12,
    cameraZ: 3.45,
    targetX: 0,
    targetY: 0.68,
    targetZ: -0.3,
    foundationFold: 0.35,
    foundationSpread: 0.1,
    dualSpread: 0.1,
    nodeSpread: 0.25,
    frameAmount: 1,
    projectFocus: 0.5,
    gatewayAmount: 1,
    threadAmount: 1,
  },
  {
    at: 1,
    rootX: 1.5,
    rootY: 0.02,
    rootRotationY: 0.34,
    rootScale: 1,
    cameraX: 0.12,
    cameraY: 0.12,
    cameraZ: 3.7,
    targetX: 0,
    targetY: 0.68,
    targetZ: -0.3,
    foundationFold: 0.35,
    foundationSpread: 0.1,
    dualSpread: 0.1,
    nodeSpread: 0.25,
    frameAmount: 1,
    projectFocus: 0.5,
    gatewayAmount: 1,
    threadAmount: 1,
  },
];

const keys = [
  "rootX",
  "rootY",
  "rootRotationY",
  "rootScale",
  "cameraX",
  "cameraY",
  "cameraZ",
  "targetX",
  "targetY",
  "targetZ",
  "foundationFold",
  "foundationSpread",
  "dualSpread",
  "nodeSpread",
  "frameAmount",
  "projectFocus",
  "gatewayAmount",
  "threadAmount",
] as const satisfies readonly (keyof MutableSceneState)[];

export function createMutableSceneState(): MutableSceneState {
  const state = { ...keyframes[0] } as MutableSceneState & { at?: number };
  delete state.at;
  return state;
}

export function writeSceneState(progress: number, output: MutableSceneState) {
  const normalized = clamp01(progress);
  let rightIndex = keyframes.findIndex((keyframe) => normalized <= keyframe.at);
  if (rightIndex <= 0) rightIndex = 1;
  const left = keyframes[rightIndex - 1];
  const right = keyframes[rightIndex] ?? keyframes[keyframes.length - 1];
  const range = Math.max(right.at - left.at, Number.EPSILON);
  const local = smoothstep((normalized - left.at) / range);

  keys.forEach((key) => {
    output[key] = left[key] + (right[key] - left[key]) * local;
  });

  return output;
}
