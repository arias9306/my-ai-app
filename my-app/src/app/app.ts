import { Component, inject } from '@angular/core';
import { CopilotChat } from '@copilotkit/angular';
import { Theme } from './ai/theme';
import { registerSetThemeTool } from './ai/set-theme.tool';
import { registerInfoCard } from './ai/info-card';

@Component({
  imports: [CopilotChat],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly theme = inject(Theme);

  constructor() {
    registerSetThemeTool();
    registerInfoCard();
  }
}
