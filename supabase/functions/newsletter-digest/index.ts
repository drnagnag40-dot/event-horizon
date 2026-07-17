// Weekly newsletter digest — generates content and stores it in newsletter_digests.
// Actual email sending activates once an email domain is configured.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { data: settings } = await supabase
      .from("automation_settings").select("digest_enabled").eq("id", 1).maybeSingle();
    if (!settings?.digest_enabled) {
      return new Response(JSON.stringify({ skipped: "disabled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const now = new Date();
    const periodEnd = now.toISOString().slice(0, 10);
    const periodStart = new Date(now.getTime() - 7 * 864e5).toISOString().slice(0, 10);
    const sinceIso = new Date(now.getTime() - 7 * 864e5).toISOString();

    const [{ data: events }, { data: jobs }] = await Promise.all([
      supabase.from("discovered_events")
        .select("id, title, city, country, start_date, category, registration_url")
        .eq("status", "published").gte("created_at", sinceIso)
        .order("start_date", { ascending: true }).limit(10),
      supabase.from("discovered_jobs")
        .select("id, title, company, city, country, apply_url")
        .eq("status", "published").gte("created_at", sinceIso).limit(10),
    ]);

    if ((events?.length ?? 0) === 0 && (jobs?.length ?? 0) === 0) {
      return new Response(JSON.stringify({ skipped: "empty" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const subject = `EventaDent weekly — ${events?.length ?? 0} new events, ${jobs?.length ?? 0} jobs`;
    const md: string[] = [`# This week on EventaDent`, ""];
    if (events?.length) {
      md.push(`## 🗓 Upcoming events`);
      for (const e of events) {
        md.push(`- **${e.title}** — ${[e.city, e.country].filter(Boolean).join(", ")} · ${e.start_date ?? "TBA"}${e.registration_url ? ` · [Register](${e.registration_url})` : ""}`);
      }
      md.push("");
    }
    if (jobs?.length) {
      md.push(`## 💼 New jobs`);
      for (const j of jobs) {
        md.push(`- **${j.title}** at ${j.company ?? "—"} — ${[j.city, j.country].filter(Boolean).join(", ")}${j.apply_url ? ` · [Apply](${j.apply_url})` : ""}`);
      }
    }
    const content_md = md.join("\n");
    const content_html = `<div style="font-family:system-ui;max-width:620px;margin:auto;padding:24px">${
      content_md
        .replace(/^# (.*)$/gm, "<h1>$1</h1>")
        .replace(/^## (.*)$/gm, "<h2>$1</h2>")
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
        .replace(/\n- /g, "<br>• ")
        .replace(/\n\n/g, "<br><br>")
    }</div>`;

    const { data, error } = await supabase.from("newsletter_digests").insert({
      period_start: periodStart,
      period_end: periodEnd,
      subject,
      content_md,
      content_html,
      event_ids: (events ?? []).map((e) => e.id),
      job_ids: (jobs ?? []).map((j) => j.id),
      status: "ready",
    }).select("id").single();
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, digest_id: data.id, subject }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
