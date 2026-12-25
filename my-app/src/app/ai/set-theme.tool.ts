import { inject } from '@angular/core';
import { Theme } from './theme';
import { registerFrontendTool } from '@copilotkit/angular';
import { z } from 'zod';

export function registerSetThemeTool(): void {
  const theme = inject(Theme);

  registerFrontendTool({
    name: 'setTheme',
    description: 'Switches the app between the light and the dark theme.',
    parameters: z.object({ theme: z.enum(['light', 'dark']) }),
    handler: async (args) => {
      theme.current.set(args.theme);
      return { ok: true };
    },
  });
}
