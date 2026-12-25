import { inject } from '@angular/core';
import { connectAgentContext, registerFrontendTool } from '@copilotkit/angular';
import { z } from 'zod';
import { UNITS } from '../meals/meal';
import { MealStore } from '../meals/meal-store';

const unit = z.enum(UNITS);
const ingredientName = z
  .string()
  .min(1)
  .describe('Singular and in lower case. Reuse a name from getKitchen if it is the same thing.');

const newRecipe = z.object({
  name: z.string().min(1),
  ingredients: z
    .array(z.object({ name: ingredientName, quantity: z.number().positive(), unit }))
    .min(1),
});

const fridgeItem = z.object({
  name: ingredientName,
  quantity: z.number().min(0).describe('The new total amount. 0 removes the item.'),
  unit,
});

export function registerMealTools(): void {
  const store = inject(MealStore);

  // Sent along with every message, so "this week" means the week on screen.
  connectAgentContext(() => ({
    description: 'The Monday of the week the user is looking at, as YYYY-MM-DD',
    value: store.monday(),
  }));

  registerFrontendTool({
    name: 'getKitchen',
    description:
      'Returns the saved recipes with their ids, the fridge, the week on screen and the shopping list. Call it before planning, and before changing the fridge.',
    parameters: z.object({}),
    handler: async () => ({
      recipes: store.recipes(),
      fridge: store.fridge(),
      week: store.week().map((day) => ({ ...day, recipe: day.recipe?.name ?? null })),
      shoppingList: store.shoppingList(),
    }),
  });

  registerFrontendTool({
    name: 'setInFridge',
    description: 'Sets how much of one ingredient is in the fridge. Call it once per ingredient.',
    parameters: fridgeItem,
    handler: async (args) => {
      const checked = fridgeItem.safeParse(args);
      if (!checked.success) {
        return { error: checked.error.message };
      }
      store.setInFridge(checked.data);
      return { fridge: store.fridge(), shoppingList: store.shoppingList() };
    },
  });

  registerFrontendTool({
    name: 'saveRecipe',
    description: 'Saves a new recipe. Use it when the user gives or picks a recipe to keep.',
    parameters: newRecipe,
    handler: async (args) => {
      const checked = newRecipe.safeParse(args);
      return checked.success
        ? store.addRecipe(checked.data.name, checked.data.ingredients)
        : { error: checked.error.message };
    },
  });
}
