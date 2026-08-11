import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { PixelThemeSwitch } from "@/components/PixelThemeSwitch";
import { JsonLd } from "@/components/JsonLd";
import { StoryReturnLink } from "@/components/StoryReturnLink";
import { StoryBackLink } from "@/components/StoryBackLink";
import { absoluteUrl } from "@/lib/site";
import { getPublishedProject, publishedProjects } from "@/content/projects";

export function generateStaticParams() {
  return publishedProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getPublishedProject((await params).slug);
  return project
    ? {
        title: project.name,
        description: project.summary,
        alternates: { canonical: `/projects/${project.slug}` },
        openGraph: {
          title: project.name,
          description: project.summary,
          type: "article",
          images: project.media[0]?.src
            ? [{ url: absoluteUrl(project.media[0].src), alt: project.media[0].alt }]
            : [{ url: absoluteUrl("/asy-logo.svg"), alt: "ASY logo" }],
        },
      }
    : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getPublishedProject((await params).slug);
  if (!project) notFound();

  const projectStructuredData = {
    "@context": "https://schema.org",
    "@type": project.category === "design" ? "CreativeWork" : "SoftwareApplication",
    name: project.name,
    description: project.summary,
    url: absoluteUrl(`/projects/${project.slug}`),
    image: absoluteUrl(project.media[0]?.src ?? "/opengraph-image"),
    author: { "@id": absoluteUrl("/#person") },
    keywords: project.technologies.join(", "),
    ...(project.category === "app-development"
      ? { applicationCategory: "DeveloperApplication", programmingLanguage: project.technologies }
      : {}),
    ...(project.repositoryUrl ? { codeRepository: project.repositoryUrl } : {}),
  };

  const projectIndex = publishedProjects.findIndex(({ slug }) => slug === project.slug);
  const previousProject = projectIndex > 0 ? publishedProjects[projectIndex - 1] : undefined;
  const nextProject = projectIndex < publishedProjects.length - 1 ? publishedProjects[projectIndex + 1] : undefined;

  const sections = [
    ["Overview / Context", <p key="context">{project.overview}</p>],
    ...(project.problem ? [["Problem / opportunity", <p key="problem">{project.problem}</p>] as const] : []),
    ...(project.audience ? [["Audience", <p key="audience">{project.audience}</p>] as const] : []),
    ["My Role", <p key="role">{project.role}</p>],
    ...(project.process?.length ? [["Process and decisions", <ul key="process">{project.process.map((item) => <li key={item}>{item}</li>)}</ul>] as const] : []),
    ["Key Features", <ul key="features">{project.features.map((item) => <li key={item}>{item}</li>)}</ul>],
    ...(project.technicalImplementation ? [["Technical implementation", <p key="implementation">{project.technicalImplementation}</p>] as const] : []),
    ["Technologies", <div className="tags case-tags" key="tech">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div>],
    ...(project.challenges?.length ? [["Challenges and solutions", <ul key="challenges">{project.challenges.map((item) => <li key={item}>{item}</li>)}</ul>] as const] : []),
    ["Outcome", <p key="outcome">{project.outcome}</p>],
    ...(project.reflection ? [["Reflection", <p key="reflection">{project.reflection}</p>] as const] : []),
  ] as const;
  const evidenceMedia = project.media.filter((media) => media.src);
  const heroMedia = project.media[0];
  const hasPortraitHero =
    Boolean(heroMedia?.width && heroMedia?.height) &&
    (heroMedia?.height ?? 0) > (heroMedia?.width ?? 0);

  return (
    <>
      <JsonLd data={projectStructuredData} />
      <PixelThemeSwitch className="floating-theme-switch" />
      <main id="main-content" className="case-study">
        <header className="case-hero">
          <StoryBackLink className="text-link">← Back</StoryBackLink>
          <p>{project.type}{project.year ? ` / ${project.year}` : ""}</p>
          <h1>{project.name}</h1>
          <p className="case-summary">{project.summary}</p>
          <div className={`case-preview${hasPortraitHero ? " case-preview--portrait" : ""}`}>
            {project.media[0].src ? (
              <Image
                className="case-preview__image"
                src={project.media[0].src}
                width={project.media[0].width ?? 1200}
                height={project.media[0].height ?? 700}
                alt={project.media[0].alt}
                sizes="(max-width: 48rem) 100vw, 68rem"
                priority
              />
            ) : null}
            <span>{project.evidenceReady ? "Verified project evidence" : "Evidence status"}</span>
            <strong>{project.media[0].caption}</strong>
          </div>
        </header>
        {evidenceMedia.length > 0 ? (
          <section className="case-media-grid" aria-label={`${project.name} evidence gallery`}>
            {evidenceMedia.slice(1).map((media) => (
              <figure className="case-media" key={media.src}>
                <Image
                  src={media.src!}
                  width={media.width ?? 1200}
                  height={media.height ?? 700}
                  alt={media.alt}
                  sizes="(max-width: 48rem) 100vw, 32rem"
                />
                <figcaption>{media.caption}</figcaption>
              </figure>
            ))}
          </section>
        ) : null}
        {sections.map(([title, content], index) => (
          <section className="case-section" key={title}>
            <p>0{index + 1}</p>
            <div><h2>{title}</h2>{content}</div>
          </section>
        ))}
        <section className="case-section">
          <p>12</p>
          <div>
            <h2>Continue exploring</h2>
            <div className="case-links">
              {previousProject ? <Link className="button button--outline" href={`/projects/${previousProject.slug}`}>← Previous project</Link> : null}
              {nextProject ? <Link className="button button--outline" href={`/projects/${nextProject.slug}`}>Next project →</Link> : null}
              {project.repositoryUrl ? <a className="button button--outline" href={project.repositoryUrl} target="_blank" rel="noreferrer">Repository ↗</a> : null}
              {project.demoUrl ? <a className="button button--solid" href={project.demoUrl} target="_blank" rel="noreferrer">Live demo ↗</a> : null}
              <StoryReturnLink className="button button--outline" chapter="contact">Start a conversation</StoryReturnLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter returnToStory />
    </>
  );
}
