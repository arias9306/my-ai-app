import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ExpenseStore } from './expense-store';

@Component({
  selector: 'app-expense-list',
  imports: [CurrencyPipe, DatePipe],
  template: `
    <table>
      <tbody>
        @for (expense of store.monthExpenses(); track expense.id) {
          <tr>
            <td>{{ expense.date | date: 'd MMM' }}</td>
            <td>{{ expense.description }}</td>
            <td>{{ expense.category }}</td>
            <td class="amount">{{ expense.amount | currency: 'EUR' }}</td>
            <td>
              <button type="button" (click)="store.remove(expense.id)">Delete</button>
            </td>
          </tr>
        } @empty {
          <tr>
            <td>No expenses this month.</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    table {
      width: 100%;
      border-collapse: collapse;
    }
    td {
      padding: 0.5rem;
      border-bottom: 1px solid #ddd;
    }
    .amount {
      text-align: right;
    }
  `,
})
export class ExpenseList {
  protected readonly store = inject(ExpenseStore);
}
