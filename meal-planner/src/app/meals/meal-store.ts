import { computed, effect, Injectable, signal } from '@angular/core';
import {
  addDays,
  combine,
  type Ingredient,
  mondayOf,
  type Plan,
  type Recipe,
  subtract,
  toDateKey,
} from './meal';
import { STARTER_RECIPES } from './starter-recipes';

function load<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T) : fallback;
}

@Injectable({ providedIn: 'root' })
export class MealStore {
  private readonly _recipes = signal<Recipe[]>(load('meals.recipes', STARTER_RECIPES));
  private readonly _fridge = signal<Ingredient[]>(load('meals.fridge', []));
  private readonly _plan = signal<Plan>(load('meals.plan', {}));
  private readonly _monday = signal(mondayOf(toDateKey(new Date())));

  readonly recipes = this._recipes.asReadonly();
  readonly fridge = this._fridge.asReadonly();
  readonly monday = this._monday.asReadonly();

  /** The seven days on screen, each with its meal, if there is one. */
  readonly week = computed(() =>
    [0, 1, 2, 3, 4, 5, 6].map((offset) => {
      const date = addDays(this._monday(), offset);
      const meal = this._plan()[date];
      return { date, cooked: meal?.cooked ?? false, recipe: this.findRecipe(meal?.recipeId) };
    }),
  );

  readonly shoppingList = computed(() => this.shoppingListFor(this._plan()));

  constructor() {
    effect(() => localStorage.setItem('meals.recipes', JSON.stringify(this._recipes())));
    effect(() => localStorage.setItem('meals.fridge', JSON.stringify(this._fridge())));
    effect(() => localStorage.setItem('meals.plan', JSON.stringify(this._plan())));
  }

  findRecipe(id: string | undefined): Recipe | undefined {
    return this._recipes().find((recipe) => recipe.id === id);
  }

  addRecipe(name: string, ingredients: Ingredient[]): Recipe {
    const recipe = { id: crypto.randomUUID(), name, ingredients: combine(ingredients) };
    this._recipes.update((all) => [...all, recipe]);
    return recipe;
  }

  removeRecipe(id: string): void {
    this._recipes.update((all) => all.filter((recipe) => recipe.id !== id));
    this._plan.update((plan) =>
      Object.fromEntries(Object.entries(plan).filter(([, meal]) => meal.recipeId !== id)),
    );
  }

  addToFridge(item: Ingredient): void {
    this._fridge.update((all) => combine([...all, item]));
  }

  /** Sets the exact amount in the fridge. Zero removes the item. */
  setInFridge(item: Ingredient): void {
    this._fridge.update((all) => {
      const others = subtract(all, [{ ...item, quantity: Infinity }]);
      return item.quantity > 0 ? combine([...others, item]) : others;
    });
  }

  planMeal(date: string, recipeId: string): void {
    this._plan.update((plan) => ({ ...plan, [date]: { recipeId, cooked: false } }));
  }

  clearDay(date: string): void {
    this._plan.update(({ [date]: _, ...rest }) => rest);
  }

  /** Marks the meal as cooked and takes its ingredients out of the fridge. */
  markCooked(date: string): void {
    const meal = this._plan()[date];
    const recipe = this.findRecipe(meal?.recipeId);
    if (!recipe || meal.cooked) {
      return;
    }
    this._fridge.update((all) => subtract(all, recipe.ingredients));
    this._plan.update((plan) => ({ ...plan, [date]: { ...meal, cooked: true } }));
  }

  changeWeek(step: 1 | -1): void {
    this._monday.update((monday) => addDays(monday, step * 7));
  }

  /** What to buy for all meals from today on that are not cooked yet. */
  private shoppingListFor(plan: Plan): Ingredient[] {
    const today = toDateKey(new Date());
    const needed = Object.entries(plan)
      .filter(([date, meal]) => date >= today && !meal.cooked)
      .flatMap(([, meal]) => this.findRecipe(meal.recipeId)?.ingredients ?? []);
    return subtract(needed, this._fridge());
  }

  recipeOn(date: string): Recipe | undefined {
    return this.findRecipe(this._plan()[date]?.recipeId);
  }

  /** The shopping list as it would be with these extra meals. Changes nothing. */
  previewShoppingList(meals: { date: string; recipeId: string }[]): Ingredient[] {
    const extra = meals.map(({ date, recipeId }) => [date, { recipeId, cooked: false }]);
    return this.shoppingListFor({ ...this._plan(), ...Object.fromEntries(extra) });
  }
}
