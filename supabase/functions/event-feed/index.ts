import { createClient } from "https://esm.sh/@supabase/supabase-js@2.58.0";
import curated from "./curated-events.json" with { type: "json" };

const SITE_URL = "https://eventadent.lovable.app";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FeedEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  endDate?: string | null;
  location: string;
  city: string;
  country: string;
  category: string;
  registrationUrl?: string | null;
}

function esc(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** iCal text escaping + 75-octet line folding. */
function icsLine(name: string, value: string) {
  const clean = String(value)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
  const line = `${name}:${clean}`;
  const chunks: string[] = [];
  let rest = line;
  while (rest.length > 73) {
    chunks.push(rest.slice(0, 73));
    rest = rest.slice(73);
  }
  chunks.push(rest);
  return chunks.join("\r\n ");
}

function ymd(value: string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(
    d.getUTCDate(),
  ).padStart(2, "0")}`;
}

/** DTEND is exclusive for all-day events, so add one day. */
function ymdExclusive(value: string) {
  const d = new Date(value);
  if (isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() + 1);
  return ymd(d.toISOString());
}

function venue(e: FeedEvent) {
  const seen = new Set<string>();
  return [e.location, e.city, e.country]
    .flatMap((p) => (p ? p.split(",") : []))
    .map((p) => p.trim())
    .filter((p) => {
      const k = p.toLowerCase();
      if (!p || seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .join(", ");
}

function buildIcs(events: FeedEvent[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EventaDent//Dental Event Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    icsLine("X-WR-CALNAME", "EventaDent — Dental Events"),
    icsLine("X-WR-CALDESC", "Upcoming dental conferences, congresses and hands-on courses"),
    "X-PUBLISHED-TTL:PT12H",
    "REFRESH-INTERVAL;VALUE=DURATION:PT12H",
  ];

  for (const e of events) {
    const start = ymd(e.date);
    if (!start) continue;
    const end = ymdExclusive(e.endDate || e.date)!;
    lines.push(
      "BEGIN:VEVENT",
      icsLine("UID", `${e.id}@eventadent.lovable.app`),
      icsLine("DTSTAMP", stamp),
      `DTSTART;VALUE=DATE:${start}`,
      `DTEND;VALUE=DATE:${end}`,
      icsLine("SUMMARY", e.title),
      icsLine("DESCRIPTION", e.description || ""),
      icsLine("LOCATION", venue(e)),
      icsLine("CATEGORIES", e.category || "Dental"),
      icsLine("URL", e.registrationUrl || `${SITE_URL}/calendar`),
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

function buildRss(events: FeedEvent[]) {
  const items = events
    .map((e) => {
      const start = new Date(e.date);
      const link = e.registrationUrl || `${SITE_URL}/calendar`;
      const range = e.endDate && e.endDate !== e.date ? `${e.date} — ${e.endDate}` : e.date;
      return `    <item>
      <title>${esc(e.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="false">eventadent-${esc(e.id)}</guid>
      <category>${esc(e.category || "Dental")}</category>
      <pubDate>${isNaN(start.getTime()) ? new Date().toUTCString() : start.toUTCString()}</pubDate>
      <description>${esc(`${range} · ${venue(e)} — ${e.description || ""}`)}</description>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>EventaDent — Upcoming Dental Events</title>
    <link>${SITE_URL}/calendar</link>
    <description>Upcoming dental conferences, congresses and hands-on courses with dates, venues and registration links.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/calendar" rel="alternate" type="text/html" />
${items}
  </channel>
</rss>
`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const format = (url.searchParams.get("format") || "ics").toLowerCase();

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data } = await supabase
      .from("discovered_events")
      .select("id, title, description, start_date, end_date, location, city, country, category, source_url")
      .eq("status", "published")
      .order("start_date", { ascending: true })
      .limit(300);

    const discovered: FeedEvent[] = (data ?? [])
      .filter((r: any) => r.start_date)
      .map((r: any) => ({
        id: `ai-${r.id}`,
        title: r.title ?? "Dental event",
        description: r.description ?? "",
        date: r.start_date,
        endDate: r.end_date,
        location: r.location ?? "",
        city: r.city ?? "",
        country: r.country ?? "",
        category: r.category ?? "General",
        registrationUrl: r.source_url ?? null,
      }));

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const isUpcoming = (e: FeedEvent) => {
      const end = new Date(e.endDate || e.date);
      return !isNaN(end.getTime()) && end.getTime() >= today.getTime();
    };
    const core = (t: string) =>
      t.toLowerCase()
        .replace(/\([^)]*\)/g, " ")
        .replace(/\b(19|20)\d{2}\b/g, " ")
        .replace(/\d+(st|nd|rd|th)?\b/g, " ")
        .replace(/[^a-z]/g, "");
    const seen = new Set((curated as FeedEvent[]).map((e) => core(e.title)));
    const extra: FeedEvent[] = [];
    for (const e of discovered.filter(isUpcoming).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())) {
      const k = core(e.title);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      extra.push(e);
    }

    const events = [...(curated as FeedEvent[]), ...extra]
      .filter(isUpcoming)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const isRss = format === "rss" || format === "xml";
    const body = isRss ? buildRss(events) : buildIcs(events);

    return new Response(body, {
      headers: {
        ...corsHeaders,
        "Content-Type": isRss
          ? "application/rss+xml; charset=utf-8"
          : "text/calendar; charset=utf-8",
        "Content-Disposition": isRss
          ? 'inline; filename="eventadent-events.xml"'
          : 'inline; filename="eventadent-events.ics"',
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    console.error("event-feed error", err);
    return new Response("Feed temporarily unavailable", {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "text/plain" },
    });
  }
});
