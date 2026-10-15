import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
import curated from "./curated-articles.json" with { type: "json" };

const SITE_URL = "https://eventadent.lovable.app";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FeedArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  author: string;
  publishedAt: string;
  category: string;
  tags: string[];
}

function esc(text: string) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function articleUrl(slug: string) {
  return `${SITE_URL}/blog?article=${encodeURIComponent(slug)}`;
}

function toDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function buildRss(articles: FeedArticle[]) {
  const items = articles
    .map((a) => {
      const url = articleUrl(a.slug);
      const pub = toDate(a.publishedAt);
      const tags = (a.tags ?? [])
        .map((t) => `    <category>${esc(t)}</category>`)
        .join("\n");
      return `  <item>
    <title>${esc(a.title)}</title>
    <link>${esc(url)}</link>
    <guid isPermaLink="true">${esc(url)}</guid>
    <description>${esc(a.excerpt)}</description>
    <author>${esc(a.author || "EventaDent")}</author>
    <category>${esc(a.category || "Industry News")}</category>
${tags ? tags + "\n" : ""}${pub ? `    <pubDate>${pub.toUTCString()}</pubDate>\n` : ""}  </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>EventaDent Blog</title>
  <link>${SITE_URL}/blog</link>
  <atom:link href="${SITE_URL}/functions/v1/blog-feed" rel="self" type="application/rss+xml" />
  <description>Dental event coverage, industry news, and guides — including AI-generated articles from EventaDent.</description>
  <language>en</language>
${items}
</channel>
</rss>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: generated, error } = await supabase
      .from("generated_blog_posts")
      .select("id, title, slug, excerpt, tags, published_at, created_at")
      .eq("status", "published")
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(200);
    if (error) throw error;

    const aiArticles: FeedArticle[] = (generated ?? []).map((p: any) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt ?? "",
      author: "EventaDent AI",
      publishedAt: p.published_at ?? p.created_at,
      category: "Industry News",
      tags: p.tags ?? [],
    }));

    // Merge curated + AI posts, dedup by slug, newest first.
    const seen = new Set<string>();
    const merged = [...aiArticles, ...(curated as FeedArticle[])]
      .filter((a) => {
        if (!a.slug || seen.has(a.slug)) return false;
        seen.add(a.slug);
        return true;
      })
      .sort(
        (a, b) =>
          (toDate(b.publishedAt)?.getTime() ?? 0) -
          (toDate(a.publishedAt)?.getTime() ?? 0),
      );

    return new Response(buildRss(merged), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
