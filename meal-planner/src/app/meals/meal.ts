export const UNITS = ['g', 'ml', 'piece'] as const;

export interface Ingredient {
  name: string;
  quantity: number;
  unit: (typeof UNITS)[number];
}

export interface Recipe {
  id: string;
  name: string;
  ingredients: Ingredient[];
}

export interface PlannedMeal {
  recipeId: string;
  cooked: boolean;
}

/** One dinner per day. The key is the date, as YYYY-MM-DD. */
export type Plan = Record<string, PlannedMeal>;

export function toDateKey(date: Date): string {
  return date.toLocaleDateString('en-CA');
}

export function addDays(dateKey: string, days: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  return toDateKey(new Date(year, month - 1, day + days));
}

export function mondayOf(dateKey: string): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const weekday = new Date(year, month - 1, day).getDay(); // 0 is Sunday
  return addDays(dateKey, -((weekday + 6) % 7));
}

/** Adds up ingredients that have the same name and unit. */
export function combine(ingredients: Ingredient[]): Ingredient[] {
  const totals = new Map<string, Ingredient>();
  for (const item of ingredients) {
    const name = item.name.trim().toLowerCase();
    const key = `${name}|${item.unit}`;
    const quantity = (totals.get(key)?.quantity ?? 0) + item.quantity;
    totals.set(key, { name, unit: item.unit, quantity });
  }
  return [...totals.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** What is left of `needed` after taking away `available`. */
export function subtract(needed: Ingredient[], available: Ingredient[]): Ingredient[] {
  const minus = available.map((item) => ({ ...item, quantity: -item.quantity }));
  return combine([...needed, ...minus]).filter((item) => item.quantity > 0);
}
