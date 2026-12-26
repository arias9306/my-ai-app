import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { type Part, PARTS, type Stop } from './trip';
import { TripStore } from './trip-store';

@Component({
  selector: 'app-itinerary',
  imports: [CurrencyPipe, DatePipe],
  template: `
    @for (day of store.days(); track day.day) {
      <section [id]="'day-' + day.day">
        <h2>
          Day {{ day.day }}
          <small>{{ day.date | date: 'EEE d MMM' }} · {{ day.cost | currency: 'EUR' }}</small>
        </h2>
        @for (stop of day.stops; track stop.id) {
          <div class="stop">
            <strong>{{ stop.title }}</strong>
            <span>{{ stop.cost | currency: 'EUR' }}</span>
            <select (change)="moveToDay(stop, $event)" [attr.aria-label]="'Day for ' + stop.title">
              @for (option of store.days(); track option.day) {
                <option [value]="option.day" [selected]="option.day === stop.day">
                  Day {{ option.day }}
                </option>
              }
            </select>
            <select
              (change)="moveToPart(stop, $event)"
              [attr.aria-label]="'Part of day for ' + stop.title"
            >
              @for (part of parts; track part) {
                <option [value]="part" [selected]="part === stop.part">{{ part }}</option>
              }
            </select>
            <button type="button" (click)="store.removeStop(stop.id)">Delete</button>
          </div>
        } @empty {
          <p>Nothing planned yet.</p>
        }
      </section>
    }
  `,
  styles: `
    section {
      margin-bottom: 1.5rem;
    }
    h2 {
      margin: 0;
      font-size: 1.1rem;
    }
    small {
      font-weight: 400;
      color: #666;
    }
    .stop {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0;
      border-bottom: 1px solid #ddd;
    }
    .stop strong {
      flex: 1 1 10rem;
    }
    p {
      color: #666;
    }
  `,
})
export class Itinerary {
  protected readonly store = inject(TripStore);
  protected readonly parts = PARTS;

  protected moveToDay(stop: Stop, event: Event): void {
    const day = Number((event.target as HTMLSelectElement).value);
    this.store.moveStops([{ id: stop.id, day, part: stop.part }]);
  }

  protected moveToPart(stop: Stop, event: Event): void {
    const part = (event.target as HTMLSelectElement).value as Part;
    this.store.moveStops([{ id: stop.id, day: stop.day, part }]);
  }
}
