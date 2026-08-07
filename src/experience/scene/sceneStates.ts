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
const contactAt = STORY_SEGMENT_MAP["work-to-contact"].end;

const keyframes: readonly SceneKeyframe[] = [
  {
    at: 0,
    rootX: 1.45,
    rootY: -0.08,
    rootRotationY: -0.18,
    rootScale: 0.82,
    cameraX: 0,
    cameraY: 0.8,
    cameraZ: 7.2,
    targetX: 0.55,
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
    rootX: 1.45,
    rootY: -0.08,
    rootRotationY: 0.1,
    rootScale: 1,
    cameraX: 0,
    cameraY: 1.25,
    cameraZ: 5.8,
    targetX: 0.55,
    targetY: 0.35,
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
    rootX: -1.45,
    rootY: -0.04,
    rootRotationY: -0.35,
    rootScale: 1,
    cameraX: 0.25,
    cameraY: 1.4,
    cameraZ: 5.2,
    targetX: -0.55,
    targetY: 0.4,
    targetZ: 0,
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
    rootX: 1.45,
    rootY: -0.1,
    rootRotationY: 0.5,
    rootScale: 0.94,
    cameraX: -0.2,
    cameraY: 1.55,
    cameraZ: 5.4,
    targetX: 0.55,
    targetY: 0.35,
    targetZ: 0,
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
    rootX: -1.45,
    rootY: -0.12,
    rootRotationY: -0.18,
    rootScale: 1,
    cameraX: 0.3,
    cameraY: 1.15,
    cameraZ: 4.7,
    targetX: -0.55,
    targetY: 0.32,
    targetZ: 0,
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
    rootX: -1.45,
    rootY: -0.12,
    rootRotationY: -0.08,
    rootScale: 1,
    cameraX: 0.3,
    cameraY: 1.15,
    cameraZ: 4.7,
    targetX: -0.55,
    targetY: 0.32,
    targetZ: 0,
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
    at: contactAt,
    rootX: 1.45,
    rootY: -0.18,
    rootRotationY: 0.08,
    rootScale: 0.92,
    cameraX: 0,
    cameraY: 1.7,
    cameraZ: 6.2,
    targetX: 0.55,
    targetY: 0.3,
    targetZ: 0,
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
    rootX: 1.45,
    rootY: -0.18,
    rootRotationY: 0.08,
    rootScale: 0.92,
    cameraX: 0,
    cameraY: 1.7,
    cameraZ: 6.2,
    targetX: 0.55,
    targetY: 0.3,
    targetZ: 0,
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

export function writeSceneState(
  progress: number,
  output: MutableSceneState,
) {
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
