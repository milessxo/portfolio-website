# 002 — Build the evolving fog-world scene and chapter choreography

- **Status**: CORE IMPLEMENTED — 2026-08-08
- **Commit**: `dd9b1d0` plus current dirty working tree
- **Severity**: HIGH
- **Category**: Purpose, physicality, cohesion, performance
- **Estimated scope**: 6–9 files, approximately 700–1,100 lines changed

## Problem

The current scene converts the active chapter to an integer and changes only broad rotation and vertical position:

```tsx
// src/components/AbstractScene.tsx:35-49 — current
const chapterIndex = activeChapter === "home" ? 0 : activeChapter === "about" ? 1 : activeChapter === "skills" ? 2 : activeChapter === "projects" ? 3 : 4;
const targetRotation = chapterIndex * 0.25 + storyProgress * 0.45;
const targetY = (chapterIndex - 1.5) * 0.08;
```

The same platform, monolith, sphere, torus, and particles remain visible for every section. There is no transformation equivalent to the reference site's cube-to-room construction or camera-led intermissions, and dark mode can make the principal object disappear against the background.

## Target

Create one original procedural “idea machine in fog” that changes function across the story. It must not resemble Oscar's room or any third-party character.

### Persistent scene groups

- `WorldRoot`: all scene movement and side composition.
- `Foundation`: octagonal floating base and two folding slabs.
- `Seed`: rounded/dodecahedral central idea object.
- `DualForms`: one rounded form and one angular form representing design and development.
- `SystemNodes`: four instanced markers used in Skills.
- `ProjectFrames`: two low-poly frames used in Work.
- `Thread`: one solid torus/curve that visually connects the transformations.
- `Atmosphere`: fog and at most five instanced dust markers.

### Stable chapter states

Use timeline interpolation between named states, not `chapterIndex` arithmetic:

| Chapter | Scene side | Root position | Root rotation Y | Camera position | Camera target | Narrative state |
|---|---|---|---:|---|---|---|
| Hero | Right | `[1.45, -0.08, 0]` | `0.10` | `[0, 1.25, 5.8]` | `[0.55, 0.35, 0]` | Seed and folded foundation settle |
| About | Left | `[-1.45, -0.04, 0]` | `-0.35` | `[0.25, 1.40, 5.2]` | `[-0.55, 0.40, 0]` | Two slabs open; dual forms balance |
| Skills | Right | `[1.45, -0.10, 0]` | `0.50` | `[-0.20, 1.55, 5.4]` | `[0.55, 0.35, 0]` | Four nodes organize into capability groups |
| Work | Left | `[-1.45, -0.12, 0]` | `-0.18` | `[0.30, 1.15, 4.7]` | `[-0.55, 0.32, 0]` | Slabs stand as two project frames |
| Contact | Right | `[1.45, -0.18, 0]` | `0.08` | `[0, 1.70, 6.2]` | `[0.55, 0.30, 0]` | Frames recombine into an open gateway |

For viewports below 64rem, use a centered mobile composition rather than the side positions.

### Transition choreography

- `intro-to-hero`: Seed scales from `0.82` to `1`; foundation panels rotate from folded `±72deg` to `0deg`; Thread draws from 0 to 1; camera dollies from `[0, 0.8, 7.2]` to Hero.
- `hero-to-about`: world crosses right-to-left; foundation separates by `0.45` world units; DualForms move to opposite sides; camera arcs by at most `12deg` around target.
- `about-to-skills`: four SystemNodes emerge from the Seed and move into a 2×2 arrangement; the Thread passes through each node in sequence.
- `skills-to-work`: SystemNodes return to the base; the two slabs rotate upright to `±90deg` and become ProjectFrames; frame 1 receives emphasis before frame 2.
- `work-transition`: frame 1 moves back `0.22` world units and frame 2 moves forward `0.22`; never crossfade two HTML project cards over each other.
- `work-to-contact`: frames rotate outward by `24deg`, creating a gateway; nodes orbit once by no more than `35deg`; motion slows and all idle drift stops near the final 15%.

All transformations must be reversible from the current value.

### Rendering budget

- One Canvas for the homepage.
- Fewer than 40 draw calls in the desktop scene and fewer than 25 on mobile.
- Fewer than 50,000 visible triangles.
- One ambient light plus at most two directional lights; only one casts shadows.
- Desktop shadow map `1024`; shadows disabled on mobile/low capability.
- DPR `[1, 1.5]`; mobile fixed at `1`.
- No post-processing in the first implementation.
- Use `InstancedMesh` for repeated nodes/particles.
- Reuse JSX-managed or memoized materials and geometries.
- No allocations, `performance.now()`, or React state updates inside `useFrame`.

## Repo conventions to follow

- Keep `next/dynamic({ ssr: false })` in `SceneLayer.tsx`.
- Keep the WebGL error boundary and replace its `null` failure output with the static fallback.
- Use `THREE.MathUtils.damp` with `delta` for pointer and any settle behavior.
- Use refs for all continuous animation values.
- Use semantic theme colors; do not hard-code scene colors outside the scene palette object.

Use this minimum dark palette so objects remain visible:

```ts
{
  background: "#1f1f1f",
  foundation: "#4b4540",
  surface: "#c2ae9b",
  highlight: "#f6f3ee",
  line: "#d8cfc4"
}
```

## Steps

1. Split `AbstractScene.tsx` into `src/experience/scene/FogWorldCanvas.tsx`, `FogWorld.tsx`, `sceneStates.ts`, and small group components. Keep the dynamic import boundary in `SceneLayer`.
2. Define all stable chapter states and transition interpolation in `sceneStates.ts`. Consumers receive only current segment and local progress from Plan 001.
3. Build the procedural groups with low-segment BufferGeometry primitives. Share node geometry/material and render SystemNodes/Atmosphere as instances.
4. Implement the Intro state in the same Canvas. Signal `sceneReady` after WebGL creation and the first successful frame.
5. Implement the six reversible transformations above. Use pure interpolation functions for timeline values and damping only for scroll display progress and pointer parallax.
6. Implement camera interpolation through a dedicated rig ref. Update camera position and a cached target vector; do not allocate vectors inside `useFrame`.
7. Add desktop-only pointer parallax: maximum root translation equivalent to `10px`, root rotation `2deg`, damping speed `6`; disable for coarse pointers, reduced motion, and low capability.
8. Change Canvas to `frameloop="demand"`. Invalidate on story progress, theme, pointer changes, and while damped values are above epsilon; stop rendering when settled.
9. Add a static scene fallback asset generated from this original scene in both themes. Do not use web-sourced reference assets.
10. Remove or isolate the source of the `THREE.Clock` deprecation warning. There is no direct Clock usage in `src`; verify compatibility before changing package versions.

## Boundaries

- Do not import a room model or recreate Oscar's furniture, room, poster, or cube sequence literally.
- Do not use Hirono or any recognizable third-party character.
- Do not add physics, bloom, depth of field, screen-space reflections, or shader noise during this plan.
- Do not create materials or geometries inside component render without JSX lifecycle management or `useMemo`.
- Do not delete `CharacterScene.tsx` or old sprite assets.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Renderer checks**: inspect `renderer.info.render.calls`, triangles, geometries, and textures in development; meet the budgets above in light and dark mode.
- **Feel check**:
  - record the full story at 60fps and inspect at 25% playback;
  - confirm every reverse scroll reverses the current transform instead of restarting it;
  - confirm there is no frame where both outgoing and incoming scene states are invisible;
  - confirm each chapter transformation communicates its narrative purpose without reading the bridge copy;
  - confirm dark mode retains clear silhouette separation.
- **Done when**: the persistent scene visibly constructs, organizes, becomes project frames, and settles as a gateway, with no chapter reduced to simple rotation/translation of the unchanged object.
