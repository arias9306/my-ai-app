import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TripStore } from './trip-store';

@Component({
  selector: 'app-trip-form',
  imports: [CurrencyPipe],
  template: `
    <div class="fields">
      <label
        >Destination
        <input
          class="control"
          [value]="store.trip().destination"
          (change)="setText('destination', $event)"
        />
      </label>
      <label
        >First day
        <input
          class="control"
          type="date"
          [value]="store.trip().startDate"
          (change)="setText('startDate', $event)"
        />
      </label>
      <label
        >Days
        <input
          class="control"
          type="number"
          min="1"
          max="14"
          [value]="store.trip().days"
          (change)="setNumber('days', $event)"
        />
      </label>
      <label
        >Budget
        <input
          class="control"
          type="number"
          min="0"
          [value]="store.trip().budget"
          (change)="setNumber('budget', $event)"
        />
      </label>
      <button type="button" class="btn" [disabled]="!store.canUndo()" (click)="store.undo()">
        Undo
      </button>
    </div>

    <progress
      aria-label="Budget used"
      [class.over]="store.remaining() < 0"
      [value]="store.total()"
      [max]="store.trip().budget || 1"
    ></progress>
    <p [class.over]="store.remaining() < 0">
      <strong>{{ store.total() | currency: 'EUR' }}</strong> planned,
      <strong>{{ store.remaining() | currency: 'EUR' }}</strong> left
    </p>
  `,
  styles: `
    .fields {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
      align-items: end;
      gap: 0.75rem;
    }
    label {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.35rem;
      font-size: 0.8rem;
      color: var(--muted-foreground);
    }
    .control {
      color: var(--foreground);
    }
    progress {
      appearance: none;
      display: block;
      width: 100%;
      height: 0.5rem;
      margin: 1.25rem 0 0.6rem;
      border: 0;
      border-radius: 1rem;
      overflow: hidden;
      background: var(--muted);
      color: var(--primary);
    }
    progress::-webkit-progress-bar {
      background: var(--muted);
    }
    progress::-webkit-progress-value {
      background: currentColor;
    }
    progress::-moz-progress-bar {
      background: currentColor;
    }
    p {
      margin: 0;
      font-size: 0.9rem;
      font-variant-numeric: tabular-nums;
    }
    .over {
      color: var(--destructive);
    }
  `,
})
export class TripForm {
  protected readonly store = inject(TripStore);

  protected setText(field: 'destination' | 'startDate', event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();
    if (value) {
      this.store.updateTrip({ [field]: value });
    }
    input.value = this.store.trip()[field]; // puts the old value back if the new one was empty
  }

  protected setNumber(field: 'days' | 'budget', event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.value && input.validity.valid) {
      this.store.updateTrip({ [field]: input.valueAsNumber });
    }
    input.value = String(this.store.trip()[field]);
  }
}
