import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { type Ingredient, UNITS } from './meal';
import { MealStore } from './meal-store';

@Component({
  selector: 'app-fridge-page',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Fridge</h1>

    <form [formGroup]="form" (ngSubmit)="add()">
      <input formControlName="name" placeholder="What do you have?" aria-label="Ingredient" />
      <input formControlName="quantity" type="number" min="0" step="any" aria-label="Quantity" />
      <select formControlName="unit" aria-label="Unit">
        @for (unit of units; track unit) {
          <option [value]="unit">{{ unit }}</option>
        }
      </select>
      <button type="submit" [disabled]="form.invalid">Add</button>
    </form>

    <ul>
      @for (item of store.fridge(); track item.name + item.unit) {
        <li>
          {{ item.quantity }} {{ item.unit }} {{ item.name }}
          <button type="button" (click)="store.setInFridge({ ...item, quantity: 0 })">
            Remove
          </button>
        </li>
      } @empty {
        <li>The fridge is empty.</li>
      }
    </ul>
  `,
  styles: `
    form {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    input[type='number'] {
      width: 5rem;
    }
    li {
      padding: 0.25rem 0;
    }
  `,
})
export class FridgePage {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly store = inject(MealStore);
  protected readonly units = UNITS;

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    quantity: [1, [Validators.required, Validators.min(0.1)]],
    unit: ['piece' as Ingredient['unit']],
  });

  protected add(): void {
    if (this.form.invalid) {
      return;
    }
    this.store.addToFridge(this.form.getRawValue());
    this.form.reset();
  }
}
