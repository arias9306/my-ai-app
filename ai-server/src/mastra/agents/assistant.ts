import { Agent } from "@mastra/core/agent";
import { currentDateTool } from "../tools/current-date";

export const assistant = new Agent({
  id: "assistant",
  name: "Assistant",
  instructions: ({ requestContext }) => {
    const agUi = requestContext.get("ag-ui") as
      | { context?: { value: string }[] }
      | undefined;
    const month = agUi?.context?.[0]?.value ?? "unknown";

    return `You are the assistant inside a personal expense tracker. Amounts are in euros.
Answer briefly.
Call currentDate before using words like "today" or "yesterday".
Never invent expenses or totals. Call getExpenses and work from its result.
If an amount is missing, ask for it.
The user is looking at this month: ${month}.`;
  },
  model: "openai/gpt-6-luna",
  tools: { currentDate: currentDateTool },
});
