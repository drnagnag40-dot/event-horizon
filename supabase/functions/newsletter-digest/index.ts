// Weekly newsletter digest — generates content, stores it, and (if email is set up) sends it to active subscribers.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { raiseAlert } from "../_shared/alerts.ts";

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
      return json({ skipped: "disabled" });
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
      return json({ skipped: "empty" });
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
    const content_html = renderHtml(content_md);

    const { data: digest, error } = await supabase.from("newsletter_digests").insert({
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

    // Attempt delivery to active subscribers via the transactional-email function.
    const { data: subscribers } = await supabase
      .from("newsletter_subscribers")
      .select("email, first_name")
      .eq("status", "active");

    let sent = 0;
    let deliveryError: string | null = null;
    if (subscribers?.length) {
      for (const sub of subscribers) {
        try {
          const { error: sendErr } = await supabase.functions.invoke("send-transactional-email", {
            body: {
              templateName: "newsletter-digest",
              recipientEmail: sub.email,
              idempotencyKey: `digest-${digest.id}-${sub.email}`,
              templateData: {
                firstName: sub.first_name ?? "",
                subject,
                contentHtml: content_html,
              },
            },
          });
          if (sendErr) throw sendErr;
          sent++;
        } catch (e) {
          deliveryError = e instanceof Error ? e.message : String(e);
        }
      }
    }

    const sendingActive = sent > 0;
    await supabase.from("newsletter_digests").update({
      status: sendingActive ? "sent" : "ready",
      sent_at: sendingActive ? new Date().toISOString() : null,
    }).eq("id", digest.id);

    if (deliveryError && sent === 0 && subscribers?.length) {
      await raiseAlert({
        source: "newsletter-digest",
        severity: "warn",
        message: "Digest was generated but no emails were sent. Configure an email domain to activate delivery.",
        details: { subscribers: subscribers.length, error: deliveryError },
      });
    }

    return json({ success: true, digest_id: digest.id, subscribers: subscribers?.length ?? 0, sent });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await raiseAlert({ source: "newsletter-digest", message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function json(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: { ...corsHeaders, "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
}

function renderHtml(md: string) {
  return `<div style="font-family:system-ui;max-width:620px;margin:auto;padding:24px">${
    md
      .replace(/^# (.*)$/gm, "<h1>$1</h1>")
      .replace(/^## (.*)$/gm, "<h2>$1</h2>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>')
      .replace(/\n- /g, "<br>• ")
      .replace(/\n\n/g, "<br><br>")
  }</div>`;
}
