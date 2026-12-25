import { RunAgentInput } from "@ag-ui/client";
import { MastraAgent } from "@ag-ui/mastra";
import { registerApiRoute } from "@mastra/core/server";
import { streamSSE } from "hono/streaming";

export const agUiRoute = registerApiRoute("/ag-ui/:agentId", {
  method: "POST",
  handler: async (c) => {
    const agentId = c.req.param("agentId") ?? "";
    const input = (await c.req.json()) as RunAgentInput;

    const agent = new MastraAgent({
      agentId,
      agent: c.get("mastra").getAgent(agentId),
      resourceId: input.threadId,
      threadId: input.threadId,
      initialMessages: input.messages,
      requestContext: c.get("requestContext"),
    });

    return streamSSE(
      c as unknown as Parameters<typeof streamSSE>[0],
      async (sse) => {
        await agent.runAgent(input, {
          onEvent: ({ event }) => {
            void sse.writeSSE({ data: JSON.stringify(event) });
          },
        });
      },
    );
  },
});
