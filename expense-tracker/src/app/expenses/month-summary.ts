import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import type { Category } from './expense';
import { ExpenseStore } from './expense-store';

@Component({
  selector: 'app-month-summary',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <header>
      <button type="button" (click)="store.changeMonth(-1)" aria-label="Previous month">‹</button>
      <h2>{{ store.month() + '-01' | date: 'MMMM y' }}</h2>
      <button type="button" (click)="store.changeMonth(1)" aria-label="Next month">›</button>
      <strong>{{ store.total() | currency: 'EUR' }}</strong>
    </header>

    @for (row of store.summary(); track row.category) {
      <div class="row" [class.over]="row.budget > 0 && row.spent > row.budget">
        <span>{{ row.category }}</span>
        <progress [value]="row.budget ? row.spent : 0" [max]="row.budget || 1"></progress>
        <span>{{ row.spent | currency: 'EUR' }}</span>
        <input
          type="number"
          min="0"
          [value]="row.budget"
          (change)="setBudget(row.category, $event)"
          [attr.aria-label]="'Budget for ' + row.category"
        />
      </div>
    }
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    header strong {
      margin-left: auto;
      font-size: 1.5rem;
    }
    .row {
      display: grid;
      grid-template-columns: 6rem 1fr 6rem 5rem;
      gap: 0.5rem;
      padding: 0.25rem 0;
    }
    .over {
      color: #c0392b;
      font-weight: 600;
    }
    progress {
      width: 100%;
    }
  `,
})
export class MonthSummary {
  protected readonly store = inject(ExpenseStore);

  protected setBudget(category: Category, event: Event): void {
    const amount = (event.target as HTMLInputElement).valueAsNumber;
    this.store.setBudget(category, Number.isNaN(amount) ? 0 : Math.max(0, amount));
  }
}
