# 005 — Verify accessibility, performance, motion quality, and release readiness

- **Status**: IN PROGRESS — automated checks passing
- **Commit**: `dd9b1d0` plus current dirty working tree
- **Severity**: HIGH
- **Category**: Accessibility, performance, production
- **Estimated scope**: 5–8 test/config files plus fixes returned to Plans 001–004

## Problem

The current E2E test treats seven wheel events as successful opening behavior:

```ts
// tests/e2e/portfolio.spec.ts:17 — current
for (let i = 0; i < 7; i++) await page.mouse.wheel(0, 700);
await expect(page.getByRole("dialog")).toBeHidden();
```

This verifies dismissal, not the requested single-scroll handoff, proportional progress, reversibility, chapter choreography, or visual quality. Current tests also do not catch mobile intro overlap, translucent scene interference, broken case-page footer hashes, placeholder evidence, renderer budgets, or the `THREE.Clock` warning.

## Target

No redesign work is complete until all mechanical, functional, visual, accessibility, content, and performance gates below pass on the production build.

### Accessibility requirements

- Opening has `role="dialog"`, `aria-modal="true"`, a valid accessible name and description.
- Focus moves to Skip Loading, then Enter Portfolio; theme toggle must not steal initial focus.
- Focus remains trapped while the dialog is open and returns meaningfully after dismissal.
- Escape skips; ArrowDown/PageDown/Space advance; keyboard operation never becomes trapped.
- Background is inert only while the dialog is open.
- Reduced-motion path removes spatial camera/panel movement but preserves 200ms opacity/color feedback.
- Decorative Canvas is `aria-hidden` and all meaningful content exists semantically in HTML.
- Axe reports no WCAG 2A/2AA violations on homepage and both case studies in both themes.

### Performance budgets

- 60fps target on desktop; no sustained period below 55fps during normal scroll.
- At least 45fps on a mid-range mobile device for the capable mobile scene.
- Desktop draw calls <40; mobile <25; visible triangles <50,000.
- DPR max 1.5 desktop/tablet and 1 mobile.
- No 3D bundle in non-homepage routes.
- No visible layout shift when Canvas loads.
- No growth in renderer geometries/textures or browser memory after five homepage ↔ case-study navigation cycles.
- No console errors, WebGL context warnings, deprecation warnings, failed requests, or unhandled rejections.

## Repo conventions to follow

- Keep Vitest single-worker determinism from `package.json`.
- Keep Playwright and Axe as the E2E/accessibility stack.
- Use production `next build` + `next start` for final visual/performance checks; development overlays are not release evidence.
- Preserve evidence screenshots/videos outside source directories unless they are intentional test baselines.

## Steps

1. Add unit tests for story configuration: ordered segments, positive weights, cumulative start at 0, end at 1, no gaps/overlaps, valid chapter mapping.
2. Replace the seven-wheel opening test with tests for first-wheel handoff, partial progress, continued native scroll, and reverse scroll.
3. Add keyboard tests for Enter, Escape, ArrowDown, PageDown, Space, focus trap, focus return, and skip link.
4. Add capability tests for reduced motion, no WebGL, coarse pointer, and low-capability fallback. Assert Canvas is not mounted where prohibited and all content remains reachable.
5. Add responsive tests at 1440×900, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 375×812, and 320×568. Assert no horizontal overflow and no bounding-box overlap among intro controls.
6. Add chapter-state screenshots for Hero, each intermission midpoint, About, Skills, both Work projects, and Contact in light/dark mode. Keep animation disabled at deterministic progress for screenshots.
7. Add route tests for homepage CTAs, both project pages, route-safe footer links, previous/next navigation, resume, LinkedIn, email, repositories, demos, certificates, sitemap, robots, metadata, and 404.
8. Add content-release tests that fail on placeholder labels, placeholder media, empty required public URLs, and unsupported outcome claims.
9. Instrument renderer metrics in development only and record draw calls, triangles, geometries, and textures at every chapter.
10. Run Chrome Performance traces for a full down/up story pass. Inspect main-thread long tasks, frame drops, style recalculation, and GPU pressure.
11. Test actual mid-range Android hardware when available. Desktop throttling is supplementary, not sufficient.
12. Navigate between homepage and project pages five times, toggle both themes, and verify no renderer or event-listener growth.
13. Run Lighthouse or equivalent against the production server and record before/after scores and Core Web Vitals.
14. Perform a final visual review against the supplied Oscar video for pacing principles only: continuous transformation, substantial intermissions, reversible control, side alternation, and solid panels. Confirm no copied assets/layout.

## Boundaries

- Do not weaken tests to accept the current visual behavior.
- Do not hide console warnings instead of fixing or isolating their source.
- Do not use only screenshots to judge motion; record real-time and 25% playback videos.
- Do not publish while content-gate failures remain.
- Do not treat desktop emulation as proof of mobile performance.

## Verification

Run, in order:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Then run the production server and complete Axe, responsive screenshots, full-story recordings, Lighthouse, renderer-budget inspection, and real-device testing.

### Final feel-check checklist

- One wheel gesture visibly begins the entrance.
- Every additional scroll impulse advances the animation proportionally and settles with controllable weight.
- Reversing input immediately reverses from the current pose.
- No section change is a hard side jump or ordinary document reveal.
- No content is ever readable only because a translucent veil was placed over the scene.
- Every intermission explains how the scene becomes the next chapter.
- The final Contact state visibly slows and settles.
- Reduced motion is calm and complete, not blank.

- **Done when**: all commands and gates pass, all required evidence is real, and a side-by-side recording demonstrates the requested interaction principles without copying the reference site's assets or accessibility failures.
