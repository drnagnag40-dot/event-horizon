import fs from "fs";
import path from "path";

const SITE_URL = "https://eventadent.lovable.app";
const LANGUAGES = ["en", "fr", "es", "ar"];
const today = new Date().toISOString().split("T")[0];

interface SitemapUrl {
  loc: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
}

function buildAlternates(pagePath: string): string {
  return LANGUAGES.map(
    (lang) =>
      `    <xhtml:link rel="alternate" hreflang="${lang}" href="${SITE_URL}${pagePath}?lang=${lang}" />`
  ).join("\n");
}

function buildUrlEntry(u: SitemapUrl): string {
  return `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
${buildAlternates(new URL(u.loc).pathname + (new URL(u.loc).search || ""))}
  </url>`;
}

export function generateSitemap(
  events: { id: string; date: string }[],
  articles: { slug: string; publishedAt: string; isPublished: boolean }[],
  jobs: { id: string; postedAt: string; isActive: boolean }[]
): string {
  const urls: SitemapUrl[] = [];

  // Static pages
  urls.push(
    { loc: `${SITE_URL}/`, changefreq: "daily", priority: "1.0", lastmod: today },
    { loc: `${SITE_URL}/blog`, changefreq: "weekly", priority: "0.8", lastmod: today },
    { loc: `${SITE_URL}/jobs`, changefreq: "daily", priority: "0.8", lastmod: today },
    { loc: `${SITE_URL}/speakers`, changefreq: "weekly", priority: "0.7", lastmod: today },
    { loc: `${SITE_URL}/about`, changefreq: "monthly", priority: "0.6", lastmod: today },
    { loc: `${SITE_URL}/ai`, changefreq: "monthly", priority: "0.6", lastmod: today }
  );

  // Event pages
  for (const event of events) {
    urls.push({
      loc: `${SITE_URL}/?event=${event.id}`,
      changefreq: "weekly",
      priority: "0.9",
      lastmod: event.date,
    });
  }

  // Blog articles
  for (const article of articles) {
    if (!article.isPublished) continue;
    urls.push({
      loc: `${SITE_URL}/blog?article=${article.slug}`,
      changefreq: "monthly",
      priority: "0.7",
      lastmod: article.publishedAt,
    });
  }

  // Job listings
  for (const job of jobs) {
    if (!job.isActive) continue;
    urls.push({
      loc: `${SITE_URL}/jobs?job=${job.id}`,
      changefreq: "weekly",
      priority: "0.6",
      lastmod: job.postedAt,
    });
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(buildUrlEntry).join("\n")}
</urlset>`;
}
