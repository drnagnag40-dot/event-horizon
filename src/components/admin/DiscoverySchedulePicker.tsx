import { useEffect, useMemo, useState } from "react";
import { Clock, Loader2, Save, Pause, Play } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const FALLBACK_ZONES = [
  "UTC",
  "Europe/London",
  "Europe/Paris",
  "Europe/Madrid",
  "Africa/Casablanca",
  "Africa/Cairo",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Sydney",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Sao_Paulo",
];

const pad = (n: number) => String(n).padStart(2, "0");

const DiscoverySchedulePicker = () => {
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [tz, setTz] = useState("UTC");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [active, setActive] = useState<boolean | null>(null);
  const [toggling, setToggling] = useState(false);

  const zones = useMemo(() => {
    const supported = (Intl as any).supportedValuesOf?.("timeZone") as string[] | undefined;
    const list = supported?.length ? supported : FALLBACK_ZONES;
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return Array.from(new Set([local, "UTC", ...list].filter(Boolean)));
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("automation_settings")
        .select("*")
        .eq("id", 1)
        .single();
      const s = data as any;
      if (s) {
        setHour(s.discovery_hour ?? 9);
        setMinute(s.discovery_minute ?? 0);
        setTz(s.discovery_timezone ?? "UTC");
      }
      const { data: status } = await supabase.rpc("get_discovery_cron_status" as any);
      const st = status as any;
      if (st?.exists) setActive(!!st.active);
      setLoading(false);
    })();
  }, []);

  const toggleActive = async (next: boolean) => {
    setToggling(true);
    const { error } = await supabase.rpc("set_discovery_cron_active" as any, { _active: next });
    setToggling(false);
    if (error) {
      toast({ title: "Could not change it", description: error.message, variant: "destructive" });
      return;
    }
    setActive(next);
    toast({
      title: next ? "Discovery resumed" : "Discovery paused",
      description: next
        ? `Back on its daily run at ${pad(hour)}:${pad(minute)} (${tz}).`
        : "The daily run is on hold — your schedule is kept.",
    });
  };

  const utcPreview = useMemo(() => {
    try {
      const now = new Date();
      // Find the UTC instant whose wall-clock time in `tz` equals hour:minute today.
      const guess = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hour, minute),
      );
      const fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      const [h, m] = fmt.format(guess).split(":").map(Number);
      const deltaMin = (hour * 60 + minute) - (h * 60 + m);
      const target = new Date(guess.getTime() + deltaMin * 60000);
      return `${pad(target.getUTCHours())}:${pad(target.getUTCMinutes())} UTC`;
    } catch {
      return "—";
    }
  }, [hour, minute, tz]);

  const save = async () => {
    setSaving(true);
    const { data, error } = await supabase.rpc("set_discovery_schedule" as any, {
      _hour: hour,
      _minute: minute,
      _tz: tz,
    });
    setSaving(false);
    if (error) {
      toast({ title: "Schedule not saved", description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: "Discovery schedule updated",
      description: `Daily at ${pad(hour)}:${pad(minute)} (${tz}) — cron "${data}".`,
    });
  };

  return (
    <div className="glass rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2 flex-wrap">
        <Clock className="w-4 h-4 text-primary" />
        <span className="font-medium">Discovery schedule</span>
        {active !== null && (
          <Badge variant={active ? "default" : "secondary"}>{active ? "Running" : "Paused"}</Badge>
        )}
      </div>
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          <div className="flex items-center gap-2">
            <Input
              type="time"
              aria-label="Discovery run time"
              className="w-[130px]"
              value={`${pad(hour)}:${pad(minute)}`}
              onChange={(e) => {
                const [h, m] = e.target.value.split(":").map(Number);
                if (!Number.isNaN(h)) setHour(h);
                if (!Number.isNaN(m)) setMinute(m);
              }}
            />
            <Select value={tz} onValueChange={setTz}>
              <SelectTrigger className="flex-1 min-w-0" aria-label="Timezone">
                <SelectValue placeholder="Timezone" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {zones.map((z) => (
                  <SelectItem key={z} value={z}>
                    {z}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">
            {active === false
              ? `Paused — schedule kept at ${pad(hour)}:${pad(minute)} ${tz} (${utcPreview}).`
              : `Runs daily at ${pad(hour)}:${pad(minute)} ${tz} (${utcPreview}).`}
          </p>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" variant="outline" onClick={save} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save schedule
            </Button>
            {active !== null && (
              <Button
                size="sm"
                variant={active ? "secondary" : "default"}
                onClick={() => toggleActive(!active)}
                disabled={toggling}
              >
                {toggling ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : active ? (
                  <Pause className="w-4 h-4 mr-2" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                {active ? "Pause discovery" : "Resume discovery"}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DiscoverySchedulePicker;
