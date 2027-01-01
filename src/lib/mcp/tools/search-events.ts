import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { MOCK_EVENTS } from "../../../data/events";

export default defineTool({
  name: "search_events",
  title: "Search dental events",
  description:
    "Search EventaDent's dental conferences, congresses, and workshops by keyword, category, city, country, or date range. Returns published event data — title, dates, location, category, and detail URL.",
  inputSchema: {
    query: z
      .string()
      .optional()
      .describe("Free-text query matched against title, description, and location."),
    category: z
      .string()
      .optional()
      .describe("Category filter e.g. 'orthodontics', 'implantology', 'cosmetic'."),
    country: z.string().optional().describe("Country name filter (case-insensitive)."),
    city: z.string().optional().describe("City name filter (case-insensitive)."),
    from: z
      .string()
      .optional()
      .describe("ISO date; only include events starting on or after this date."),
    to: z
      .string()
      .optional()
      .describe("ISO date; only include events starting on or before this date."),
    limit: z.number().int().min(1).max(50).optional().describe("Max results (default 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ query, category, country, city, from, to, limit }) => {
    const q = query?.trim().toLowerCase();
    const cat = category?.trim().toLowerCase();
    const co = country?.trim().toLowerCase();
    const ci = city?.trim().toLowerCase();
    const fromT = from ? Date.parse(from) : Number.NEGATIVE_INFINITY;
    const toT = to ? Date.parse(to) : Number.POSITIVE_INFINITY;

    const rows = MOCK_EVENTS.filter((e) => {
      const t = Date.parse(e.date);
      if (!Number.isNaN(t) && (t < fromT || t > toT)) return false;
      if (cat && !e.category?.toLowerCase().includes(cat)) return false;
      if (co && !e.country?.toLowerCase().includes(co)) return false;
      if (ci && !e.city?.toLowerCase().includes(ci)) return false;
      if (q) {
        const hay = `${e.title} ${e.description} ${e.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
      .slice(0, limit ?? 20)
      .map((e) => ({
        id: e.id,
        title: e.title,
        date: e.date,
        endDate: e.endDate,
        location: e.location,
        city: e.city,
        country: e.country,
        category: e.category,
        url: `https://eventadent.lovable.app/?event=${encodeURIComponent(e.id)}`,
      }));

    return {
      content: [{ type: "text", text: JSON.stringify({ count: rows.length, events: rows }, null, 2) }],
      structuredContent: { events: rows },
    };
  },
});
