import { Component, input } from '@angular/core';
import {
  CopilotGenerativeUIButton,
  type GenerativeUIChildren,
  type GenerativeUIInvokeResult,
} from '@copilotkit/angular/generative-ui';

@Component({
  selector: 'app-screen-button',
  imports: [CopilotGenerativeUIButton],
  template: `
    <button
      copilotGenerativeUIButton
      [child]="child()"
      [variant]="variant()"
      [checks]="checks()"
      [weight]="weight()"
      [onClick]="action()"
    ></button>
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
})
export class ScreenButton {
  readonly child = input.required<GenerativeUIChildren>();
  readonly variant = input<'default' | 'primary' | 'borderless'>();
  readonly checks = input<{ condition?: boolean; message?: string }[]>();
  readonly weight = input<number>();
  readonly action = input<() => Promise<GenerativeUIInvokeResult>>();
}
