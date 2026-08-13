---
name: 3d-website-design
description: Use when writing, reviewing, or optimizing React Three Fiber, drei, or Three.js code in this repo (e.g. src/components/CharacterScene.tsx or any future 3D/scroll-linked mascot work). Covers performance budgets, material/geometry memoization, delta-time animation, WebGL/reduced-motion/mobile fallbacks, and this project's Hirono "Into Fogwild" (POP MART/Lang) mascot licensing constraint. Do not use for 2D/CSS animation, the sprite-based PixelCharacter guide, or non-visual tasks.
---

# 3D Website Design (React Three Fiber / Three.js)

Reference for any work involving `@react-three/fiber`, `@react-three/drei`, or `three`
in this repo.

Stack in this repo: `three ^0.185`, `@react-three/fiber ^9.6`, `@react-three/drei ^10.7`,
`motion ^12` for non-3D animation. Keep guidance version-appropriate to these — don't apply
patterns from older three.js tutorials (e.g. pre-r150 material/color-management defaults)
without checking they still apply.

---

## 1. Performance budget first, visuals second

A portfolio's 3D element is decoration, not the product — it must never be the reason the
site feels slow. Set budgets before writing scene code:

- **JS payload:** three.js + fiber + drei is large. Only import what's used
  (`import { RoundedBox } from "@react-three/drei"`, not a barrel import of all of drei).
  Lazy-load the `<Canvas>` itself with `next/dynamic({ ssr: false })` so it's not in the
  initial bundle for users who never scroll to it or who have `prefers-reduced-motion`.
- **Frame budget:** target 60fps on desktop, no dropped frames below 45fps on a mid-tier
  mobile device (test on an actual mid-range Android, not just desktop Chrome throttling).
- **Draw calls / lights:** keep dynamic lights to 2-3 max in a decorative scene
  (`CharacterScene.tsx` currently uses ambient + directional + point + fog — that's
  reasonable for one small mascot; don't add more without a reason).
- **Memory:** dispose geometries/materials/textures on unmount if they're created outside
  JSX (`geometry.dispose()`, `material.dispose()`), or let `<Canvas>`/fiber's own cleanup
  handle anything created as JSX elements (fiber disposes those automatically).

## 2. Don't recreate materials/geometries every render

Materials and geometries created as `new THREE.XMaterial(...)` inside a component body are
rebuilt every time that component re-renders, not just on mount — wasteful and, if it
happens per-frame, a real leak. Two fixes:

- Prefer JSX (`<meshStandardMaterial color="#77736f" roughness={.95} />`) over imperative
  `new THREE.MeshStandardMaterial(...)` — fiber manages the lifecycle for you.
- If you must construct imperatively (e.g. to share one material across many meshes),
  wrap it in `useMemo(() => new THREE.MeshStandardMaterial(...), [])`.

Example of what to avoid (this pattern currently appears in `CharacterScene.tsx`'s
`Mascot()` — not urgent since the component is unused today, but don't copy the pattern
into new code):
```tsx
// Recreated on every re-render of Mascot — should be useMemo or JSX instead
const fur = new THREE.MeshStandardMaterial({ color: "#77736f", roughness: .95 });
```

## 3. Animate with delta time, not fixed lerp factors

A fixed lerp factor applied once per `useFrame` call (`lerp(current, target, .035)`) is
frame-rate *dependent* — it'll visibly ease faster on a 144Hz display than a 60Hz one.
Use `THREE.MathUtils.damp(current, target, speed, delta)` (damp takes `state.clock`'s
`delta` from `useFrame((state) => ...)`) so easing speed is consistent across refresh
rates. Same principle applies to any scroll-driven lerp outside r3f, e.g. hand-rolled
`requestAnimationFrame` loops — always scale movement by elapsed time, not a flat per-frame
constant.

## 4. Always have a no-WebGL / reduced-motion / mobile fallback

Three tiers, all required for a public-facing site:

1. **No WebGL support:** feature-detect (`canvas.getContext("webgl2") || canvas.getContext("webgl")`)
   before mounting `<Canvas>` and render a static fallback (image, CSS shape, or nothing) —
   this repo already does this in `CharacterScene.tsx`, keep that pattern anywhere else a
   `<Canvas>` is added.
2. **`prefers-reduced-motion`:** don't just freeze animation *inside* the scene — for a
   purely decorative mascot, consider not mounting the `<Canvas>` at all when reduced
   motion is on, so reduced-motion users also save the GPU/battery cost, not just the
   animation. This repo has `useReducedMotion()` already — reuse it, don't reimplement.
3. **Low-end / mobile:** cap `dpr` (this repo already uses `dpr={[1, 1.5]}`, good — don't
   raise the upper bound without testing on real devices), disable antialiasing if the
   shape is soft/blurred anyway (already done: `antialias: false`), and keep polycount low
   for primitive-built meshes (prefer low-segment `sphereGeometry`/`capsuleGeometry` args
   over defaults).

## 5. Scroll-linked 3D needs a single source of truth

When a 3D scene's position/scale reacts to scroll (as `CharacterScene.tsx` does via
`window.scrollY` read inside `useFrame`), keep that logic in one place per scene and
document the breakpoints/thresholds inline (what does `scroll < .22` correspond to on the
page?) — magic scroll-fraction thresholds are the hardest part of this codebase to
maintain and the easiest to silently break when content length changes. If more than one
component needs the same scroll-progress value (e.g. both a 2D sprite guide and a 3D
scene track section progress, as `PixelCharacter.tsx` and `CharacterScene.tsx` both do
independently today), consider deriving it once (a shared hook or context) rather than
each component re-deriving its own version of "where am I on the page" — divergent
implementations drift out of sync over time.

## 6. Licensing gate for this specific project

The design brief names **Hirono "Into Fogwild" (POP MART/Lang)** as the intended
recurring 3D mascot. Any mesh, texture, sprite, or reference image that reproduces that
character's actual design requires a valid license before shipping — this repo's own
README already states this explicitly. Until a license is confirmed:

- Keep any procedural/placeholder mascot (primitive shapes, not the real character
  likeness) clearly labeled as temporary in code comments.
- Don't source Hirono textures, 3D models, or reference images from the web to use as
  assets, even for local dev/testing.
- If asked to "make the mascot look more like Hirono," flag the licensing requirement
  rather than proceeding.

## 7. Pre-merge checklist for any 3D work

- [ ] `<Canvas>` is code-split / lazy-loaded, not in the initial JS bundle
- [ ] No-WebGL fallback renders something reasonable, not a blank gap
- [ ] Reduced-motion users get a lighter (or absent) scene, verified with the
      `useReducedMotion` hook already in this repo
- [ ] Materials/geometries are JSX or `useMemo`'d, not recreated on every render
- [ ] Scroll/frame animation uses delta-time-based easing, not fixed-per-frame lerp
- [ ] Tested at `dpr` 1 and 1.5, on a real mobile device if possible
- [ ] No console warnings about disposed contexts or memory leaks after mount/unmount
      cycles (test by navigating away and back)
- [ ] Lighthouse performance score checked before/after on the affected route
- [ ] Any character/asset likeness is either original or confirmed-licensed
