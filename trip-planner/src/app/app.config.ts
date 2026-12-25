import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideCopilotKit } from '@copilotkit/angular';
import { provideGenerativeUI } from '@copilotkit/angular/generative-ui';
import { tripUI } from './a2ui/trip-ui';
import { createTripAgent } from './a2ui/trip-agent';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideCopilotKit({
      agents: {
        tripPlanner: createTripAgent(),
      },
      defaultToolRendering: true, // shows every tool call in the chat
    }),
    provideGenerativeUI({ ui: tripUI, includeCatalog: false }), // the server has its own catalog
  ],
};
