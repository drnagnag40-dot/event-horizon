// Nightly cleanup — archive past events and hide stale jobs.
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
      .from("automation_settings").select("cleanup_enabled").eq("id", 1).maybeSingle();
    if (!settings?.cleanup_enabled) {
      return new Response(JSON.stringify({ skipped: "disabled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const staleDate = new Date(Date.now() - 60 * 864e5).toISOString();

    // Events: end_date (or start_date) in the past → archived
    const { data: pastEvents, count: eventsArchived } = await supabase
      .from("discovered_events")
      .update({ status: "archived" }, { count: "exact" })
      .in("status", ["published", "queued"])
      .or(`end_date.lt.${today},and(end_date.is.null,start_date.lt.${today})`)
      .select("id");

    // Jobs: created 60+ days ago → archived
    const { count: jobsArchived } = await supabase
      .from("discovered_jobs")
      .update({ status: "archived" }, { count: "exact" })
      .in("status", ["published", "queued"])
      .lt("created_at", staleDate)
      .select("id");

    return new Response(
      JSON.stringify({
        success: true,
        events_archived: eventsArchived ?? pastEvents?.length ?? 0,
        jobs_archived: jobsArchived ?? 0,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await raiseAlert({ source: "cleanup-expired", message: msg });
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
