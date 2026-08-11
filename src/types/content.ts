export type ProjectMedia = {
  type: "image" | "video" | "gif" | "diagram";
  src?: string;
  alt: string;
  caption: string;
  placeholder: boolean;
  width?: number;
  height?: number;
};

export type ProjectCategory = "design" | "app-development";

export type ProjectEvidenceStatus = "verified" | "draft" | "blocked";

export type Project = {
  slug: string;
  name: string;
  type: string;
  category: ProjectCategory;
  evidenceStatus: ProjectEvidenceStatus;
  visibility: "published" | "draft";
  year?: string;
  summary: string;
  role: string;
  audience?: string;
  problem?: string;
  process?: string[];
  technologies: string[];
  overview: string;
  technicalImplementation?: string;
  features: string[];
  challenges?: string[];
  outcome: string;
  reflection?: string;
  media: ProjectMedia[];
  repositoryUrl?: string;
  demoUrl?: string;
  evidenceReady?: boolean;
  /** True only for non-published visual slots reserved for future work. */
  placeholder?: boolean;
};

export type Skill = { name: string; category: string; glyph: string };

export type Certification = {
  title: string;
  issuer: string;
  thumbnail?: string;
  url?: string;
  pdfUrl?: string;
};
