export const CATEGORIES = ['Groceries', 'Eating out', 'Transport', 'Home', 'Fun', 'Other'] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string; // YYYY-MM-DD
}

export type NewExpense = Omit<Expense, 'id'>;

export function today(): string {
  return new Date().toLocaleDateString('en-CA');
}
