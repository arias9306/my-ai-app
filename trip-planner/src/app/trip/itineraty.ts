import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { type Part, PARTS, type Stop } from './trip';
import { TripStore } from './trip-store';

@Component({
  selector: 'app-itinerary',
  imports: [CurrencyPipe, DatePipe],
  template: `
    @for (day of store.days(); track day.day) {
      <section class="card" [id]="'day-' + day.day">
        <h2>
          Day {{ day.day }}
          <small>{{ day.date | date: 'EEE d MMM' }} · {{ day.cost | currency: 'EUR' }}</small>
        </h2>
        @for (stop of day.stops; track stop.id) {
          <div class="stop" [attr.data-part]="stop.part">
            <strong>{{ stop.title }}</strong>
            <span>{{ stop.cost | currency: 'EUR' }}</span>
            <select
              class="control"
              (change)="moveToDay(stop, $event)"
              [attr.aria-label]="'Day for ' + stop.title"
            >
              @for (option of store.days(); track option.day) {
                <option [value]="option.day" [selected]="option.day === stop.day">
                  Day {{ option.day }}
                </option>
              }
            </select>
            <select
              class="control"
              (change)="moveToPart(stop, $event)"
              [attr.aria-label]="'Part of day for ' + stop.title"
            >
              @for (part of parts; track part) {
                <option [value]="part" [selected]="part === stop.part">{{ part }}</option>
              }
            </select>
            <button
              type="button"
              class="btn"
              [attr.aria-label]="'Delete ' + stop.title"
              (click)="store.removeStop(stop.id)"
            >
              Delete
            </button>
          </div>
        } @empty {
          <p>Nothing planned yet.</p>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
    }
    section {
      scroll-margin-top: 1rem;
    }
    h2 {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
      margin: 0 0 0.5rem;
      font-size: 1.15rem;
      letter-spacing: -0.01em;
    }
    small {
      font-size: 0.85rem;
      font-weight: 400;
      letter-spacing: 0;
      color: var(--muted-foreground);
    }
    .stop {
      --part: light-dark(oklch(0.75 0.15 75), oklch(0.83 0.14 80));
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      padding: 0.6rem 0;
      border-top: 1px solid var(--border);
    }
    .stop[data-part='Afternoon'] {
      --part: light-dark(oklch(0.65 0.18 40), oklch(0.74 0.15 40));
    }
    .stop[data-part='Evening'] {
      --part: light-dark(oklch(0.5 0.13 275), oklch(0.72 0.12 280));
    }
    .stop:last-child {
      padding-bottom: 0;
    }
    .stop::before {
      content: '';
      width: 0.6rem;
      height: 0.6rem;
      border-radius: 50%;
      background: var(--part);
    }
    .stop strong {
      flex: 1 1 10rem;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    .stop span {
      margin-right: 0.5rem;
      font-variant-numeric: tabular-nums;
    }
    .stop .control {
      width: auto;
    }
    p {
      margin: 0;
      color: var(--muted-foreground);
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
