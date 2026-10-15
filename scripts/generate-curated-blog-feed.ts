/**
 * Snapshots curated blog articles from src/data/blogArticles.ts into
 * supabase/functions/blog-feed/curated-articles.json so the public RSS feed
 * can include them without bundling image assets.
 *
 * Run: bun scripts/generate-curated-blog-feed.ts
 */
import { readFileSync, writeFileSync } from "fs";

const src = readFileSync("src/data/blogArticles.ts", "utf8");

// Split on article object starts inside MOCK_ARTICLES.
const arrayMatch = src.match(/MOCK_ARTICLES:\s*BlogArticle\[\]\s*=\s*\[([\s\S]*)\];/);
if (!arrayMatch) throw new Error("MOCK_ARTICLES array not found");

const blocks = arrayMatch[1].split(/\n  \{\n/).slice(1);

function pick(block: string, key: string): string | null {
  const m = block.match(new RegExp(`${key}:\\s*'((?:[^'\\\\]|\\\\.)*)'`));
  return m ? m[1].replace(/\\'/g, "'") : null;
}

const articles = blocks
  .map((b) => ({
    id: pick(b, "id"),
    title: pick(b, "title"),
    slug: pick(b, "slug"),
    excerpt: pick(b, "excerpt"),
    author: pick(b, "author"),
    publishedAt: pick(b, "publishedAt"),
    category: pick(b, "category"),
    isPublished: /isPublished:\s*true/.test(b),
    tags: (() => {
      const m = b.match(/tags:\s*\[([^\]]*)\]/);
      if (!m) return [] as string[];
      return [...m[1].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map((t) => t[1]);
    })(),
  }))
  .filter((a) => a.isPublished && a.slug && a.title);

const out = "supabase/functions/blog-feed/curated-articles.json";
writeFileSync(out, JSON.stringify(articles, null, 2));
console.log(`Wrote ${articles.length} curated articles to ${out}`);
