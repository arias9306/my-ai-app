import { Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { type Part, PARTS } from './trip';
import { TripStore } from './trip-store';

@Component({
  selector: 'app-stop-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="save()">
      <label class="title"
        >Stop
        <input class="control" formControlName="title" placeholder="Where to?" />
      </label>
      <label
        >Day
        <select class="control" formControlName="day">
          @for (day of store.days(); track day.day) {
            <option [ngValue]="day.day">Day {{ day.day }}</option>
          }
        </select>
      </label>
      <label
        >Part of the day
        <select class="control" formControlName="part">
          @for (part of parts; track part) {
            <option [value]="part">{{ part }}</option>
          }
        </select>
      </label>
      <label
        >Cost
        <input class="control" formControlName="cost" type="number" min="0" step="0.01" />
      </label>
      <button type="submit" class="btn btn-primary">Add stop</button>
    </form>
  `,
  styles: `
    form {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 0.75rem;
    }
    label {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      flex: 1 1 7rem;
      gap: 0.35rem;
      font-size: 0.8rem;
      color: var(--muted-foreground);
    }
    .title {
      flex: 3 1 14rem;
    }
    .control {
      color: var(--foreground);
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
