import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { type Ingredient, UNITS } from './meal';
import { MealStore } from './meal-store';

@Component({
  selector: 'app-recipes-page',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Recipes</h1>

    <form [formGroup]="form" (ngSubmit)="save()">
      <input formControlName="name" placeholder="Recipe name" aria-label="Recipe name" />
      <div formArrayName="ingredients">
        @for (row of form.controls.ingredients.controls; track row) {
          <div class="row" [formGroupName]="$index">
            <input formControlName="name" placeholder="Ingredient" aria-label="Ingredient" />
            <input
              formControlName="quantity"
              type="number"
              min="0"
              step="any"
              aria-label="Quantity"
            />
            <select formControlName="unit" aria-label="Unit">
              @for (unit of units; track unit) {
                <option [value]="unit">{{ unit }}</option>
              }
            </select>
            <button type="button" (click)="removeRow($index)" aria-label="Remove ingredient">
              ×
            </button>
          </div>
        }
      </div>
      <button type="button" (click)="addRow()">Add ingredient</button>
      <button type="submit" [disabled]="form.invalid">Save recipe</button>
    </form>

    @for (recipe of store.recipes(); track recipe.id) {
      <article>
        <h2>{{ recipe.name }}</h2>
        <ul>
          @for (item of recipe.ingredients; track $index) {
            <li>{{ item.quantity }} {{ item.unit }} {{ item.name }}</li>
          }
        </ul>
        <button type="button" (click)="store.removeRecipe(recipe.id)">Delete</button>
      </article>
    } @empty {
      <p>No recipes yet.</p>
    }
  `,
  styles: `
    .row {
      display: flex;
      gap: 0.5rem;
      margin: 0.5rem 0;
    }
    input[type='number'] {
      width: 5rem;
    }
    article {
      border-bottom: 1px solid #ddd;
      padding: 0.5rem 0;
    }
    h2 {
      margin: 0;
      font-size: 1.1rem;
    }
  `,
})
export class RecipesPage {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly store = inject(MealStore);
  protected readonly units = UNITS;

  protected readonly form = this.fb.group({
    name: ['', Validators.required],
    ingredients: this.fb.array([this.createRow()], Validators.required),
  });

  private createRow() {
    return this.fb.group({
      name: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(0.1)]],
      unit: ['piece' as Ingredient['unit']],
    });
  }

  protected addRow(): void {
    this.form.controls.ingredients.push(this.createRow());
  }

  protected removeRow(index: number): void {
    this.form.controls.ingredients.removeAt(index);
  }

  protected save(): void {
    if (this.form.invalid) {
      return;
    }
    const { name, ingredients } = this.form.getRawValue();
    this.store.addRecipe(name, ingredients);
    this.form.controls.ingredients.clear();
    this.addRow();
    this.form.controls.name.reset();
  }
}
