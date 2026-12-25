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
        <input [value]="store.trip().destination" (change)="setText('destination', $event)" />
      </label>
      <label
        >First day
        <input
          type="date"
          [value]="store.trip().startDate"
          (change)="setText('startDate', $event)"
        />
      </label>
      <label
        >Days
        <input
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
          type="number"
          min="0"
          [value]="store.trip().budget"
          (change)="setNumber('budget', $event)"
        />
      </label>
      <button type="button" [disabled]="!store.canUndo()" (click)="store.undo()">Undo</button>
    </div>

    <progress [value]="store.total()" [max]="store.trip().budget || 1"></progress>
    <p [class.over]="store.remaining() < 0">
      {{ store.total() | currency: 'EUR' }} planned, {{ store.remaining() | currency: 'EUR' }} left
    </p>
  `,
  styles: `
    .fields {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 0.75rem;
    }
    label {
      display: grid;
      gap: 0.25rem;
      font-size: 0.85rem;
    }
    input[type='number'] {
      width: 5rem;
    }
    progress {
      width: 100%;
      margin-top: 1rem;
    }
    p {
      margin: 0;
    }
    .over {
      color: #c0392b;
      font-weight: 600;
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
