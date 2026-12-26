import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  type HumanInTheLoopToolCall,
  type HumanInTheLoopToolRenderer,
  registerHumanInTheLoop,
} from '@copilotkit/angular';
import { z } from 'zod';
import { PARTS } from '../trip/trip';
import { TripStore } from '../trip/trip-store';

const suggestStopsSchema = z.object({
  stops: z
    .array(
      z.object({
        title: z.string().min(1).describe('A real place or activity, such as "Belém Tower"'),
        day: z.number().int().min(1).describe('Day number, where 1 is the first day'),
        part: z.enum(PARTS),
        cost: z.number().min(0).describe('Estimated cost in euros for one person, 0 if free'),
      }),
    )
    .min(1)
    .max(8),
});
type SuggestStopsArgs = z.infer<typeof suggestStopsSchema>;

@Component({
  selector: 'app-suggest-stops',
  imports: [CurrencyPipe],
  template: `
    <article class="card">
      @switch (toolCall().status) {
        @case ('in-progress') {
          <p>Choosing stops…</p>
        }
        @case ('complete') {
          <p>Suggestions answered.</p>
        }
        @case ('executing') {
          @if (problem(); as text) {
            <p>These suggestions do not fit the trip.</p>
            <button type="button" class="btn" (click)="toolCall().respond({ error: text })">
              Ask for new ones
            </button>
          } @else {
            @for (stop of stops(); track $index) {
              <label>
                <input
                  type="checkbox"
                  [checked]="!skipped().has($index)"
                  (change)="toggle($index)"
                />
                Day {{ stop.day }}, {{ stop.part }}: {{ stop.title }} (about
                {{ stop.cost | currency: 'EUR' }})
              </label>
            }
            <p>{{ cost() | currency: 'EUR' }} of {{ store.remaining() | currency: 'EUR' }} left</p>
            <button type="button" class="btn btn-primary" (click)="answer()">
              Add {{ chosen().length }} stops
            </button>
          }
        }
      }
    </article>
  `,
  styles: `
    article {
      margin: 0.5rem 0;
    }
    label {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
      padding: 0.35rem 0;
    }
    input {
      accent-color: var(--primary);
    }
    p {
      margin: 0.5rem 0;
      color: var(--muted-foreground);
    }
  `,
})
export class SuggestStops implements HumanInTheLoopToolRenderer<SuggestStopsArgs> {
  readonly toolCall = input.required<HumanInTheLoopToolCall<SuggestStopsArgs>>();
  protected readonly store = inject(TripStore);
  protected readonly skipped = signal<ReadonlySet<number>>(new Set());

  private readonly checked = computed(() => suggestStopsSchema.safeParse(this.toolCall().args));
  protected readonly stops = computed(() => this.checked().data?.stops ?? []);
  protected readonly chosen = computed(() => this.stops().filter((_, i) => !this.skipped().has(i)));
  protected readonly cost = computed(() => this.chosen().reduce((sum, stop) => sum + stop.cost, 0));

  protected readonly problem = computed(() => {
    const days = this.store.trip().days;
    if (this.stops().some((stop) => stop.day > days)) {
      return `The trip has only ${days} days.`;
    }
    return this.checked().error?.message;
  });

  protected toggle(index: number): void {
    this.skipped.update((old) => {
      const next = new Set(old);
      if (!next.delete(index)) {
        next.add(index);
      }
      return next;
    });
  }

  protected answer(): void {
    const added = this.chosen();
    const rejected = this.stops().filter((stop) => !added.includes(stop));
    if (added.length > 0) {
      this.store.addStops(added);
    }
    // The agent reads this, so it knows what you like and what you skipped.
    this.toolCall().respond({
      added: added.map((stop) => stop.title),
      rejected: rejected.map((stop) => stop.title),
    });
  }
}

export function registerSuggestStops(): void {
  registerHumanInTheLoop({
    name: 'suggestStops',
    description:
      'Shows the user stops they can tick and add to the trip. Use it whenever you recommend places. Call getItinerary first, so you fill free parts of the day and do not repeat stops.',
    parameters: suggestStopsSchema,
    component: SuggestStops,
  });
}
