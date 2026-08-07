import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { PixelThemeSwitch } from "@/components/PixelThemeSwitch";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project
    ? {
        title: project.name,
        description: project.summary,
        openGraph: { title: project.name, description: project.summary, type: "article" },
      }
    : {};
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project) notFound();

  const sections = [
    ["Overview / Context", <p key="context">{project.overview}</p>],
    ["Problem / opportunity", <p key="problem">{project.problem ?? "Project context is being documented."}</p>],
    ["Audience", <p key="audience">{project.audience ?? "Audience notes are being documented."}</p>],
    ["My Role", <p key="role">{project.role}</p>],
    ["Process and decisions", <ul key="process">{(project.process ?? []).map((item) => <li key={item}>{item}</li>)}</ul>],
    ["Key Features", <ul key="features">{project.features.map((item) => <li key={item}>{item}</li>)}</ul>],
    ["Technical implementation", <p key="implementation">The implementation connects the interface to the project&apos;s service and data layers. Detailed architecture evidence will be added with the verified project materials.</p>],
    ["Technologies", <div className="tags case-tags" key="tech">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div>],
    ["Challenges and solutions", <ul key="challenges">{(project.challenges ?? []).map((item) => <li key={item}>{item}</li>)}</ul>],
    ["Outcome", <p key="outcome">{project.outcome}</p>],
    ["Reflection", <p key="reflection">{project.reflection ?? "Reflection will be added alongside the final case-study evidence."}</p>],
  ] as const;

  return (
    <>
      <PixelThemeSwitch className="floating-theme-switch" />
      <main id="main-content" className="case-study">
        <header className="case-hero">
          <Link href="/#projects" className="text-link">← Back to selected work</Link>
          <p>{project.type}{project.year ? ` / ${project.year}` : ""}</p>
          <h1>{project.name}</h1>
          <p className="case-summary">{project.summary}</p>
          <div className="case-preview" role="img" aria-label={project.media[0].alt}>
            <span>{project.evidenceReady ? "Verified project evidence" : "Evidence status"}</span>
            <strong>{project.media[0].caption}</strong>
          </div>
        </header>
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
              {project.repositoryUrl ? <a className="button button--outline" href={project.repositoryUrl} target="_blank" rel="noreferrer">Repository ↗</a> : <span className="content-status">Repository link pending</span>}
              {project.demoUrl ? <a className="button button--solid" href={project.demoUrl} target="_blank" rel="noreferrer">Live demo ↗</a> : <span className="content-status">Demo link pending</span>}
              <Link className="button button--outline" href="/#contact">Start a conversation</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
