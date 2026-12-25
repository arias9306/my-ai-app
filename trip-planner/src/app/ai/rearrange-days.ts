import { Component, computed, inject, input } from '@angular/core';
import {
  type HumanInTheLoopToolCall,
  type HumanInTheLoopToolRenderer,
  registerHumanInTheLoop,
} from '@copilotkit/angular';
import { z } from 'zod';
import { PARTS } from '../trip/trip';
import { TripStore } from '../trip/trip-store';

const rearrangeSchema = z.object({
  reason: z.string().describe('One short sentence on why this order is better'),
  moves: z
    .array(
      z.object({
        id: z.string().describe('The stop id, from getItinerary'),
        day: z.number().int().min(1).describe('The new day number'),
        part: z.enum(PARTS).describe('The new part of the day'),
      }),
    )
    .min(1),
});
type RearrangeArgs = z.infer<typeof rearrangeSchema>;

@Component({
  selector: 'app-rearrange-days',
  template: `
    <article>
      @switch (toolCall().status) {
        @case ('in-progress') {
          <p>Working out a new order…</p>
        }
        @case ('complete') {
          <p>New order answered.</p>
        }
        @case ('executing') {
          @if (problem(); as text) {
            <p>This new order does not fit the trip.</p>
            <button type="button" (click)="toolCall().respond({ error: text })">
              Ask for a new one
            </button>
          } @else {
            <p>{{ toolCall().args.reason }}</p>
            <ul>
              @for (row of rows(); track row.move.id) {
                <li>
                  <strong>{{ row.stop?.title }}</strong><br />
                  Day {{ row.stop?.day }}, {{ row.stop?.part }} → Day {{ row.move.day }},
                  {{ row.move.part }}
                </li>
              }
            </ul>
            <button type="button" (click)="answer(true)">Apply</button>
            <button type="button" (click)="answer(false)">Keep my order</button>
          }
        }
      }
    </article>
  `,
  styles: `
    article {
      border: 1px solid #2f6fed;
      border-radius: 12px;
      padding: 1rem;
      margin: 0.5rem 0;
    }
    ul {
      padding-left: 1.25rem;
    }
    button {
      margin-right: 0.5rem;
      padding: 0.25rem 0.75rem;
      border: 1px solid #8888;
      border-radius: 6px;
    }
  `,
})
export class RearrangeDays implements HumanInTheLoopToolRenderer<RearrangeArgs> {
  readonly toolCall = input.required<HumanInTheLoopToolCall<RearrangeArgs>>();
  private readonly store = inject(TripStore);

  private readonly checked = computed(() => rearrangeSchema.safeParse(this.toolCall().args));

  /** Each move next to the stop it is about, looked up in the store. */
  protected readonly rows = computed(() =>
    (this.checked().data?.moves ?? []).map((move) => ({
      move,
      stop: this.store.stops().find((stop) => stop.id === move.id),
    })),
  );

  protected readonly problem = computed(() => {
    const days = this.store.trip().days;
    if (this.rows().some((row) => !row.stop)) {
      return 'Unknown stop id. Call getItinerary again.';
    }
    if (this.rows().some((row) => row.move.day > days)) {
      return `The trip has only ${days} days.`;
    }
    return this.checked().error?.message;
  });

  protected answer(approved: boolean): void {
    if (approved) {
      this.store.moveStops(this.rows().map((row) => row.move));
    }
    this.toolCall().respond({ applied: approved });
  }
}

export function registerRearrangeDays(): void {
  registerHumanInTheLoop({
    name: 'rearrangeDays',
    description:
      'Shows the user a new order for stops already in the trip, and applies it if they agree. Send all moves in one call. Call getItinerary first to find the ids.',
    parameters: rearrangeSchema,
    component: RearrangeDays,
  });
}
