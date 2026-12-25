import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { HttpAgent } from '@ag-ui/client';
import { provideCopilotKit } from '@copilotkit/angular';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideCopilotKit({
      agents: {
        tripPlanner: new HttpAgent({ url: 'http://localhost:4111/ag-ui/tripPlanner' }),
      },
      defaultToolRendering: true, // shows every tool call in the chat
    }),
  ],
};
