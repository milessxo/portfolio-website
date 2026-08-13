const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const siteUrl = configuredSiteUrl
  ? configuredSiteUrl.replace(/\/$/, "")
  : "https://aw-sheng-you-portfolio.vercel.app";

export function absoluteUrl(pathname: string) {
  return new URL(pathname, siteUrl).toString();
}
