import { Component, input } from '@angular/core';
import { type AngularToolCall, registerComponent, type ToolRenderer } from '@copilotkit/angular';
import { z } from 'zod';

const infoCardSchema = z.object({
  title: z.string().describe('Short heading'),
  points: z.array(z.string()).describe('Two to five short points'),
});
type InfoCardArgs = z.infer<typeof infoCardSchema>;

@Component({
  selector: 'app-info-card',
  template: `
    <article>
      <h3>{{ toolCall().args.title }}</h3>
      <ul>
        @for (point of toolCall().args.points; track $index) {
          <li>{{ point }}</li>
        }
      </ul>
    </article>
  `,
  styles: `
    article {
      border: 1px solid #8888;
      border-radius: 12px;
      padding: 1rem;
      margin: 0.5rem 0;
    }
    h3 {
      margin: 0 0 0.5rem;
    }
  `,
})
export class InfoCard implements ToolRenderer<InfoCardArgs> {
  readonly toolCall = input.required<AngularToolCall<InfoCardArgs>>();
}

export function registerInfoCard(): void {
  registerComponent({
    name: 'infoCard',
    description: 'Shows a card with a title and short points. Use it for summaries and lists.',
    parameters: infoCardSchema,
    component: InfoCard,
    followUp: false, // the card is the answer, so the agent is not called again
  });
}
