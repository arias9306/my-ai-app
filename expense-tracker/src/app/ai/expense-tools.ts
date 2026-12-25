import { inject } from '@angular/core';
import { connectAgentContext, registerFrontendTool } from '@copilotkit/angular';
import { z } from 'zod';
import { CATEGORIES } from '../expenses/expense';
import { ExpenseStore } from '../expenses/expense-store';

const monthSchema = z.string().regex(/^\d{4}-\d{2}$/);
const category = z.enum(CATEGORIES);

const newExpense = z.object({
  description: z.string().min(1).describe('Short text, such as "Lunch with Sam"'),
  amount: z.number().positive().describe('Amount in euros'),
  category,
  date: z.iso.date().describe('YYYY-MM-DD'),
});

const budget = z.object({
  category,
  amount: z.number().min(0).describe('Euros per month'),
});

const updateAmount = z.object({
  description: z.string().min(2).describe('Expense description/name.'),
  newAmount: z.number().positive().describe('New amount in euros'),
});

export function registerExpenseTools(): void {
  const store = inject(ExpenseStore);

  // Sent along with every message, so "this month" means the month on screen.
  connectAgentContext(() => ({
    description: 'The month the user is looking at, as YYYY-MM',
    value: store.month(),
  }));

  registerFrontendTool({
    name: 'getExpenses',
    description:
      'Returns all expenses of one month, with their ids. Call it before answering questions about spending and before deleting.',
    parameters: z.object({ month: monthSchema.describe('YYYY-MM') }),
    handler: async ({ month }) => store.forMonth(month),
  });

  registerFrontendTool({
    name: 'addExpense',
    description: 'Adds one expense. Call it once per expense the user mentions.',
    parameters: newExpense,
    handler: async (args) => {
      const checked = newExpense.safeParse(args);
      return checked.success ? store.add(checked.data) : { error: checked.error.message };
    },
  });

  registerFrontendTool({
    name: 'setBudget',
    description: 'Sets the monthly budget of one category.',
    parameters: budget,
    handler: async (args) => {
      const checked = budget.safeParse(args);
      if (!checked.success) {
        return { error: checked.error.message };
      }
      store.setBudget(checked.data.category, checked.data.amount);
      return { ok: true };
    },
  });

  registerFrontendTool({
    name: 'updateAmount',
    description: 'Update the amount of a given expense description.',
    parameters: updateAmount,
    handler: async (args) => {
      const checked = updateAmount.safeParse(args);
      if (!checked.success) {
        return { error: checked.error.message };
      }

      store.update(checked.data.description, checked.data.newAmount);
      return { ok: true };
    },
  });
}
