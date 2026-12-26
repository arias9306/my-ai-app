import { Service, signal } from '@angular/core';

@Service()
export class Theme {
  private readonly _dark = signal(document.documentElement.classList.contains('dark'));
  readonly dark = this._dark.asReadonly();

  toggle(): void {
    const dark = !this._dark();
    this._dark.set(dark);
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }
}
