import { inject } from '@angular/core';
import { connectAgentContext, registerFrontendTool } from '@copilotkit/angular';
import { z } from 'zod';
import { TripStore } from '../trip/trip-store';

const tripChanges = z.object({
  destination: z.string().min(1).optional(),
  startDate: z.iso.date().optional().describe('First day of the trip, YYYY-MM-DD'),
  days: z.number().int().min(1).max(14).optional().describe('Length of the trip in days'),
  budget: z.number().min(0).optional().describe('Budget for the whole trip in euros'),
});

export function registerTripTools(): void {
  const store = inject(TripStore);

  // Sent along with every message, so the agent always knows the current trip.
  connectAgentContext(() => ({
    description: 'The trip on screen',
    value: JSON.stringify({ ...store.trip(), budgetLeft: store.remaining() }),
  }));

  registerFrontendTool({
    name: 'getItinerary',
    description:
      'Returns every day of the trip with its date and its stops, including stop ids. Call it before suggesting stops, moving stops or answering questions about the plan.',
    parameters: z.object({}),
    handler: async () => store.days(),
  });

  registerFrontendTool({
    name: 'updateTrip',
    description:
      'Changes the destination, first day, length or budget. Send only the fields the user asked to change.',
    parameters: tripChanges,
    handler: async (args) => {
      const checked = tripChanges.safeParse(args);
      if (!checked.success) {
        return { error: checked.error.message };
      }
      store.updateTrip(checked.data);
      return store.trip();
    },
  });
}
