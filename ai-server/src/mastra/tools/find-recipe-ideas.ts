import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const API = "https://www.themealdb.com/api/json/v1/1";

type Meal = Record<string, string | null>;

async function fetchMeals(path: string): Promise<Meal[]> {
  const response = await fetch(`${API}/${path}`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`TheMealDB answered with status ${response.status}`);
  }
  const body = (await response.json()) as { meals: Meal[] | null };
  return Array.isArray(body.meals) ? body.meals : [];
}

/** TheMealDB numbers its ingredients: strIngredient1 to strIngredient20. */
function readIngredients(meal: Meal): string[] {
  return Array.from({ length: 20 }, (_, index) => {
    const name = meal[`strIngredient${index + 1}`]?.trim();
    const measure = meal[`strMeasure${index + 1}`]?.trim() ?? "";
    return name ? `${measure} ${name}`.trim() : "";
  }).filter(Boolean);
}

export const findRecipeIdeasTool = createTool({
  id: "findRecipeIdeas",
  description:
    "Finds up to 3 new recipes on the web that use one main ingredient. Use it only when the user wants recipes they have not saved yet.",
  inputSchema: z.object({
    ingredient: z
      .string()
      .describe('One ingredient in English, such as "chicken breast"'),
  }),
  outputSchema: z.object({
    recipes: z.array(
      z.object({ name: z.string(), ingredients: z.array(z.string()) }),
    ),
  }),
  execute: async ({ ingredient }) => {
    const query = encodeURIComponent(ingredient.trim().replaceAll(" ", "_"));
    const matches = await fetchMeals(`filter.php?i=${query}`);
    const details = await Promise.all(
      matches
        .slice(0, 3)
        .map((match) => fetchMeals(`lookup.php?i=${match["idMeal"]}`)),
    );
    return {
      recipes: details.flat().map((meal) => ({
        name: meal["strMeal"] ?? "Unnamed",
        ingredients: readIngredients(meal),
      })),
    };
  },
});
