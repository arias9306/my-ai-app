import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MealStore } from './meal-store';

@Component({
  selector: 'app-week-page',
  imports: [DatePipe],
  template: `
    <header>
      <button type="button" (click)="store.changeWeek(-1)" aria-label="Previous week">‹</button>
      <h1>Week of {{ store.monday() | date: 'd MMMM' }}</h1>
      <button type="button" (click)="store.changeWeek(1)" aria-label="Next week">›</button>
    </header>

    @for (day of store.week(); track day.date) {
      <div class="day">
        <span>{{ day.date | date: 'EEE d MMM' }}</span>
        <select (change)="choose(day.date, $event)" [attr.aria-label]="'Dinner on ' + day.date">
          <option value="">Nothing planned</option>
          @for (recipe of store.recipes(); track recipe.id) {
            <option [value]="recipe.id" [selected]="recipe.id === day.recipe?.id">
              {{ recipe.name }}
            </option>
          }
        </select>
        @if (day.cooked) {
          <span>Cooked</span>
        } @else if (day.recipe) {
          <button type="button" (click)="store.markCooked(day.date)">Mark cooked</button>
        }
      </div>
    }

    <h2>Shopping list</h2>
    <ul>
      @for (item of store.shoppingList(); track item.name + item.unit) {
        <li>
          {{ item.quantity }} {{ item.unit }} {{ item.name }}
          <button type="button" (click)="store.addToFridge(item)">Bought</button>
        </li>
      } @empty {
        <li>Nothing to buy.</li>
      }
    </ul>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    h1 {
      margin: 0;
    }
    .day {
      display: grid;
      grid-template-columns: 7rem 1fr 8rem;
      gap: 0.5rem;
      padding: 0.35rem 0;
      align-items: center;
    }
    li {
      padding: 0.25rem 0;
    }
  `,
})
export class WeekPage {
  protected readonly store = inject(MealStore);

  protected choose(date: string, event: Event): void {
    const recipeId = (event.target as HTMLSelectElement).value;
    if (recipeId) {
      this.store.planMeal(date, recipeId);
    } else {
      this.store.clearDay(date);
    }
  }
}
