import { Mastra } from "@mastra/core/mastra";
import { assistant } from "./agents/assistant";
import { agUiRoute } from "./routes/ag-ui";

export const mastra = new Mastra({
  agents: { assistant },
  server: {
    port: 4111,
    cors: { origin: "http://localhost:4200" },
    apiRoutes: [agUiRoute],
  },
});
