import { registerGenerativeUIFunction } from '@copilotkit/angular/generative-ui';
import { tripUI } from './trip-ui';

export function registerGoToDay(): void {
  registerGenerativeUIFunction(tripUI, 'goToDay', ({ day }) => {
    document.getElementById(`day-${day}`)?.scrollIntoView({ behavior: 'smooth' });
  });
}
