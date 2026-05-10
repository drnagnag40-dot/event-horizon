import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { DentalEvent, EventCategory } from "@/data/events";
import type { JobListing, JobType, JobCategory } from "@/data/jobs";

const FALLBACK_EVENT_IMAGE =
  "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1600&q=80";

function toEventCategory(raw?: string | null): EventCategory {
  const c = (raw ?? "").toLowerCase();
  const allowed: EventCategory[] = [
    "implantology",
    "orthodontics",
    "digital",
    "pediatric",
    "surgery",
    "endodontics",
    "periodontics",
    "general",
    "cosmetic",
    "research",
  ] as unknown as EventCategory[];
  const found = allowed.find((a) =>
    c.includes(String(a).toLowerCase()),
  );
  return (found ?? ("general" as unknown as EventCategory));
}

function toJobType(raw?: string | null): JobType {
  const v = (raw ?? "").toLowerCase();
  if (v.includes("part")) return "part-time";
  if (v.includes("contract")) return "contract";
  if (v.includes("locum")) return "locum";
  return "full-time";
}

function toJobCategory(raw?: string | null): JobCategory {
  const v = (raw ?? "").toLowerCase();
  if (v.includes("manage")) return "management";
  if (v.includes("acad") || v.includes("research")) return "academic";
  if (v.includes("ind") || v.includes("corp")) return "industry";
  if (v.includes("equip")) return "equipment";
  if (v.includes("clin")) return "clinical";
  return "clinical";
}

export function useDiscoveredEvents(): DentalEvent[] {
  const [items, setItems] = useState<DentalEvent[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("discovered_events")
        .select("*")
        .eq("status", "published")
        .order("start_date", { ascending: true })
        .limit(200);
      if (error || !data || cancelled) return;
      const mapped: DentalEvent[] = data.map((row: any) => ({
        id: `ai-${row.id}`,
        title: row.title,
        description: row.description ?? "",
        date: row.start_date ?? new Date().toISOString().slice(0, 10),
        endDate: row.end_date ?? undefined,
        location: row.location ?? [row.city, row.country].filter(Boolean).join(", "),
        country: row.country ?? "",
        city: row.city ?? "",
        lat: 0,
        lng: 0,
        category: toEventCategory(row.category),
        tags: ["AI-discovered"],
        image: row.image_url ?? FALLBACK_EVENT_IMAGE,
        thumbnail: row.image_url ?? undefined,
        gallery: [],
        speakers: [],
        attendees: 0,
        maxAttendees: 0,
        price: "",
        isFeatured: false,
        registrationDeadline: row.start_date ?? "",
        registrationUrl: row.registration_url ?? row.source_url ?? undefined,
        cardType: "holographic",
      }));
      setItems(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return items;
}

export function useDiscoveredJobs(): JobListing[] {
  const [items, setItems] = useState<JobListing[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("discovered_jobs")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error || !data || cancelled) return;
      const mapped: JobListing[] = data.map((row: any) => ({
        id: `ai-${row.id}`,
        title: row.title,
        company: row.company ?? "Independent",
        location: row.location ?? [row.city, row.country].filter(Boolean).join(", "),
        country: row.country ?? "",
        lat: 0,
        lng: 0,
        type: toJobType(row.job_type),
        category: toJobCategory(row.category),
        salary: undefined,
        description: row.description ?? "",
        requirements: [],
        contactEmail: "",
        website: row.apply_url ?? row.source_url ?? undefined,
        isFeatured: false,
        isActive: true,
        postedAt: row.created_at ?? new Date().toISOString(),
        expiresAt: new Date(Date.now() + 60 * 24 * 3600 * 1000).toISOString(),
        views: 0,
        applications: 0,
      }));
      setItems(mapped);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  return items;
}
