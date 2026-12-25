import { Service, signal } from '@angular/core';

@Service()
export class Theme {
  readonly current = signal<'light' | 'dark'>('light');
}
