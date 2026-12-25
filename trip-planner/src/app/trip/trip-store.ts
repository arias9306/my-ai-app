import { computed, effect, Injectable, signal } from '@angular/core';
import { dateOfDay, type Move, type NewStop, PARTS, type Stop, type Trip } from './trip';

interface Plan {
  trip: Trip;
  stops: Stop[];
}

const EMPTY_PLAN: Plan = {
  trip: {
    destination: 'Lisbon',
    startDate: new Date().toLocaleDateString('en-CA'),
    days: 3,
    budget: 400,
  },
  stops: [],
};

function load(): Plan {
  const saved = localStorage.getItem('trip-plan');
  return saved ? (JSON.parse(saved) as Plan) : EMPTY_PLAN;
}

function sumCosts(stops: Stop[]): number {
  const total = stops.reduce((result, stop) => result + stop.cost, 0);
  return Math.round(total * 100) / 100;
}

@Injectable({ providedIn: 'root' })
export class TripStore {
  private readonly _plan = signal<Plan>(load());
  private readonly _history = signal<Plan[]>([]);

  readonly trip = computed(() => this._plan().trip);
  readonly stops = computed(() => this._plan().stops);
  readonly canUndo = computed(() => this._history().length > 0);

  readonly total = computed(() => sumCosts(this.stops()));
  readonly remaining = computed(() => Math.round((this.trip().budget - this.total()) * 100) / 100);

  readonly days = computed(() =>
    Array.from({ length: this.trip().days }, (_, index) => {
      const day = index + 1;
      const stops = this.stops()
        .filter((stop) => stop.day === day)
        .sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part));
      return { day, date: dateOfDay(this.trip(), day), stops, cost: sumCosts(stops) };
    }),
  );

  constructor() {
    effect(() => localStorage.setItem('trip-plan', JSON.stringify(this._plan())));
  }

  updateTrip(changes: Partial<Trip>): void {
    const trip = { ...this.trip(), ...changes };
    // A shorter trip must not hide stops, so they move to the new last day.
    const stops = this.stops().map((stop) => ({ ...stop, day: Math.min(stop.day, trip.days) }));
    this.change({ trip, stops });
  }

  addStops(newStops: NewStop[]): void {
    const created = newStops.map((stop) => ({ ...stop, id: crypto.randomUUID() }));
    this.change({ trip: this.trip(), stops: [...this.stops(), ...created] });
  }

  moveStops(moves: Move[]): void {
    const stops = this.stops().map((stop) => {
      const move = moves.find((candidate) => candidate.id === stop.id);
      return move ? { ...stop, day: move.day, part: move.part } : stop;
    });
    this.change({ trip: this.trip(), stops });
  }

  removeStop(id: string): void {
    this.change({ trip: this.trip(), stops: this.stops().filter((stop) => stop.id !== id) });
  }

  undo(): void {
    const previous = this._history().at(-1);
    if (previous) {
      this._history.update((history) => history.slice(0, -1));
      this._plan.set(previous);
    }
  }

  private change(next: Plan): void {
    this._history.update((history) => [...history, this._plan()]);
    this._plan.set(next);
  }
}
