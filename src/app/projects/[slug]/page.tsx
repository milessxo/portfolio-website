import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { PixelThemeSwitch } from "@/components/PixelThemeSwitch";
import { JsonLd } from "@/components/JsonLd";
import { StoryReturnLink } from "@/components/StoryReturnLink";
import { StoryBackLink } from "@/components/StoryBackLink";
import { ProjectMediaCarousel } from "@/components/ProjectMediaCarousel";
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
  return (
    <>
      <JsonLd data={projectStructuredData} />
      <PixelThemeSwitch className="floating-theme-switch" />
      <main id="main-content" className="case-study">
        <div className="case-study__intro">
        <header className="case-hero">
          <StoryBackLink className="text-link">← Back</StoryBackLink>
          <p>{project.type}{project.year ? ` / ${project.year}` : ""}</p>
          <h1>{project.name}</h1>
          <p className="case-summary">{project.summary}</p>
        </header>
          <ProjectMediaCarousel projectName={project.name} media={evidenceMedia} />
        </div>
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
