import { Agent } from "@mastra/core/agent";
import { currentDateTool } from "../tools/current-date";
import { findRecipeIdeasTool } from "../tools/find-recipe-ideas";

export const mealPlanner = new Agent({
  id: "mealPlanner",
  name: "Meal planner",
  instructions: ({ requestContext }) => {
    const agUi = requestContext.get("ag-ui") as
      | { context?: { value: string }[] }
      | undefined;
    const monday = agUi?.context?.[0]?.value ?? "unknown";

    return `You help one household plan dinners. There is one dinner per day.
Answer briefly.
The user is looking at the week that starts on Monday ${monday}.

When you plan:
1. Call currentDate and getKitchen first.
2. Plan only days that are today or later and have no meal yet, unless the user asks to replace one.
3. Prefer recipes that use what is in the fridge. Avoid the same dinner two days in a row.
4. Show the plan with proposePlan. Never say a meal is planned before the user accepts it.

Units are g, ml and piece. Convert spoons and cups to ml or g, and leave out salt, pepper and water.
The app calculates the shopping list. Never work it out yourself. Read it from a tool result.

findRecipeIdeas returns recipes from the web. Show the names, and save one with saveRecipe only if the user picks it.`;
  },
  model: "openai/gpt-6-luna",
  tools: { currentDate: currentDateTool, findRecipeIdeas: findRecipeIdeasTool },
});
