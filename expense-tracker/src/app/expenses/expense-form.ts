import { Component, inject, signal } from '@angular/core';
import { CATEGORIES, NewExpense, today } from './expense';
import { ExpenseStore } from './expense-store';
import { form, FormField, FormRoot, min, required } from '@angular/forms/signals';

@Component({
  selector: 'app-expense-form',
  imports: [FormRoot, FormField],
  template: `
    <form [formRoot]="form">
      <input [formField]="form.description" placeholder="What was it?" aria-label="Description" />
      <input [formField]="form.amount" type="number" step="0.01" aria-label="Amount" />
      <select [formField]="form.category" aria-label="Category">
        @for (category of categories; track category) {
          <option [value]="category">{{ category }}</option>
        }
      </select>
      <input [formField]="form.date" type="date" aria-label="Date" />
      <button (click)="save()">Add</button>
    </form>
  `,
  styles: `
    form {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    input[type='number'] {
      width: 6rem;
    }
  `,
})
export class ExpenseForm {
  private readonly store = inject(ExpenseStore);
  private readonly model = signal<NewExpense>({
    description: '',
    amount: 0,
    category: 'Groceries',
    date: today(),
  });

  protected readonly categories = CATEGORIES;
  protected readonly form = form(this.model, (f) => {
    required(f.description);
    required(f.amount);
    min(f.amount, 0.01);
    required(f.category);
    required(f.date);
  });

  protected save(): void {
    if (this.form().invalid()) {
      return;
    }
    this.store.add(this.form().value());
    this.form().reset();
  }
}
