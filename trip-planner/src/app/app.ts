import { Component, inject } from '@angular/core';
import { TripForm } from './trip/trip-form';
import { Itinerary } from './trip/itineraty';
import { StopForm } from './trip/stop-form';
import { CopilotChat } from '@copilotkit/angular';
import { registerTripTools } from './ai/trip-tools';
import { registerSuggestStops } from './ai/suggest-stops';
import { registerRearrangeDays } from './ai/rearrange-days';
import { registerGoToDay } from './a2ui/go-to-day';
import { Theme } from './theme';

@Component({
  selector: 'app-root',
  imports: [TripForm, Itinerary, StopForm, CopilotChat],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly theme = inject(Theme);

  constructor() {
    registerTripTools();
    registerSuggestStops();
    registerRearrangeDays();
    registerGoToDay();
  }
}
