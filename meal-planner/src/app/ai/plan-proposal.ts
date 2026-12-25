import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import {
  type HumanInTheLoopToolCall,
  type HumanInTheLoopToolRenderer,
  registerHumanInTheLoop,
} from '@copilotkit/angular';
import { z } from 'zod';
import { MealStore } from '../meals/meal-store';

const proposalSchema = z.object({
  meals: z
    .array(
      z.object({
        date: z.iso.date().describe('YYYY-MM-DD, today or later'),
        recipeId: z.string().describe('The id of a saved recipe, from getKitchen'),
        reason: z.string().describe('Why this meal on this day, in a few words'),
      }),
    )
    .min(1),
});
type Proposal = z.infer<typeof proposalSchema>;

@Component({
  selector: 'app-plan-proposal',
  imports: [DatePipe],
  template: `
    <article>
      @if (toolCall().status === 'complete') {
        <p>Answered.</p>
      } @else if (toolCall().status === 'executing') {
        <h3>Suggested dinners</h3>
        @for (meal of meals(); track meal.date) {
          <label>
            <input
              type="checkbox"
              [checked]="!skipped().has(meal.date)"
              (change)="toggle(meal.date)"
            />
            {{ meal.date | date: 'EEE d MMM' }}: <strong>{{ meal.recipe.name }}</strong>
            @if (meal.replaces; as old) {
              (replaces {{ old.name }})
            }
            <small>{{ meal.reason }}</small>
          </label>
        } @empty {
          <p>The suggestion has no usable meals.</p>
        }

        <h4>Shopping list with this plan</h4>
        <ul>
          @for (item of toBuy(); track item.name + item.unit) {
            <li>{{ item.quantity }} {{ item.unit }} {{ item.name }}</li>
          } @empty {
            <li>Nothing to buy.</li>
          }
        </ul>

        <button type="button" [disabled]="!chosen().length" (click)="accept()">
          Use this plan
        </button>
        <button type="button" (click)="reject()">No thanks</button>
      }
    </article>
  `,
  styles: `
    article {
      border: 1px solid #2e7d32;
      border-radius: 12px;
      padding: 1rem;
      margin: 0.5rem 0;
    }
    h3,
    h4 {
      margin: 0 0 0.5rem;
    }
    label {
      display: block;
      margin-bottom: 0.5rem;
    }
    small {
      display: block;
      margin-left: 1.5rem;
    }
    ul {
      margin: 0 0 0.75rem;
      padding-left: 1.25rem;
    }
    button {
      margin-right: 0.5rem;
      border: 1px solid #8888;
      border-radius: 6px;
    }
  `,
})
export class PlanProposal implements HumanInTheLoopToolRenderer<Proposal> {
  readonly toolCall = input.required<HumanInTheLoopToolCall<Proposal>>();
  private readonly store = inject(MealStore);
  protected readonly skipped = signal<ReadonlySet<string>>(new Set());

  /** Only meals with a valid date and a recipe that really exists. */
  protected readonly meals = computed(() => {
    const checked = proposalSchema.safeParse(this.toolCall().args);
    return (checked.data?.meals ?? []).flatMap((meal) => {
      const recipe = this.store.findRecipe(meal.recipeId);
      return recipe ? [{ ...meal, recipe, replaces: this.store.recipeOn(meal.date) }] : [];
    });
  });
  protected readonly chosen = computed(() =>
    this.meals().filter((meal) => !this.skipped().has(meal.date)),
  );
  protected readonly toBuy = computed(() => this.store.previewShoppingList(this.chosen()));

  protected toggle(date: string): void {
    this.skipped.update((old) => {
      const next = new Set(old);
      if (!next.delete(date)) {
        next.add(date);
      }
      return next;
    });
  }

  protected accept(): void {
    const call = this.toolCall();
    if (call.status !== 'executing') {
      return;
    }
    const planned = this.chosen().map(({ date, recipe }) => ({ date, recipe: recipe.name }));
    for (const { date, recipeId } of this.chosen()) {
      this.store.planMeal(date, recipeId);
    }
    call.respond({ planned, shoppingList: this.store.shoppingList() });
  }

  protected reject(): void {
    const call = this.toolCall();
    if (call.status === 'executing') {
      call.respond({ planned: [], note: 'The user rejected the plan. Ask what to change.' });
    }
  }
}

export function registerPlanProposal(): void {
  registerHumanInTheLoop({
    name: 'proposePlan',
    description:
      'Shows a dinner plan the user can accept in full, in part, or not at all. This is the only way to plan meals. Call getKitchen first.',
    parameters: proposalSchema,
    component: PlanProposal,
  });
}
