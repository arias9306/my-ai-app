import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { type AngularToolCall, registerComponent, type ToolRenderer } from '@copilotkit/angular';
import { z } from 'zod';
import { ExpenseStore } from '../expenses/expense-store';

const spendingCardSchema = z.object({
  headline: z.string().describe('One short sentence with the main finding'),
});
type SpendingCardArgs = z.infer<typeof spendingCardSchema>;

@Component({
  selector: 'app-spending-card',
  imports: [CurrencyPipe],
  template: `
    <article>
      <h3>{{ toolCall().args.headline }}</h3>
      @for (row of rows(); track row.category) {
        <div>
          {{ row.category }} <strong>{{ row.spent | currency: 'EUR' }}</strong>
        </div>
        <div class="bar" [style.width.%]="(row.spent / rows()[0].spent) * 100"></div>
      }
    </article>
  `,
  styles: `
    article {
      border: 1px solid #8888;
      border-radius: 12px;
      padding: 1rem;
      margin: 0.5rem 0;
    }
    h3 {
      margin: 0 0 0.5rem;
    }
    .bar {
      height: 0.5rem;
      border-radius: 4px;
      background: #2f6fed;
      margin-bottom: 0.5rem;
    }
  `,
})
export class SpendingCard implements ToolRenderer<SpendingCardArgs> {
  readonly toolCall = input.required<AngularToolCall<SpendingCardArgs>>();
  private readonly store = inject(ExpenseStore);

  protected readonly rows = computed(() =>
    this.store
      .summary()
      .filter((row) => row.spent > 0)
      .sort((a, b) => b.spent - a.spent),
  );
}

export function registerSpendingCard(): void {
  registerComponent({
    name: 'spendingCard',
    description:
      'Shows a chart of spending per category for the month on screen. Use it when the user asks where their money goes. Call getExpenses first.',
    parameters: spendingCardSchema,
    component: SpendingCard,
    followUp: false, // the card is the answer, so the agent is not called again
  });
}
