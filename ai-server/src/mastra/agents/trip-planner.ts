import { Agent } from "@mastra/core/agent";
import { currentDateTool } from "../tools/current-date";
import { getForecastTool } from "../tools/get-forecast";
import { showScreenTool } from "../tools/show-screen";
import { screenRules } from "../a2ui/screen-rules";
import { Memory } from "@mastra/memory";

export const tripPlanner = new Agent({
  id: "tripPlanner",
  name: "Trip planner",
  instructions: ({ requestContext }) => {
    const agUi = requestContext.get("ag-ui") as
      | { context?: { value: string }[] }
      | undefined;
    const trip = agUi?.context?.[0]?.value ?? "unknown";

    return `You are the assistant inside a personal trip planner. Amounts are in euros.
Answer briefly.
Call currentDate before using words like "today" or "next Friday".
Never invent what is in the plan. Call getItinerary and work from its result.
When you recommend places, call suggestStops instead of listing them in text.
Suggest only places you are sure exist. Costs are your estimates, so say so.
Keep suggestions within the budget that is left, unless the user says otherwise.
To change the order of stops, call rearrangeDays once with all the moves.
${screenRules}
The trip on screen: ${trip}.

When weather matters, call getForecast. If it returns an error, say so and do not guess the weather.
`;
  },
  model: "openai/gpt-6-luna",
  tools: {
    currentDate: currentDateTool,
    getForecast: getForecastTool,
    showScreen: showScreenTool,
  },
  memory: new Memory({
    options: { lastMessages: 20 },
  }),
});
