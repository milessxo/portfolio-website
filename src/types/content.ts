export type ProjectMedia = {
  type: "image" | "video" | "gif" | "diagram";
  src?: string;
  alt: string;
  caption: string;
  placeholder: boolean;
  width?: number;
  height?: number;
};

export type Project = {
  slug: string;
  name: string;
  type: string;
  year?: string;
  summary: string;
  role: string;
  audience?: string;
  problem?: string;
  process?: string[];
  technologies: string[];
  overview: string;
  features: string[];
  challenges?: string[];
  outcome: string;
  reflection?: string;
  media: ProjectMedia[];
  repositoryUrl?: string;
  demoUrl?: string;
  evidenceReady?: boolean;
};

export type Skill = { name: string; category: string; glyph: string };

export type Certification = {
  title: string;
  issuer: string;
  thumbnail?: string;
  url?: string;
};
