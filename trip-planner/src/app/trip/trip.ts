export const PARTS = ['Morning', 'Afternoon', 'Evening'] as const;

export type Part = (typeof PARTS)[number];

export interface Trip {
  destination: string;
  startDate: string; // YYYY-MM-DD
  days: number;
  budget: number;
}

export interface Stop {
  id: string;
  title: string;
  day: number; // 1 is the first day of the trip
  part: Part;
  cost: number;
}

export type NewStop = Omit<Stop, 'id'>;
export type Move = Pick<Stop, 'id' | 'day' | 'part'>;

/** The date of one trip day, as YYYY-MM-DD. */
export function dateOfDay(trip: Trip, day: number): string {
  const [year, month, date] = trip.startDate.split('-').map(Number);
  return new Date(year, month - 1, date + day - 1).toLocaleDateString('en-CA');
}
