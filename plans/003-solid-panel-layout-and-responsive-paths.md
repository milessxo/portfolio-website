# 003 — Rebuild the alternating solid-panel layout and responsive paths

- **Status**: CORE IMPLEMENTED — 2026-08-08
- **Commit**: `dd9b1d0` plus current dirty working tree
- **Severity**: HIGH
- **Category**: Cohesion, physicality, accessibility, responsive design
- **Estimated scope**: 7–10 files, approximately 800–1,200 lines changed

## Problem

The current layout limits every chapter to half the content width:

```css
/* src/app/globals.css:173-175 — current */
.chapter-content { width: calc(50% - 1rem); }
.chapter--scene-left .chapter-content { margin-left: auto; }
.chapter--scene-right .chapter-content { margin-right: auto; }
```

Complex About and Work content is consequently cramped. Project cards use transparent color mixing:

```css
/* src/app/globals.css:138 and 147 — current */
.project-card { background: color-mix(in srgb, var(--surface) 86%, transparent); }
.preview-window {
  background: color-mix(in srgb, var(--surface) 64%, transparent);
  backdrop-filter: blur(.7rem);
}
```

This directly produces the audited scene-through-card interference. Mobile removes the entire scene at 48rem and has overlapping intro controls around 390px.

## Target

Use one full-viewport fixed stage with two explicit halves. Scene and panel alternate, but content panels are always opaque and have their own bounded layout.

### Desktop compositions

| Chapter | Content | Scene | Panel treatment |
|---|---|---|---|
| Hero | Left 50% | Right 50% | No card; typography on solid page background |
| About | Right 50% | Left 50% | Solid `--panel-primary`; biography plus compact credential summary |
| Skills | Left 50% | Right 50% | Solid `--panel-secondary`; four compact capability groups |
| Work | Right 50% | Left 50% | One solid project summary at a time; no oversized nested card |
| Contact | Left 50% | Right 50% | Solid quiet panel with email, LinkedIn, resume |

Use a `1px` semantic divider only when it materially clarifies the split. Do not use shadows or blur to separate panel from scene.

### Solid theme values

```css
:root {
  --panel-primary: #f6f3ee;
  --panel-secondary: #eae2d8;
  --panel-elevated: #fffdf9;
}
html[data-theme="dark"] {
  --panel-primary: #242321;
  --panel-secondary: #302d29;
  --panel-elevated: #393530;
}
```

### Panel motion

Panel movement is scroll-controlled, not a fixed-time autoplay:

- enter from `translate3d(±12%, 0, 0)` to `translate3d(0, 0, 0)`;
- exit to the opposite `±12%` direction;
- content opacity reaches 1 only after the opaque panel covers the scene;
- outgoing content reaches opacity 0 before incoming content begins, with at least a 4% timeline separation;
- child headings/details may use a 50ms-equivalent visual stagger, represented as small local-progress offsets, never a blocking sequence;
- animate only transform and opacity for panels/content.

### Content simplification

- About homepage: heading, biography limited to approximately 120–160 words, three facts, resume CTA, and a compact two-column credential list. Full credential details do not need separate cards.
- Skills: four groups, each with one sentence and strongest 3–5 tools.
- Work: display one project at a time during its hold segment. Use real media on the scene-side frame or within an opaque project panel; keep title, problem, role, outcome, and CTA visible within one viewport at 1440×900.
- Contact: maximum 8 headline words before “Let's connect”; prevent one-word line stacking.

## Repo conventions to follow

- Preserve semantic `main`, `section`, headings, links, and one homepage `h1`.
- Keep Poppins and current semantic theme tokens unless a separately approved font change is made.
- Use CSS Modules for the fixed story stage and panels to avoid adding more conflicting global rules. Keep global tokens, buttons, case studies, and footer styles in `globals.css`.
- Keep focus styles and 44px minimum touch targets.

## Steps

1. Refactor `HomeContent.tsx` into small semantic panel components under `src/components/home/`: `HeroPanel`, `AboutPanel`, `SkillsPanel`, `WorkPanel`, and `ContactPanel`.
2. Render all panels inside a fixed `StoryStage`; use `aria-hidden` and `inert` only for panels outside their active/readable interval. Never hide the only semantic copy from assistive technology without a normal-flow fallback.
3. Replace `StoryBridge` DOM blocks with timeline metadata and optional short transition captions inside the stage. Remove the 28vh bridge layout after the new timeline passes.
4. Replace `chapter-content` half-width overrides with explicit stage-grid placement.
5. Replace transparent project cards, credential cards, and preview windows with solid semantic surfaces. Remove `backdrop-filter` from story content.
6. Recompose About and Work so no heading or CTA is clipped at 1440×900, 1280×720, or 1024×768.
7. Integrate the theme control into a reserved top-right safe area; it must not overlap scene focal objects or content at any tested breakpoint.
8. Desktop/tablet use the full story stage. At 48–64rem, reduce typography and scene scale and allow a 45/55 split.
9. Mobile capable path (320–767px): retain a simplified low-cost scene for intro and transition moments, but use natural document flow for content. Use transition blocks of `70vh`, no sticky blank stages, DPR 1, shadows off, no pointer parallax.
10. Reduced-motion/low-capability/no-WebGL path: do not mount Canvas; render a static original fog-world image and all content in normal document flow with 200ms opacity/color feedback only.
11. Correct the 390px intro safe areas: reserve 4.5rem at top and 6rem at bottom; stack hint/progress above the Enter button; ensure no overlap at 320, 375, 390, and 430px.
12. Retire `ScrollSection.tsx` and old stage CSS only after `rg` confirms no imports. Do not delete without cleanup approval.

## Boundaries

- Do not place an opaque-looking-but-transparent card over the Canvas.
- Do not create nested vertical scroll containers for About or Work.
- Do not use section snapping.
- Do not depend on hover for content access.
- Do not hide the scene on every mobile device solely because the viewport is below 48rem; capability and reduced-motion checks decide the fallback.
- Do not redesign detailed case-study pages in this plan beyond shared tokens.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Visual matrices**: screenshot light/dark at 1440×900, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 375×812, and 320×568.
- **Required observations**:
  - content and scene occupy opposite sides at every desktop chapter;
  - side alternation is obvious but not a hard unanimated jump;
  - no scene pixels show through content surfaces;
  - no heading, project title, email, button, or intro control clips or overlaps;
  - mobile retains visual continuity without long empty sticky space;
  - `scrollWidth === clientWidth` at every breakpoint.
- **Done when**: the layout reads as one deliberate alternating composition, not a normal long page with a fixed background object.
