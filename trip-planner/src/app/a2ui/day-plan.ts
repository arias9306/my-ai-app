import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { TripStore } from '../trip/trip-store';

@Component({
  selector: 'app-day-plan',
  imports: [CurrencyPipe, DatePipe],
  template: `
    @if (plan(); as plan) {
      <strong>Day {{ plan.day }}</strong>
      <small>{{ plan.date | date: 'EEE d MMM' }} · {{ plan.cost | currency: 'EUR' }}</small>
      <ul>
        @for (stop of plan.stops; track stop.id) {
          <li>{{ stop.part }}: {{ stop.title }}</li>
        } @empty {
          <li>Nothing planned yet</li>
        }
      </ul>
    } @else {
      <p>This trip has no day {{ day() }}.</p>
    }
  `,
  styles: `
    :host {
      display: block;
      flex: 1;
      border: 1px solid var(--border);
      border-radius: 0.75rem;
      background: var(--muted);
      padding: 0.75rem;
    }
    small {
      display: block;
      color: var(--muted-foreground);
    }
    ul {
      margin: 0.5rem 0 0;
      padding: 0;
      list-style: none;
    }
  `,
})
export class DayPlan {
  readonly day = input.required<number>();
  private readonly store = inject(TripStore);
  protected readonly plan = computed(() =>
    this.store.days().find((plan) => plan.day === this.day()),
  );
}
