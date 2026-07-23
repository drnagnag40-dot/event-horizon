import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, CheckCircle2, AlertTriangle, Clock, Zap, TrendingUp, Loader2, PlayCircle, ChevronRight, Calendar, Briefcase, Radio, Hourglass } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

type Run = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  trigger: string;
  events_found: number;
  jobs_found: number;
  events_published: number;
  jobs_published: number;
  events_queued: number;
  jobs_queued: number;
  error: string | null;
};

type Bucket = { label: string; count: number; pct: number };

const CRON_JOBS = [
  { key: "eventadent-auto-discover", label: "Event & job discovery", cadence: "every 3 days · 09:00 UTC" },
  { key: "eventadent-blog-writer", label: "AI blog roundup", cadence: "Mondays · 10:00 UTC" },
  { key: "eventadent-cleanup", label: "Cleanup expired", cadence: "nightly · 03:00 UTC" },
  { key: "eventadent-newsletter-digest", label: "Weekly digest", cadence: "Fridays · 08:00 UTC" },
];

const StatCard = ({
  label, value, sub, icon: Icon, tone = "default",
}: { label: string; value: string | number; sub?: string; icon: any; tone?: "default" | "success" | "warn" | "danger" }) => {
  const toneClasses = {
    default: "text-primary",
    success: "text-emerald-500",
    warn: "text-amber-500",
    danger: "text-destructive",
  }[tone];
  return (
    <motion.div layout className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className={`w-4 h-4 ${toneClasses}`} />
      </div>
      <div className="font-display text-3xl mb-1">{value}</div>
      {sub && <div className="text-xs text-muted-foreground">{sub}</div>}
    </motion.div>
  );
};

const AutomationInsights = () => {
  const [runs, setRuns] = useState<Run[]>([]);
  const [eventBuckets, setEventBuckets] = useState<Bucket[]>([]);
  const [jobBuckets, setJobBuckets] = useState<Bucket[]>([]);
  const [statusCounts, setStatusCounts] = useState({
    events: { published: 0, queued: 0, archived: 0 },
    jobs: { published: 0, queued: 0, archived: 0 },
  });
  const [avgConf, setAvgConf] = useState({ events: 0, jobs: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState<Run | null>(null);

  const load = async () => {
    setLoading(true);
    const [
      { data: runsData },
      { data: eventsAll },
      { data: jobsAll },
    ] = await Promise.all([
      supabase.from("automation_runs")
        .select("*").order("started_at", { ascending: false }).limit(20),
      supabase.from("discovered_events").select("status, confidence"),
      supabase.from("discovered_jobs").select("status, confidence"),
    ]);

    if (runsData) setRuns(runsData as Run[]);

    const tally = (rows: { status: string; confidence: number | null }[] | null) => {
      const s = { published: 0, queued: 0, archived: 0 };
      const bins = { "≥ 90%": 0, "75–89%": 0, "55–74%": 0, "< 55%": 0, "unscored": 0 };
      let sum = 0, n = 0;
      for (const r of rows ?? []) {
        if (r.status in s) (s as any)[r.status]++;
        const c = r.confidence;
        if (c == null) bins.unscored++;
        else {
          sum += c; n++;
          if (c >= 0.9) bins["≥ 90%"]++;
          else if (c >= 0.75) bins["75–89%"]++;
          else if (c >= 0.55) bins["55–74%"]++;
          else bins["< 55%"]++;
        }
      }
      const total = Object.values(bins).reduce((a, b) => a + b, 0) || 1;
      const buckets: Bucket[] = Object.entries(bins).map(([label, count]) => ({
        label, count, pct: Math.round((count / total) * 100),
      }));
      return { statuses: s, buckets, avg: n ? sum / n : 0 };
    };

    const e = tally(eventsAll as any);
    const j = tally(jobsAll as any);
    setStatusCounts({ events: e.statuses, jobs: j.statuses });
    setEventBuckets(e.buckets);
    setJobBuckets(j.buckets);
    setAvgConf({ events: e.avg, jobs: j.avg });
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const lastSuccessful = runs.find((r) => r.status === "success");
  const lastError = runs.find((r) => r.status === "error");
  const successRate = runs.length
    ? Math.round((runs.filter((r) => r.status === "success").length / runs.length) * 100)
    : 0;

  const totalPublished = statusCounts.events.published + statusCounts.jobs.published;
  const totalQueued = statusCounts.events.queued + statusCounts.jobs.queued;

  const bucketTone = (label: string) => {
    if (label.startsWith("≥") || label.startsWith("75")) return "bg-emerald-500/80";
    if (label.startsWith("55")) return "bg-amber-500/80";
    if (label.startsWith("<")) return "bg-destructive/80";
    return "bg-muted-foreground/60";
  };

  return (
    <section className="glass glass-card rounded-2xl p-6 mb-8">
      <header className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <Activity className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl">Automation insights</h2>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
        </div>
        <button onClick={load} className="text-sm text-muted-foreground hover:text-primary transition-colors">
          Refresh
        </button>
      </header>

      {/* Top-level stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard
          label="Published"
          value={totalPublished}
          sub={`${statusCounts.events.published} events · ${statusCounts.jobs.published} jobs`}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard
          label="Queued"
          value={totalQueued}
          sub={`${statusCounts.events.queued} events · ${statusCounts.jobs.queued} jobs`}
          icon={Clock}
          tone="warn"
        />
        <StatCard
          label="Avg confidence"
          value={`${Math.round(((avgConf.events + avgConf.jobs) / 2) * 100)}%`}
          sub={`Events ${Math.round(avgConf.events * 100)}% · Jobs ${Math.round(avgConf.jobs * 100)}%`}
          icon={TrendingUp}
        />
        <StatCard
          label="Run success rate"
          value={`${successRate}%`}
          sub={`Last 20 runs`}
          icon={Zap}
          tone={successRate >= 80 ? "success" : successRate >= 50 ? "warn" : "danger"}
        />
      </div>

      {/* Confidence distributions */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {[
          { title: "Event confidence", buckets: eventBuckets },
          { title: "Job confidence", buckets: jobBuckets },
        ].map(({ title, buckets }) => (
          <div key={title} className="glass rounded-xl p-4">
            <h3 className="font-medium mb-3 text-sm">{title}</h3>
            <div className="space-y-2">
              {buckets.map((b) => (
                <div key={b.label} className="flex items-center gap-3 text-xs">
                  <span className="w-16 shrink-0 text-muted-foreground">{b.label}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-muted/40 overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full ${bucketTone(b.label)}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${b.pct}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                    />
                  </div>
                  <span className="w-14 text-right tabular-nums">{b.count} · {b.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cron schedule */}
      <div className="mb-8">
        <h3 className="font-medium mb-3 flex items-center gap-2 text-sm">
          <PlayCircle className="w-4 h-4" /> Scheduled jobs
        </h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {CRON_JOBS.map((c) => (
            <div key={c.key} className="glass rounded-xl p-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{c.label}</div>
                <div className="text-xs text-muted-foreground">{c.cadence}</div>
              </div>
              <Badge variant="outline" className="text-[10px] font-mono">{c.key}</Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Recent runs */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-medium text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" /> Latest cron runs
          </h3>
          {lastSuccessful && (
            <span className="text-xs text-muted-foreground">
              Last success: {new Date(lastSuccessful.started_at).toLocaleString()}
            </span>
          )}
        </div>
        {lastError && (
          <div className="glass rounded-lg p-3 mb-3 border border-destructive/40 text-sm">
            <div className="flex items-center gap-2 text-destructive font-medium">
              <AlertTriangle className="w-4 h-4" /> Last error · {new Date(lastError.started_at).toLocaleString()}
            </div>
            <div className="text-xs text-muted-foreground mt-1">{lastError.error}</div>
          </div>
        )}
        <div className="space-y-2 max-h-96 overflow-auto">
          {runs.length === 0 && (
            <p className="text-sm text-muted-foreground">No runs yet — the first scheduled discovery will populate this list.</p>
          )}
          {runs.map((r) => {
            const duration = r.finished_at
              ? Math.max(1, Math.round((new Date(r.finished_at).getTime() - new Date(r.started_at).getTime()) / 1000))
              : null;
            return (
              <motion.button
                key={r.id}
                layout
                onClick={() => setSelectedRun(r)}
                className="w-full text-left glass rounded-lg p-3 text-sm press spring hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={r.status === "success" ? "default" : r.status === "error" ? "destructive" : "secondary"}>
                      {r.status}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">{r.trigger}</span>
                    <span className="font-medium">{new Date(r.started_at).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {duration !== null && (
                      <span className="text-xs text-muted-foreground tabular-nums">{duration}s</span>
                    )}
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2 text-xs">
                  <span><span className="text-muted-foreground">Events found</span> · <b>{r.events_found}</b></span>
                  <span className="text-emerald-500">Published · <b>{r.events_published + r.jobs_published}</b></span>
                  <span className="text-amber-500">Queued · <b>{r.events_queued + r.jobs_queued}</b></span>
                  <span><span className="text-muted-foreground">Jobs found</span> · <b>{r.jobs_found}</b></span>
                </div>
                {r.error && <div className="mt-2 text-xs text-destructive line-clamp-1">{r.error}</div>}
              </motion.button>
            );
          })}
        </div>
      </div>

      <RunDetailDrawer run={selectedRun} onClose={() => setSelectedRun(null)} />
    </section>
  );
};

const DetailStat = ({ icon: Icon, label, value, tone }: { icon: any; label: string; value: string | number; tone?: string }) => (
  <div className="glass rounded-xl p-3">
    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
      <Icon className={`w-3.5 h-3.5 ${tone ?? "text-primary"}`} />
      {label}
    </div>
    <div className="font-display text-2xl tabular-nums">{value}</div>
  </div>
);

const RunDetailDrawer = ({ run, onClose }: { run: Run | null; onClose: () => void }) => {
  const open = !!run;
  const duration = run?.finished_at
    ? Math.max(1, Math.round((new Date(run.finished_at).getTime() - new Date(run.started_at).getTime()) / 1000))
    : null;
  const totalFound = (run?.events_found ?? 0) + (run?.jobs_found ?? 0);
  const totalPublished = (run?.events_published ?? 0) + (run?.jobs_published ?? 0);
  const totalQueued = (run?.events_queued ?? 0) + (run?.jobs_queued ?? 0);
  const skipped = totalFound - totalPublished - totalQueued;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        {run && (
          <>
            <SheetHeader className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={run.status === "success" ? "default" : run.status === "error" ? "destructive" : "secondary"}>
                  {run.status}
                </Badge>
                <Badge variant="outline" className="font-mono text-[10px]">{run.trigger}</Badge>
              </div>
              <SheetTitle className="font-display text-2xl">Cron run detail</SheetTitle>
              <SheetDescription className="font-mono text-[11px] break-all">{run.id}</SheetDescription>
            </SheetHeader>

            <div className="space-y-6">
              <div className="glass rounded-xl p-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground"><Clock className="w-3.5 h-3.5" /> Started</span>
                  <span>{new Date(run.started_at).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground"><CheckCircle2 className="w-3.5 h-3.5" /> Finished</span>
                  <span>{run.finished_at ? new Date(run.finished_at).toLocaleString() : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-muted-foreground"><Hourglass className="w-3.5 h-3.5" /> Duration</span>
                  <span className="tabular-nums">{duration !== null ? `${duration}s` : "in progress"}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5" /> Events
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <DetailStat icon={Radio} label="Found" value={run.events_found} />
                  <DetailStat icon={CheckCircle2} label="Published" value={run.events_published} tone="text-emerald-500" />
                  <DetailStat icon={Clock} label="Queued" value={run.events_queued} tone="text-amber-500" />
                </div>
              </div>

              <div>
                <h4 className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5" /> Jobs
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <DetailStat icon={Radio} label="Found" value={run.jobs_found} />
                  <DetailStat icon={CheckCircle2} label="Published" value={run.jobs_published} tone="text-emerald-500" />
                  <DetailStat icon={Clock} label="Queued" value={run.jobs_queued} tone="text-amber-500" />
                </div>
              </div>

              <div className="glass rounded-xl p-4 text-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total found</span>
                  <span className="tabular-nums font-medium">{totalFound}</span>
                </div>
                <div className="flex items-center justify-between text-emerald-500">
                  <span>Published</span>
                  <span className="tabular-nums font-medium">{totalPublished}</span>
                </div>
                <div className="flex items-center justify-between text-amber-500">
                  <span>Queued for review</span>
                  <span className="tabular-nums font-medium">{totalQueued}</span>
                </div>
                {skipped > 0 && (
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Skipped / deduped</span>
                    <span className="tabular-nums font-medium">{skipped}</span>
                  </div>
                )}
              </div>

              {run.error && (
                <div className="glass rounded-xl p-4 border border-destructive/40">
                  <div className="flex items-center gap-2 text-destructive font-medium text-sm mb-2">
                    <AlertTriangle className="w-4 h-4" /> Surfaced error
                  </div>
                  <pre className="text-xs text-muted-foreground whitespace-pre-wrap break-words font-mono">{run.error}</pre>
                </div>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default AutomationInsights;
