import type { MetadataRoute } from "next";
import { publishedProjects } from "@/content/projects";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl;

  return [
    { url: base, lastModified: new Date() },
    ...publishedProjects.map(({ slug }) => ({
      url: `${base}/projects/${slug}`,
      lastModified: new Date(),
    })),
  ];
}
