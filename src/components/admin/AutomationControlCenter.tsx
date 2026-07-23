import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Play, Loader2, AlertTriangle, CheckCircle2, Trash2, Users, Mail, Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

type Alert = {
  id: string;
  source: string;
  severity: string;
  message: string;
  created_at: string;
  acknowledged: boolean;
};

const WORKFLOWS: { key: string; fn: string; label: string; desc: string }[] = [
  { key: "discover", fn: "auto-discover", label: "Discovery", desc: "Scrape sources · extract events & jobs" },
  { key: "blog", fn: "ai-blog-writer", label: "Blog roundup", desc: "AI-write a weekly editorial" },
  { key: "cleanup", fn: "cleanup-expired", label: "Cleanup", desc: "Archive past events & stale jobs" },
  { key: "digest", fn: "newsletter-digest", label: "Newsletter digest", desc: "Compile & email the weekly digest" },
];

const AutomationControlCenter = () => {
  const [running, setRunning] = useState<string | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [alertEmail, setAlertEmail] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [{ data: a }, { count }, { data: s }] = await Promise.all([
      supabase.from("automation_alerts").select("*").eq("acknowledged", false).order("created_at", { ascending: false }).limit(10),
      supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("automation_settings").select("alert_email, alerts_enabled").eq("id", 1).maybeSingle(),
    ]);
    if (a) setAlerts(a as any);
    setSubscriberCount(count ?? 0);
    if (s) {
      setAlertEmail(s.alert_email ?? "");
      setAlertsEnabled(s.alerts_enabled ?? true);
    }
  };

  useEffect(() => { load(); }, []);

  const runFn = async (fn: string) => {
    setRunning(fn);
    try {
      const { data, error } = await supabase.functions.invoke(fn, { body: { trigger: "manual" } });
      if (error) throw error;
      toast({ title: `${fn} finished`, description: data?.skipped ? `Skipped: ${data.skipped}` : "Completed successfully." });
      await load();
    } catch (e: any) {
      toast({ title: `${fn} failed`, description: e?.message ?? "Unknown error", variant: "destructive" });
    } finally {
      setRunning(null);
    }
  };

  const ackAlert = async (id: string) => {
    await supabase.from("automation_alerts").update({ acknowledged: true }).eq("id", id);
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const clearAlerts = async () => {
    await supabase.from("automation_alerts").update({ acknowledged: true }).in("id", alerts.map((a) => a.id));
    setAlerts([]);
  };

  const saveAlertConfig = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("automation_settings")
      .update({ alert_email: alertEmail || null, alerts_enabled: alertsEnabled })
      .eq("id", 1);
    setSaving(false);
    if (error) return toast({ title: "Save failed", description: error.message, variant: "destructive" });
    toast({ title: "Alert settings saved" });
  };

  return (
    <section className="glass glass-card rounded-2xl p-6 mb-8">
      <header className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Play className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl">Automation control center</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="w-3.5 h-3.5" /> {subscriberCount} active subscribers
        </div>
      </header>

      {/* Manual run controls */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {WORKFLOWS.map((w) => (
          <motion.div key={w.key} layout className="glass rounded-xl p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="font-medium text-sm">{w.label}</div>
              <div className="text-xs text-muted-foreground mt-1">{w.desc}</div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => runFn(w.fn)}
              disabled={running !== null}
              className="press spring"
            >
              {running === w.fn ? <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> : <Play className="w-3.5 h-3.5 mr-2" />}
              Run now
            </Button>
          </motion.div>
        ))}
      </div>

      {/* Failure-alert config */}
      <div className="glass rounded-xl p-4 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="w-4 h-4 text-primary" />
          <h3 className="font-medium text-sm">Failure alerts</h3>
          <Badge variant={alertsEnabled ? "default" : "secondary"} className="text-[10px]">
            {alertsEnabled ? "on" : "off"}
          </Badge>
        </div>
        <div className="grid sm:grid-cols-[1fr_auto_auto] gap-3 items-center">
          <div className="relative">
            <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              placeholder="ops@yourdomain.com"
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              className="pl-9"
            />
          </div>
          <label className="flex items-center gap-2 text-xs whitespace-nowrap">
            Enabled
            <Switch checked={alertsEnabled} onCheckedChange={setAlertsEnabled} />
          </label>
          <Button size="sm" onClick={saveAlertConfig} disabled={saving}>
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save"}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Every failure lands in the inbox below. Emails activate once a sender domain is configured for the project.
        </p>
      </div>

      {/* Alert inbox */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Unacknowledged alerts
            {alerts.length > 0 && <Badge variant="destructive" className="ml-1">{alerts.length}</Badge>}
          </h3>
          {alerts.length > 0 && (
            <Button size="sm" variant="ghost" onClick={clearAlerts}>Clear all</Button>
          )}
        </div>
        {alerts.length === 0 ? (
          <div className="glass rounded-xl p-6 text-center text-sm text-muted-foreground flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            All clear — every workflow is healthy.
          </div>
        ) : (
          <div className="space-y-2 max-h-72 overflow-auto">
            {alerts.map((a) => (
              <motion.div key={a.id} layout className="glass rounded-lg p-3 flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={a.severity === "error" ? "destructive" : "secondary"} className="text-[10px]">
                      {a.severity}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{a.source}</span>
                    <span className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleString()}</span>
                  </div>
                  <div className="text-sm mt-1 break-words">{a.message}</div>
                </div>
                <Button size="icon" variant="ghost" onClick={() => ackAlert(a.id)} aria-label="Acknowledge">
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AutomationControlCenter;
