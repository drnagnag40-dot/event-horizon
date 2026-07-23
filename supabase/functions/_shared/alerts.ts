// Shared: log an automation alert and (best-effort) email the admin.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

export async function raiseAlert(opts: {
  source: string;
  severity?: "info" | "warn" | "error";
  message: string;
  details?: Record<string, unknown>;
}) {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  try {
    await supabase.from("automation_alerts").insert({
      source: opts.source,
      severity: opts.severity ?? "error",
      message: opts.message,
      details: opts.details ?? {},
    });
  } catch (e) {
    console.error("raiseAlert insert failed", e);
  }

  try {
    const { data: settings } = await supabase
      .from("automation_settings")
      .select("alert_email, alerts_enabled")
      .eq("id", 1)
      .maybeSingle();
    if (!settings?.alerts_enabled || !settings?.alert_email) return;

    // Best-effort email — will be a no-op until send-transactional-email is scaffolded.
    await supabase.functions.invoke("send-transactional-email", {
      body: {
        templateName: "automation-alert",
        recipientEmail: settings.alert_email,
        idempotencyKey: `alert-${opts.source}-${Date.now()}`,
        templateData: {
          source: opts.source,
          severity: opts.severity ?? "error",
          message: opts.message,
          details: JSON.stringify(opts.details ?? {}, null, 2),
        },
      },
    });
  } catch (e) {
    console.error("raiseAlert email failed (non-fatal)", e);
  }
}
