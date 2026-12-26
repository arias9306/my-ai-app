import { createGenerativeUI, standardUI } from '@copilotkit/angular/generative-ui';
import { z } from 'zod';
import { DayPlan } from './day-plan';
import { ScreenButton } from './screen-button';

export const tripUI = createGenerativeUI({
  id: 'https://example.com/catalogs/trip-planner', // the same ID as on the server
  extends: [standardUI.omit(['Button'])],
  functions: {
    goToDay: {
      parameters: z.object({ day: z.number().int().min(1) }),
      description: 'Scrolls the plan to one day.',
    },
  },
  components: {
    // CopilotKit calls the click of a button onClick, and A2UI calls it action.
    Button: {
      component: ScreenButton,
      description: 'Triggers an action.',
      props: z.object({
        variant: z.enum(['default', 'primary', 'borderless']).optional(),
        weight: z.number().optional(),
        checks: z.array(z.any()).optional(),
        value: z.any().optional(), // not used, but checks are only allowed next to a value
      }),
      slots: { child: 'single' },
      events: { action: { parameters: z.object({}) } },
    },
    DayPlan: {
      component: DayPlan,
      description: 'Shows one day of the trip.',
      props: z.object({ day: z.number().int().min(1) }),
    },
  },
});
