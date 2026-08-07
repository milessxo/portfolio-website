# 001 — Replace the scroll runtime and opening handoff

- **Status**: CORE IMPLEMENTED — 2026-08-08
- **Commit**: `dd9b1d0` plus current dirty working tree
- **Severity**: HIGH
- **Category**: Purpose, interruptibility, performance, accessibility
- **Estimated scope**: 6–8 files, approximately 500–750 lines changed

## Problem

The current runtime measures a normal document and then makes only the 3D scene lag behind it:

```tsx
// src/components/ScrollProgressProvider.tsx:139-165 — current
const maximumScroll = Math.max(
  document.documentElement.scrollHeight - window.innerHeight,
  1,
);
const scrollY = window.scrollY;
const progress = clamp(scrollY / maximumScroll);
runtimeRef.current.targetProgress = progress;
document.documentElement.dataset.sceneSide = sceneSide;
requestStoryProgress();
```

The audit measured a roughly 8,413px page and confirmed that a 700px wheel action moved `window.scrollY` directly to 700px. The bridges are only `clamp(14rem, 28vh, 23rem)`, so a normal wheel gesture can pass more than one intermission. This cannot feel like a controlled animation timeline.

The intro has a separate progress accumulator and needs up to seven large wheel events:

```tsx
// src/components/OpeningSequence.tsx:123-127 — current
event.preventDefault();
advanceDeparture(
  Math.min(0.17, Math.max(0.035, Math.abs(event.deltaY) / 950)),
);
```

The loading percentage is also a timer rather than scene readiness:

```tsx
// src/components/OpeningSequence.tsx:97-108 — current
const duration = reducedMotion ? 80 : 1100;
const startedAt = performance.now();
const timer = window.setInterval(() => {
  const next = Math.min(100, ((performance.now() - startedAt) / duration) * 100);
  setLoadingProgress(next);
}, reducedMotion ? 80 : 40);
```

## Target

Implement a native, pinned story timeline with one shared runtime. The browser owns the actual scroll position; the visual stage remains fixed while semantic spacer segments create sufficient scroll distance.

### Desktop segment configuration

Create one configuration array in `src/experience/storyConfig.ts` using viewport-height weights:

| Segment | Height | Purpose |
|---|---:|---|
| `intro-to-hero` | `220vh` | Seed object unfolds into the complete hero world |
| `hero-hold` | `110vh` | Hero remains stable and readable |
| `hero-to-about` | `180vh` | World crosses to the left; About panel enters right |
| `about-hold` | `160vh` | About and credentials remain readable |
| `about-to-skills` | `180vh` | Components detach and organize into four systems |
| `skills-hold` | `150vh` | Skills remain stable |
| `skills-to-work` | `160vh` | Components become project frames |
| `work-discord` | `140vh` | Discord Bot summary is held |
| `work-transition` | `100vh` | Project frame changes without a content crossfade |
| `work-study-buddy` | `140vh` | Study Buddy summary is held |
| `work-to-contact` | `180vh` | Frames recombine into the contact gateway |
| `contact-hold` | `120vh` | Quiet final state and contact actions |

The configuration must derive cumulative normalized start/end values. Do not hand-write thresholds in consumers.

### Runtime values

Expose through one provider:

- `targetProgress`: native scroll progress through the story track;
- `displayProgress`: damped visual progress;
- `segmentId`, `segmentProgress`, `chapterId`, and `chapterProgress`;
- `direction`: `-1`, `0`, or `1`;
- normalized pointer position;
- `reducedMotion`, `finePointer`, `coarsePointer`, `lowCapability`, and WebGL capability;
- `sceneReady` and real asset progress when assets exist.

Use delta-time interpolation:

```ts
const response = 1 - Math.exp(-speed * deltaSeconds);
display += (target - display) * response;
```

- Desktop fine pointer: `speed = 3.5` (approximately 90% settled in 660ms).
- Touch/coarse pointer: `speed = 8` (approximately 90% settled in 290ms).
- Reduced motion: `displayProgress = targetProgress` immediately.
- Stop scheduling frames when `Math.abs(target - display) < 0.0005`.

### Opening handoff

- Keep the loader/intro as an accessible dialog until the scene is ready.
- Loading must be driven by `sceneReady` and real loader progress. If the procedural scene has no asynchronous assets, show an indeterminate loader without a percentage.
- Minimum loader display: `600ms`; fallback timeout: `5000ms`, after which the static fallback is used.
- Initial focus: Skip Loading while loading, then Enter Portfolio when intro-ready.
- On the first meaningful wheel event (`abs(deltaY) >= 2`), release the dialog, transfer `clamp(abs(deltaY) * 0.35, 24, 120)` pixels into native story scroll, and let subsequent input remain native.
- On ArrowDown/PageDown/Space, release the dialog and advance by `10vh`, `40vh`, and `40vh` respectively.
- Enter and Escape skip to the end of `intro-to-hero`, not to an unrelated page state.
- Touch movement dismisses the dialog once, then native touch scrolling continues.
- Never intercept wheel/touch after the opening handoff.

## Repo conventions to follow

- Preserve `useSyncExternalStore` for low-frequency React snapshots, but keep continuously changing values in a mutable runtime ref.
- Continue using `useReducedMotion()` rather than introducing a second reduced-motion hook.
- Use `THREE.MathUtils.damp` or the equivalent exponential formula with frame delta; do not use fixed lerp factors.
- Add motion tokens to `src/app/globals.css`:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

UI feedback must remain under 300ms. Use `160ms var(--ease-out)` for button press feedback and `200ms var(--ease-out)` for small visibility changes.

## Steps

1. Read the local Next 16.2 guides relevant to client components, dynamic imports, and CSS before editing.
2. Add `src/experience/storyConfig.ts` with the segment table, cumulative-normalization helper, and chapter mapping.
3. Replace `ScrollProgressProvider.tsx` with a runtime based on the story-track bounding range instead of the entire document height. Cache metrics on mount and `ResizeObserver` updates; do not recalculate every scroll frame.
4. Render a semantic `.story-track` containing one labelled spacer per configured segment. Keep the fixed visual stage as a sibling, not a child that moves with the track.
5. Move `OpeningSequence` inside the shared runtime so it can signal scene readiness and seed the intro segment without a second progress model.
6. Replace timer-based percentage state with `sceneReady`, optional real asset progress, minimum display time, and timeout fallback.
7. Implement the one-time input handoff and ensure all later wheel, touch, and keyboard scrolling is native.
8. Expose stable `data-story-segment` and `data-story-progress` values on the experience root for deterministic E2E testing; update no more than once per animation frame.
9. Keep the current provider and opening component names during the first pass to minimize import churn. Rename only after behavior passes tests.
10. Mark `SmoothWheelScroll.tsx` as unused if it remains unreferenced. Do not delete it in this plan.

## Boundaries

- Do not add Lenis, locomotive-scroll, GSAP ScrollTrigger, or another virtual-scroll dependency.
- Do not make content itself lag behind the browser; only the fixed stage's visual timeline is damped.
- Do not call React state setters from R3F `useFrame`.
- Do not set CSS custom properties every frame on a parent with a large descendant tree.
- Do not change project content or case-study routes in this plan.
- If the dirty working tree no longer matches the cited code, stop and re-audit before editing.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npm test`.
- **E2E**:
  - loader exits from real readiness and never stays indefinitely at `000%`;
  - first wheel gesture dismisses the dialog and yields story progress greater than `0` but less than the end of `intro-to-hero`;
  - a 700px scroll cannot skip from one content chapter to another;
  - reversing scroll reverses `displayProgress` without restarting an animation;
  - `window.scrollY` changes normally after handoff;
  - nested focusable content and keyboard scrolling are not blocked.
- **Feel check**:
  - use Chrome DevTools performance recording and confirm each wheel impulse moves the scene immediately, continues settling for roughly 0.6 seconds, and remains interruptible;
  - scroll rapidly down then immediately up; the story must reverse from its current state with no snap;
  - use a trackpad and a mouse wheel; neither should feel stuck or uncontrollably accelerated.
- **Done when**: the experience behaves as one native, reversible pinned timeline and the opening no longer owns a separate cumulative animation model.
