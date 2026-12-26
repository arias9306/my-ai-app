import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { tripFormat } from "../a2ui/trip-catalog";

const EVENTS = ["planAnswers"];

export const showScreenTool = createTool({
  id: "showScreen",
  description:
    "Shows a screen that you design. Use it for overviews, comparisons and forms. If it returns an error, correct the program and call it again.",
  inputSchema: z.object({
    express: z
      .string()
      .describe("A complete A2UI Express program that defines root"),
  }),
  execute: async ({ express }) => {
    try {
      const parts = tripFormat
        .createParser()
        .parseResponse(express, { wrapped: false });
      const messages = parts.flatMap((part) =>
        part.type === "a2ui" ? part.a2ui : [],
      );
      const [message] = messages;
      if (messages.length !== 1 || !message || !("createSurface" in message)) {
        return { error: "The program must create exactly one screen." };
      }

      const events = JSON.stringify(message).matchAll(
        /"event":\{"name":"([^"]*)"/g,
      );
      const unknown = [...events]
        .map((match) => match[1])
        .filter((name) => !EVENTS.includes(name));
      if (unknown.length > 0) {
        return {
          error: `Unknown event: ${unknown.join(", ")}. Use only: ${EVENTS.join(", ")}`,
        };
      }

      const surfaceId = `screen-${crypto.randomUUID()}`; // every screen needs its own ID
      return {
        a2ui_operations: [
          {
            ...message,
            createSurface: { ...message.createSurface, surfaceId },
          },
        ],
      };
    } catch (error) {
      return {
        error:
          error instanceof Error ? error.message : "This screen is not valid",
      };
    }
  },
});
