import { Mastra } from "@mastra/core/mastra";
import { assistant } from "./agents/assistant";
import { agUiRoute } from "./routes/ag-ui";
import { mealPlanner } from "./agents/meal-planner";
import { tripPlanner } from "./agents/trip-planner";

export const mastra = new Mastra({
  agents: { assistant, mealPlanner, tripPlanner },
  server: {
    port: 4111,
    cors: { origin: "http://localhost:4200" },
    apiRoutes: [agUiRoute],
  },
});
