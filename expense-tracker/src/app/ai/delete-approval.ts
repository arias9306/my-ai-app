import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import {
  type HumanInTheLoopToolCall,
  type HumanInTheLoopToolRenderer,
  registerHumanInTheLoop,
} from '@copilotkit/angular';
import { z } from 'zod';
import { ExpenseStore } from '../expenses/expense-store';

const deleteSchema = z.object({
  id: z.string().describe('The id of the expense, from getExpenses'),
});
type DeleteArgs = z.infer<typeof deleteSchema>;

@Component({
  selector: 'app-delete-approval',
  imports: [CurrencyPipe],
  template: `
    <article>
      @if (toolCall().status === 'complete') {
        <p>Answered.</p>
      } @else if (expense(); as item) {
        <p>Delete “{{ item.description }}” ({{ item.amount | currency: 'EUR' }})?</p>
        <button type="button" (click)="answer(true)">Delete</button>
        <button type="button" (click)="answer(false)">Keep</button>
      } @else if (toolCall().status === 'executing') {
        <p>That expense no longer exists.</p>
        <button type="button" (click)="answer(false)">OK</button>
      }
    </article>
  `,
  styles: `
    article {
      border: 1px solid #c0392b;
      border-radius: 12px;
      padding: 1rem;
      margin: 0.5rem 0;
    }
    button {
      margin-right: 0.5rem;
      padding: 0.25rem 0.75rem;
      border: 1px solid #8888;
      border-radius: 6px;
    }
  `,
})
export class DeleteApproval implements HumanInTheLoopToolRenderer<DeleteArgs> {
  readonly toolCall = input.required<HumanInTheLoopToolCall<DeleteArgs>>();
  private readonly store = inject(ExpenseStore);

  protected readonly expense = computed(() =>
    this.store.expenses().find((expense) => expense.id === this.toolCall().args.id),
  );

  protected answer(approved: boolean): void {
    const call = this.toolCall();
    const expense = this.expense();
    if (call.status !== 'executing') {
      return;
    }
    if (approved && expense) {
      this.store.remove(expense.id);
    }
    call.respond({ deleted: approved && !!expense });
  }
}

export function registerDeleteApproval(): void {
  registerHumanInTheLoop({
    name: 'deleteExpense',
    description:
      'Asks the user to confirm deleting one expense, and deletes it if they agree. Call getExpenses first to find the id.',
    parameters: deleteSchema,
    component: DeleteApproval,
  });
}
