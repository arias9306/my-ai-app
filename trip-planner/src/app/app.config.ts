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
    provideGenerativeUI({
      ui: tripUI,
      includeCatalog: false, // the server has its own catalog
      // The tokens in styles.css already differ per mode, so no dark values are needed here.
      theme: {
        '--a2ui-color-accent': 'var(--primary)',
        '--a2ui-color-on-accent': 'var(--primary-foreground)',
        '--a2ui-color-surface': 'var(--card)',
        '--a2ui-color-panel': 'var(--card)',
        '--a2ui-color-control': 'var(--card)',
        '--a2ui-color-border-default': 'var(--border)',
        '--a2ui-color-border-control': 'var(--input)',
        '--a2ui-color-focus': 'var(--ring)',
        '--a2ui-color-slider-track': 'var(--input)',
      },
    }),
  ],
};
