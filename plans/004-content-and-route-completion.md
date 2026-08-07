# 004 — Complete portfolio evidence and repair route behavior

- **Status**: PARTIAL — USER EVIDENCE REQUIRED
- **Commit**: `dd9b1d0` plus current dirty working tree
- **Severity**: HIGH
- **Category**: Content and functional correctness
- **Estimated scope**: 6–10 files plus user-supplied assets

## Problem

Both project entries deliberately expose placeholder content:

```ts
// src/content/projects.ts:52-60 — current
media: [{
  type: "image",
  alt: "Discord bot interface preview placeholder",
  caption: "Discord screenshots and command examples coming soon",
  placeholder: true,
}],
evidenceReady: false,
```

The unit test currently enforces unfinished content:

```ts
// tests/unit/content.test.ts:9 — current
expect(projects.every(p => p.media.some(m => m.placeholder))).toBe(true);
expect(certifications.every(c => !c.url)).toBe(true);
```

The case-study footer emits same-page hashes that do not exist on project routes:

```tsx
// src/components/SiteFooter.tsx:10-13 — current
<a href="#home">Top</a>
<a href="#projects">Work</a>
```

`profile.resumeUrl` is empty, repository/demo links are absent, and certificate URLs are missing. These violate the requested release gate regardless of visual quality.

## Target

### Required user-supplied inputs

Before this plan can be marked complete, obtain:

- final PDF resume and preferred public filename;
- LinkedIn URL confirmation;
- 3–6 verified media items for each project;
- repository URL for each public repository, or an explicit decision that it is private;
- demo URL, deployment video, or explicit “No public demo” status;
- certificate verification URLs or an explicit decision to omit each credential;
- project year, team size, exact role, and evidence-based outcome;
- permission confirmation for every screenshot/logo/person shown.

Do not manufacture metrics or mark mock-ups as production evidence.

### Project data contract

Update `ProjectMedia` to require:

- `type: "image" | "video" | "diagram"`;
- `src`;
- `alt`;
- `caption`;
- `width` and `height`, or `aspectRatio`;
- `verified: boolean`;
- optional `poster`, `autoplay`, and `controls` for video.

Replace generic `evidenceReady` with computed readiness: public project cards are publishable only when they have at least one verified media item, a non-placeholder outcome, and an explicit repository/demo status.

### Case-study structure

Each page must contain:

1. Title/category/year
2. Outcome sentence
3. Verified hero media
4. Context
5. Problem/opportunity
6. Audience
7. Role and team
8. Process and decisions
9. Features
10. Technical implementation with concrete architecture
11. Technologies
12. Challenges and solutions
13. Evidence-based outcome
14. Reflection
15. Repository/demo status
16. Previous/next project navigation
17. Contact CTA

## Repo conventions to follow

- Use Next Image for raster project media with explicit dimensions.
- External links use `target="_blank" rel="noreferrer"` where a new tab is intentional.
- Unavailable destinations are explanatory text, not fake disabled buttons.
- Keep content in typed data rather than hard-coding project-specific paragraphs into the route component.

## Steps

1. Inventory the supplied resume, screenshots, diagrams, repository links, demos, and certificate URLs. Record provenance and approval; do not copy files from unrelated projects without confirmation.
2. Extend `src/types/content.ts` and `src/content/projects.ts` with the complete data contract.
3. Place approved optimized media under `public/projects/<slug>/`; preserve originals outside the public optimized directory.
4. Replace every `coming soon`, `pending`, `in preparation`, placeholder alt text, and generic technical statement with verified content or remove that public element.
5. Rebuild `src/app/projects/[slug]/page.tsx` to render the structured media and sections above.
6. Add project-specific Open Graph images and structured data only for accurate claims.
7. Add the resume under `public/documents/`, set `profile.resumeUrl`, and validate download headers/behavior.
8. Add certificate URLs or remove unverified credentials from public display.
9. Make `SiteFooter` route-aware or use absolute homepage hashes: `/#home`, `/#projects`, and `/#contact`. On case pages, “Top” must point to the actual page top or `/`, not a missing `#home`.
10. Add previous/next project links and verify browser back returns to the Work chapter without replaying a disruptive intro during client navigation.
11. Invert the unit content gate: tests must reject placeholder media, pending public labels, empty required URLs, and unverified claims in production data.
12. Run a link checker across all internal and external links before release.

## Boundaries

- Do not invent screenshots, outcomes, dates, repositories, demos, certifications, or performance claims.
- Do not expose private repository URLs or secrets.
- Do not use AI-generated project evidence as if it were a real product screenshot.
- If required evidence is unavailable, the project remains explicitly blocked from production; do not conceal the missing evidence with decorative mock-ups.

## Verification

- **Mechanical**: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- **Functional**:
  - every homepage project opens the correct case study;
  - every image/video loads with correct dimensions and useful alt text;
  - resume, LinkedIn, repository, demo, certificate, previous/next, footer, and contact links resolve correctly;
  - no project route contains `coming soon`, `pending`, `preparation`, or `placeholder` in visible production copy;
  - case-page footer links work from both project slugs.
- **Done when**: both case studies are credible recruiter-facing evidence and the content-gate test passes without placeholder exceptions.
