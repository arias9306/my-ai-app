import { createTool } from "@mastra/core/tools";
import { z } from "zod";

export const currentDateTool = createTool({
  id: "currentDate",
  description:
    "Returns today's date and weekday. Call it before answering anything about dates.",
  inputSchema: z.object({}),
  outputSchema: z.object({ date: z.string(), weekday: z.string() }),
  execute: async () => {
    const now = new Date();
    return {
      date: now.toLocaleDateString("en-CA"),
      weekday: now.toLocaleDateString("en-US", { weekday: "long" }),
    };
  },
});
