import { computed, effect, Service, signal } from '@angular/core';
import { CATEGORIES, Category, Expense, NewExpense, today } from './expense';

type Budgets = Partial<Record<Category, number>>;

function load<T>(key: string, fallback: T): T {
  const saved = localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T) : fallback;
}

function sum(expenses: Expense[]): number {
  const total = expenses.reduce((result, expense) => result + expense.amount, 0);
  return Math.round(total * 100) / 100;
}

@Service()
export class ExpenseStore {
  private readonly _expenses = signal<Expense[]>(load('expenses', []));
  private readonly _budgets = signal<Budgets>(load('budgets', {}));
  private readonly _month = signal(today().slice(0, 7));

  readonly expenses = this._expenses.asReadonly();
  readonly month = this._month.asReadonly();

  readonly monthExpenses = computed(() => this.forMonth(this._month()));
  readonly total = computed(() => sum(this.monthExpenses()));
  readonly summary = computed(() =>
    CATEGORIES.map((category) => ({
      category,
      spent: sum(this.monthExpenses().filter((e) => e.category === category)),
      budget: this._budgets()[category] ?? 0,
    })),
  );

  constructor() {
    effect(() => localStorage.setItem('expenses', JSON.stringify(this._expenses())));
    effect(() => localStorage.setItem('budgets', JSON.stringify(this._budgets())));
  }

  forMonth(month: string): Expense[] {
    return this._expenses()
      .filter((expense) => expense.date.startsWith(month))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  add(expense: NewExpense): Expense {
    const created = { ...expense, id: crypto.randomUUID() };
    this._expenses.update((all) => [...all, created]);
    this._month.set(created.date.slice(0, 7));
    return created;
  }

  update(description: string, newAmount: number): void {
    const expense = this._expenses().find(
      (exp) => exp.description.toLowerCase() === description.toLowerCase(),
    );

    const all = this._expenses().filter(
      (exp) => exp.description.toLowerCase() !== description.toLowerCase(),
    );

    if (!expense) {
      return;
    }

    this._expenses.set([...all, { ...expense, amount: newAmount }]);
  }

  remove(id: string): void {
    this._expenses.update((all) => all.filter((expense) => expense.id !== id));
  }

  setBudget(category: Category, amount: number): void {
    this._budgets.update((all) => ({ ...all, [category]: amount }));
  }

  changeMonth(step: 1 | -1): void {
    const [year, month] = this._month().split('-').map(Number);
    const next = new Date(year, month - 1 + step, 1);
    this._month.set(next.toLocaleDateString('en-CA').slice(0, 7));
  }
}
