import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CopilotChat } from '@copilotkit/angular';
import { registerMealTools } from './ai/meal-tools';
import { registerPlanProposal } from './ai/plan-proposal';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet, CopilotChat],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  constructor() {
    registerMealTools();
    registerPlanProposal();
  }
}
