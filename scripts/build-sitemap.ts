/**
 * Standalone script to generate sitemap.xml from source data.
 * Run: npx tsx scripts/build-sitemap.ts
 * Also called automatically by the Vite plugin at build time.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// We parse the TS source files directly using simple regex extraction
// to avoid needing full TS compilation for the data files.

function extractArrayFromFile(filePath: string, varName: string): any[] {
  const content = fs.readFileSync(filePath, "utf-8");
  // Use a dynamic import approach instead - we'll parse minimal fields with regex
  const items: any[] = [];

  // Match object blocks with the fields we need
  if (varName === "MOCK_EVENTS") {
    const idRegex = /id:\s*["']([^"']+)["']/g;
    const dateRegex = /date:\s*["']([^"']+)["']/g;
    const ids: string[] = [];
    const dates: string[] = [];
    let m;
    while ((m = idRegex.exec(content))) ids.push(m[1]);
    while ((m = dateRegex.exec(content))) dates.push(m[1]);
    for (let i = 0; i < ids.length; i++) {
      items.push({ id: ids[i], date: dates[i] || new Date().toISOString().split("T")[0] });
    }
  } else if (varName === "MOCK_ARTICLES") {
    const slugRegex = /slug:\s*["']([^"']+)["']/g;
    const pubRegex = /publishedAt:\s*["']([^"']+)["']/g;
    const isPubRegex = /isPublished:\s*(true|false)/g;
    const slugs: string[] = [];
    const pubs: string[] = [];
    const isPubs: boolean[] = [];
    let m;
    while ((m = slugRegex.exec(content))) slugs.push(m[1]);
    while ((m = pubRegex.exec(content))) pubs.push(m[1]);
    while ((m = isPubRegex.exec(content))) isPubs.push(m[1] === "true");
    for (let i = 0; i < slugs.length; i++) {
      items.push({ slug: slugs[i], publishedAt: pubs[i] || "", isPublished: isPubs[i] ?? true });
    }
  } else if (varName === "MOCK_JOBS") {
    const idRegex = /id:\s*["']([^"']+)["']/g;
    const postedRegex = /postedAt:\s*["']([^"']+)["']/g;
    const activeRegex = /isActive:\s*(true|false)/g;
    const ids: string[] = [];
    const posteds: string[] = [];
    const actives: boolean[] = [];
    let m;
    while ((m = idRegex.exec(content))) ids.push(m[1]);
    while ((m = postedRegex.exec(content))) posteds.push(m[1]);
    while ((m = activeRegex.exec(content))) actives.push(m[1] === "true");
    for (let i = 0; i < ids.length; i++) {
      items.push({ id: ids[i], postedAt: posteds[i] || "", isActive: actives[i] ?? true });
    }
  }

  return items;
}

async function main() {
  const { generateSitemap } = await import("./generate-sitemap.js");

  const events = extractArrayFromFile(path.join(ROOT, "src/data/events.ts"), "MOCK_EVENTS");
  const articles = extractArrayFromFile(path.join(ROOT, "src/data/blogArticles.ts"), "MOCK_ARTICLES");
  const jobs = extractArrayFromFile(path.join(ROOT, "src/data/jobs.ts"), "MOCK_JOBS");

  console.log(`Sitemap: ${events.length} events, ${articles.length} articles, ${jobs.length} jobs`);

  const xml = generateSitemap(events, articles, jobs);
  const outPath = path.join(ROOT, "public/sitemap.xml");
  fs.writeFileSync(outPath, xml, "utf-8");
  console.log(`✅ Sitemap written to ${outPath}`);
}

main().catch(console.error);
