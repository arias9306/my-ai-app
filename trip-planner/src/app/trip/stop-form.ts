import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { type Part, PARTS } from './trip';
import { TripStore } from './trip-store';

@Component({
  selector: 'app-stop-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <input formControlName="title" placeholder="Where to?" aria-label="Stop" />
      <select formControlName="day" aria-label="Day">
        @for (day of store.days(); track day.day) {
          <option [ngValue]="day.day">Day {{ day.day }}</option>
        }
      </select>
      <select formControlName="part" aria-label="Part of the day">
        @for (part of parts; track part) {
          <option [value]="part">{{ part }}</option>
        }
      </select>
      <input formControlName="cost" type="number" min="0" step="0.01" aria-label="Cost" />
      <button type="submit">Add stop</button>
    </form>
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
  `,
})
export class StopForm {
  protected readonly store = inject(TripStore);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly parts = PARTS;
  protected readonly form = this.fb.group({
    title: ['', Validators.required],
    day: 1,
    part: 'Morning' as Part,
    cost: [0, [Validators.required, Validators.min(0)]],
  });

  protected save(): void {
    if (this.form.invalid) {
      return;
    }
    const stop = this.form.getRawValue();
    // The trip may have become shorter since this day was picked.
    this.store.addStops([{ ...stop, day: Math.min(stop.day, this.store.trip().days) }]);
    this.form.controls.title.reset();
    this.form.controls.cost.reset();
  }
}
