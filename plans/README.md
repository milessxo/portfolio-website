# Portfolio story rebuild plans

These plans convert the 2026-08-07 visual and functional audit into an implementation sequence. They are based on commit `dd9b1d0` plus the current dirty working tree. The implementation must preserve existing user changes and must not delete old components or assets until replacement behavior is verified and deletion is separately approved.

## Non-negotiable outcome

The homepage must become one continuous, reversible, scroll-controlled story:

- no top navbar;
- a real loading state that reveals the same 3D world used by the homepage;
- the first wheel, touch, or keyboard scroll begins the intro-to-hero transformation;
- native scroll remains the source of truth, but the fixed visual stage follows it with damped inertia;
- every content chapter has a meaningful 3D intermission;
- solid content panels and the 3D world occupy opposite sides and alternate by chapter;
- no translucent card is placed over the scene;
- mobile, reduced-motion, no-WebGL, and low-capability paths remain complete experiences;
- no placeholder project evidence, pending public links, or broken footer anchors ship.

## Plans

| # | Plan | Severity | Status | Depends on |
|---|---|---|---|---|
| 001 | [Replace the scroll runtime and opening handoff](001-scroll-runtime-and-opening-handoff.md) | HIGH | CORE IMPLEMENTED | — |
| 002 | [Build the evolving fog-world scene and chapter choreography](002-fog-world-choreography.md) | HIGH | CORE IMPLEMENTED | 001 |
| 003 | [Rebuild the alternating solid-panel layout and responsive paths](003-solid-panel-layout-and-responsive-paths.md) | HIGH | CORE IMPLEMENTED | 001, 002 |
| 004 | [Complete portfolio evidence and repair route behavior](004-content-and-route-completion.md) | HIGH | PARTIAL — USER EVIDENCE REQUIRED | 003 layout API stable |
| 005 | [Verify accessibility, performance, motion quality, and release readiness](005-verification-and-release-gate.md) | HIGH | IN PROGRESS | 001–004 |

## Recommended execution order

1. Establish the story configuration and native pinned timeline in Plan 001. Do not begin visual polishing before scroll progress is deterministic and reversible.
2. Build the single persistent procedural scene and its chapter states in Plan 002.
3. Place semantic content into solid alternating panels and implement tablet/mobile/reduced-motion behavior in Plan 003.
4. Replace project and credential placeholders and repair cross-route footer behavior in Plan 004. Asset gathering may run in parallel, but unfinished evidence cannot be presented as complete.
5. Run Plan 005 as a release gate. Failed performance, accessibility, visual-regression, or content checks reopen the owning plan.

## Scope boundaries

- Do not recreate Oscar's room, models, textures, copy, or exact composition.
- Do not introduce Hirono, POP MART, Lang, or another third-party character likeness.
- Do not add a virtual-scroll dependency unless the native pinned implementation is proven incapable after profiling.
- Do not permanently cancel wheel, touch, Space, PageDown, or ArrowDown behavior.
- Do not use translucent surfaces as a readability fix.
- Do not remove `CharacterScene.tsx`, `PixelCharacter.tsx`, old sprites, screenshots, or other assets during implementation without an explicit cleanup approval.
- Before editing Next.js code, read the relevant local Next 16.2 documentation in `node_modules/next/dist/docs/` as required by `AGENTS.md`.
