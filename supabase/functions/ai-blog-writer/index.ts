// Weekly AI blog writer — drafts one article from recently published events.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { raiseAlert } from "../_shared/alerts.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

const supabase = createClient(SUPABASE_URL, SERVICE);

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: settings } = await supabase
      .from("automation_settings")
      .select("blog_automation_enabled")
      .eq("id", 1)
      .maybeSingle();
    if (!settings?.blog_automation_enabled) {
      return new Response(JSON.stringify({ skipped: "disabled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const { data: events } = await supabase
      .from("discovered_events")
      .select("title, description, city, country, start_date, category, registration_url")
      .eq("status", "published")
      .gte("created_at", since)
      .order("start_date", { ascending: true })
      .limit(20);

    if (!events?.length) {
      return new Response(JSON.stringify({ skipped: "no_events" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const prompt = `Write a 500-700 word roundup article for dental professionals summarising these upcoming events. Return JSON only.

EVENTS:
${JSON.stringify(events, null, 2)}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a dental industry editor. Write engaging, factual editorial content in markdown. Never invent events or facts beyond the input." },
          { role: "user", content: prompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "write_post",
            parameters: {
              type: "object",
              properties: {
                title: { type: "string" },
                excerpt: { type: "string", description: "≤180 chars" },
                content_md: { type: "string", description: "Full markdown body with H2 subheads" },
                tags: { type: "array", items: { type: "string" }, description: "3-6 short tags" },
              },
              required: ["title", "excerpt", "content_md", "tags"],
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "write_post" } },
      }),
    });
    if (!res.ok) throw new Error(`AI ${res.status}: ${await res.text()}`);
    const j = await res.json();
    const args = j?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) throw new Error("no tool call");
    const post = JSON.parse(args);

    const baseSlug = slugify(post.title);
    const slug = `${baseSlug}-${Date.now().toString(36)}`;

    const { data, error } = await supabase
      .from("generated_blog_posts")
      .insert({
        title: post.title,
        slug,
        excerpt: post.excerpt,
        content_md: post.content_md,
        tags: post.tags ?? [],
        status: "published",
        source: { events: events.map((e) => e.title), model: "google/gemini-2.5-flash" },
      })
      .select("id, slug")
      .single();
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, post: data }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("ai-blog-writer", e);
    await raiseAlert({ source: "ai-blog-writer", message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
