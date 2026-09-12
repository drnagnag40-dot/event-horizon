/**
 * Snapshots the curated event list into a JSON file consumed by the
 * public `event-feed` edge function (iCal + RSS).
 * Run with: bunx tsx scripts/generate-curated-feed-data.ts
 */
import fs from "fs";
import path from "path";
import { MOCK_EVENTS } from "../src/data/events";

const out = MOCK_EVENTS.map((e) => ({
  id: e.id,
  title: e.title,
  description: e.description,
  date: e.date,
  endDate: e.endDate ?? null,
  location: e.location,
  city: e.city,
  country: e.country,
  category: e.category,
  registrationUrl: e.registrationUrl ?? null,
}));

const target = path.resolve(
  import.meta.dirname,
  "../supabase/functions/event-feed/curated-events.json",
);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${out.length} curated events to ${target}`);
