import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchEventsTool from "./tools/search-events";
import meTool from "./tools/me";
import listDiscoveredJobsTool from "./tools/list-discovered-jobs";

// Build the direct Supabase issuer from the project ref that Vite inlines at
// build time. NEVER derive it from SUPABASE_URL (which may be a proxy host).
const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "eventadent-mcp",
  title: "EventaDent MCP",
  version: "0.1.0",
  instructions:
    "Tools for EventaDent — a dental events discovery platform. Use `search_events` to find dental conferences and workshops worldwide, `list_discovered_jobs` to browse dental job postings, and `me` to verify the signed-in user. All authenticated tools act on behalf of the connected EventaDent user.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [searchEventsTool, meTool, listDiscoveredJobsTool],
});
