import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";

export default defineTool({
  name: "me",
  title: "Who am I",
  description:
    "Return the signed-in EventaDent user's basic profile (id, email) as seen by the MCP server. Useful to verify the OAuth connection is working.",
  inputSchema: {},
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: (_input, ctx: ToolContext) => {
    if (!ctx.isAuthenticated()) {
      return {
        content: [{ type: "text", text: "Not authenticated." }],
        isError: true,
      };
    }
    const profile = {
      user_id: ctx.getUserId(),
      email: ctx.getUserEmail(),
      client_id: ctx.getClientId(),
    };
    return {
      content: [{ type: "text", text: JSON.stringify(profile, null, 2) }],
      structuredContent: profile,
    };
  },
});
