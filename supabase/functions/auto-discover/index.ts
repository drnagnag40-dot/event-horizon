// Auto-discover dental events & jobs using Lovable AI + Firecrawl, insert into DB.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { raiseAlert } from "../_shared/alerts.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

type DiscoveredEvent = {
  title: string;
  description?: string;
  start_date?: string;
  end_date?: string;
  city?: string;
  country?: string;
  location?: string;
  category?: string;
  image_url?: string;
  registration_url?: string;
  source_url?: string;
  confidence?: number;
};

type DiscoveredJob = {
  title: string;
  company?: string;
  city?: string;
  country?: string;
  location?: string;
  job_type?: string;
  category?: string;
  description?: string;
  apply_url?: string;
  source_url?: string;
  confidence?: number;
};

async function firecrawlScrape(url: string): Promise<string> {
  if (!FIRECRAWL_API_KEY) return "";
  try {
    const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FIRECRAWL_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        url,
        formats: ["markdown"],
        onlyMainContent: true,
      }),
    });
    const data = await res.json();
    return data?.data?.markdown || data?.markdown || "";
  } catch (e) {
    console.error("firecrawl error", url, e);
    return "";
  }
}

async function callAI(systemPrompt: string, userPrompt: string, tool: any) {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      tools: [tool],
      tool_choice: { type: "function", function: { name: tool.function.name } },
    }),
  });

  if (!res.ok) {
    const t = await res.text();
    throw new Error(`AI gateway ${res.status}: ${t}`);
  }
  const data = await res.json();
  const call = data?.choices?.[0]?.message?.tool_calls?.[0];
  if (!call?.function?.arguments) return null;
  try {
    return JSON.parse(call.function.arguments);
  } catch {
    return null;
  }
}

const EVENT_TOOL = {
  type: "function",
  function: {
    name: "extract_events",
    description: "Extract dental conferences, workshops, summits, and events.",
    parameters: {
      type: "object",
      properties: {
        events: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              start_date: { type: "string", description: "YYYY-MM-DD" },
              end_date: { type: "string", description: "YYYY-MM-DD" },
              city: { type: "string" },
              country: { type: "string" },
              location: { type: "string", description: "Venue/full location" },
              category: { type: "string", description: "e.g. implantology, orthodontics, digital dentistry" },
              registration_url: { type: "string" },
              source_url: { type: "string" },
              confidence: { type: "number", description: "0-1" },
            },
            required: ["title"],
          },
        },
      },
      required: ["events"],
    },
  },
};

const JOB_TOOL = {
  type: "function",
  function: {
    name: "extract_jobs",
    description: "Extract dental job openings.",
    parameters: {
      type: "object",
      properties: {
        jobs: {
          type: "array",
          items: {
            type: "object",
            properties: {
              title: { type: "string" },
              company: { type: "string" },
              city: { type: "string" },
              country: { type: "string" },
              location: { type: "string" },
              job_type: { type: "string", enum: ["full-time", "part-time", "contract", "locum"] },
              category: { type: "string", enum: ["clinical", "management", "academic", "industry", "equipment", "other"] },
              description: { type: "string" },
              apply_url: { type: "string" },
              source_url: { type: "string" },
              confidence: { type: "number" },
            },
            required: ["title"],
          },
        },
      },
      required: ["jobs"],
    },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // ===== Authorization: accept cron secret OR admin user JWT =====
  const cronHeader = req.headers.get("x-cron-secret");
  let authorized = false;
  let triggerSource = "manual";

  if (cronHeader) {
    const { data: cfg } = await supabase
      .from("internal_config")
      .select("cron_secret")
      .eq("id", 1)
      .maybeSingle();
    if (cfg?.cron_secret && cronHeader === cfg.cron_secret) {
      authorized = true;
      triggerSource = "cron";
    }
  }

  if (!authorized) {
    const authHeader = req.headers.get("Authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const userClient = createClient(
        SUPABASE_URL,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        { global: { headers: { Authorization: authHeader } } },
      );
      const { data: userData } = await userClient.auth.getUser(token);
      const uid = userData?.user?.id;
      if (uid) {
        const { data: isAdmin } = await supabase.rpc("has_role", {
          _user_id: uid,
          _role: "admin",
        });
        if (isAdmin === true) {
          authorized = true;
        }
      }
    }
  }

  if (!authorized) {
    return new Response(
      JSON.stringify({ success: false, error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }

  if (req.method === "POST") {
    try {
      const body = await req.clone().json().catch(() => ({}));
      if (body?.trigger) triggerSource = String(body.trigger);
    } catch { /* ignore */ }
  }

  // Create run row
  const { data: runRow } = await supabase
    .from("automation_runs")
    .insert({ trigger: triggerSource, status: "running" })
    .select()
    .single();

  const runId = runRow?.id;
  const log: any[] = [];

  try {
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Settings
    const { data: settings } = await supabase
      .from("automation_settings")
      .select("*")
      .eq("id", 1)
      .single();

    if (!settings?.enabled) {
      throw new Error("Automation is disabled in settings");
    }

    const maxPerRun: number = settings.max_per_run ?? 17;
    const moderationRequired: boolean = settings.moderation_required ?? false;
    const confidenceThreshold: number = Number(settings.confidence_threshold ?? 0.75);
    const sources: string[] = Array.isArray(settings.sources) ? settings.sources : [];

    // 1. Scrape sources via Firecrawl (limit to first 6 to control cost)
    const scraped: { url: string; content: string }[] = [];
    for (const url of sources.slice(0, 6)) {
      const content = await firecrawlScrape(url);
      if (content) {
        scraped.push({ url, content: content.slice(0, 8000) });
      }
    }
    log.push({ step: "firecrawl", scraped: scraped.length });

    const scrapeContext = scraped
      .map((s) => `--- SOURCE: ${s.url} ---\n${s.content}`)
      .join("\n\n")
      .slice(0, 30000);

    // 2. Ask AI to find events (web knowledge + scraped context)
    const today = new Date().toISOString().slice(0, 10);
    const eventPrompt = `Today is ${today}. Find UPCOMING dental events, conferences, workshops, and summits worldwide (from now to next 18 months).
Use both the scraped content below and your knowledge of recurring dental industry events (IDS Cologne, Greater NY Dental Meeting, AAID, ADA SmileCon, FDI World Dental Congress, Pride Institute, etc.).
Return up to ${Math.ceil(maxPerRun / 2)} events. Only include events with verifiable details. Set confidence 0-1.

SCRAPED CONTENT:
${scrapeContext || "(no scrape results)"}`;

    const eventResult = await callAI(
      "You are a dental industry research assistant. Extract structured event data. Never invent events you are not confident about.",
      eventPrompt,
      EVENT_TOOL,
    );
    const events: DiscoveredEvent[] = eventResult?.events ?? [];
    log.push({ step: "ai_events", count: events.length });

    // 3. Ask AI to find jobs
    const jobPrompt = `Today is ${today}. Find current dental job openings worldwide (clinical, academic, industry, management).
Use both the scraped content below and major dental job boards (Indeed, LinkedIn, DentalPost, BDA Jobs).
Return up to ${Math.floor(maxPerRun / 2)} jobs. Only include jobs with a verifiable apply URL. Set confidence 0-1.

SCRAPED CONTENT:
${scrapeContext || "(no scrape results)"}`;

    const jobResult = await callAI(
      "You are a dental industry recruiting assistant. Extract structured job listings. Never fabricate listings.",
      jobPrompt,
      JOB_TOOL,
    );
    const jobs: DiscoveredJob[] = jobResult?.jobs ?? [];
    log.push({ step: "ai_jobs", count: jobs.length });

    // Normalization helpers for dedup
    const normalize = (s?: string | null) =>
      (s ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
    const normalizeUrl = (u?: string | null) => {
      if (!u) return null;
      try {
        const url = new URL(u);
        return (url.host + url.pathname).toLowerCase().replace(/\/+$/, "");
      } catch {
        return u.toLowerCase().replace(/\/+$/, "");
      }
    };
    const eventKey = (e: DiscoveredEvent) =>
      normalize(e.title) + "|" + normalize(e.city || e.location || e.country || "");
    const jobKey = (j: DiscoveredJob) =>
      normalize(j.title) + "|" + normalize(j.company || "") + "|" +
      normalize(j.city || j.location || j.country || "");

    // 4. Upsert events with dedup (source_url OR dedup_key)
    let eventsPublished = 0;
    let eventsQueued = 0;
    let eventsDuped = 0;
    const seenEventKeys = new Set<string>();
    for (const ev of events) {
      if (!ev.title) continue;
      const key = eventKey(ev);
      if (seenEventKeys.has(key)) { eventsDuped++; continue; }
      seenEventKeys.add(key);

      const normSource = normalizeUrl(ev.source_url);
      // Look up existing match by dedup_key or source_url
      const { data: existing } = await supabase
        .from("discovered_events")
        .select("id, description, start_date, end_date, city, country, location, category, registration_url, source_url, image_url")
        .or(`dedup_key.eq.${key},source_url.eq.${ev.source_url ?? "__none__"}`)
        .limit(1)
        .maybeSingle();

      const status = moderationRequired || (ev.confidence ?? 0.7) < confidenceThreshold ? "queued" : "published";
      const payload = {
        title: ev.title,
        description: ev.description ?? null,
        start_date: ev.start_date && /^\d{4}-\d{2}-\d{2}$/.test(ev.start_date) ? ev.start_date : null,
        end_date: ev.end_date && /^\d{4}-\d{2}-\d{2}$/.test(ev.end_date) ? ev.end_date : null,
        city: ev.city ?? null,
        country: ev.country ?? null,
        location: ev.location ?? null,
        category: ev.category ?? null,
        registration_url: ev.registration_url ?? null,
        source_url: ev.source_url ?? null,
        confidence: ev.confidence ?? null,
        dedup_key: key,
        status,
        raw: ev,
      };

      if (existing) {
        // Merge: fill in any null fields from existing with new data
        const merged: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(payload)) {
          if (v !== null && v !== undefined && v !== "") merged[k] = v;
        }
        await supabase.from("discovered_events").update(merged).eq("id", existing.id);
        eventsDuped++;
      } else {
        const { error } = await supabase.from("discovered_events").insert(payload);
        if (!error) {
          if (status === "published") eventsPublished++;
          else eventsQueued++;
        } else if (error.code === "23505") {
          eventsDuped++;
        }
      }
      void normSource;
    }

    // 5. Upsert jobs with dedup
    let jobsPublished = 0;
    let jobsQueued = 0;
    let jobsDuped = 0;
    const seenJobKeys = new Set<string>();
    for (const job of jobs) {
      if (!job.title) continue;
      const key = jobKey(job);
      if (seenJobKeys.has(key)) { jobsDuped++; continue; }
      seenJobKeys.add(key);

      const { data: existing } = await supabase
        .from("discovered_jobs")
        .select("id")
        .or(`dedup_key.eq.${key},source_url.eq.${job.source_url ?? "__none__"}`)
        .limit(1)
        .maybeSingle();

      const status = moderationRequired || (job.confidence ?? 0.7) < confidenceThreshold ? "queued" : "published";
      const payload = {
        title: job.title,
        company: job.company ?? null,
        city: job.city ?? null,
        country: job.country ?? null,
        location: job.location ?? null,
        job_type: job.job_type ?? null,
        category: job.category ?? null,
        description: job.description ?? null,
        apply_url: job.apply_url ?? null,
        source_url: job.source_url ?? null,
        confidence: job.confidence ?? null,
        dedup_key: key,
        status,
        raw: job,
      };

      if (existing) {
        const merged: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(payload)) {
          if (v !== null && v !== undefined && v !== "") merged[k] = v;
        }
        await supabase.from("discovered_jobs").update(merged).eq("id", existing.id);
        jobsDuped++;
      } else {
        const { error } = await supabase.from("discovered_jobs").insert(payload);
        if (!error) {
          if (status === "published") jobsPublished++;
          else jobsQueued++;
        } else if (error.code === "23505") {
          jobsDuped++;
        }
      }
    }

    log.push({ step: "dedup", events_duped: eventsDuped, jobs_duped: jobsDuped });

    await supabase
      .from("automation_runs")
      .update({
        finished_at: new Date().toISOString(),
        status: "success",
        events_found: events.length,
        jobs_found: jobs.length,
        events_published: eventsPublished,
        jobs_published: jobsPublished,
        events_queued: eventsQueued,
        jobs_queued: jobsQueued,
        log,
      })
      .eq("id", runId);

    return new Response(
      JSON.stringify({
        success: true,
        run_id: runId,
        events_found: events.length,
        jobs_found: jobs.length,
        events_published: eventsPublished,
        jobs_published: jobsPublished,
        events_queued: eventsQueued,
        jobs_queued: jobsQueued,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("auto-discover error", msg);
    if (runId) {
      await supabase
        .from("automation_runs")
        .update({
          finished_at: new Date().toISOString(),
          status: "error",
          error: msg,
          log,
        })
        .eq("id", runId);
    }
    await raiseAlert({ source: "auto-discover", message: msg, details: { run_id: runId } });
    return new Response(JSON.stringify({ success: false, error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
