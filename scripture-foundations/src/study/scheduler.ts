import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

export { Rating, State };
export type { Grade };

/** Serialized FSRS card (dates as ISO strings) — persisted per review card. */
export interface StoredCard {
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: State;
  last_review?: string;
}

export type CardKind = 'text' | 'ref' | 'q';

/** Card ids: text:<passageId>, ref:<passageId>, q:<questionId>. A passage shared by several topics has ONE text card and ONE ref card. */
export const cardId = (kind: CardKind, key: string) => `${kind}:${key}`;
export const cardKind = (id: string) => id.split(':')[0] as CardKind;
export const cardKey = (id: string) => id.slice(id.indexOf(':') + 1);

/**
 * Day-based schedule for memorization: no same-day repeats (learning steps off), and a 95% recall target,
 * with first reviews tuned so the three choices differ from the start.
 */
const params = generatorParameters({ enable_fuzz: false, request_retention: 0.95, maximum_interval: 365, learning_steps: [], relearning_steps: [] });
// First-review stability (days) for Forgot / Partly / Got it / (unused) Easy, so the first choice already matters:
// tomorrow, in 2 days, or in 3 days. Later gaps grow from there (about 8, 20, 44 days for "Got it").
params.w = [0.4, 4, 8, 15, ...params.w.slice(4)];
const scheduler = fsrs(params);

const toStored = (c: Card): StoredCard => ({
  due: new Date(c.due).toISOString(),
  stability: c.stability,
  difficulty: c.difficulty,
  elapsed_days: c.elapsed_days,
  scheduled_days: c.scheduled_days,
  learning_steps: c.learning_steps,
  reps: c.reps,
  lapses: c.lapses,
  state: c.state,
  last_review: c.last_review ? new Date(c.last_review).toISOString() : undefined,
});

const fromStored = (s: StoredCard): Card => ({
  ...s,
  due: new Date(s.due),
  last_review: s.last_review ? new Date(s.last_review) : undefined,
});

export const newCard = (now = new Date()): StoredCard => toStored(createEmptyCard(now));

export function rateCard(card: StoredCard, rating: Grade, now = new Date()): StoredCard {
  return toStored(scheduler.next(fromStored(card), now, rating).card);
}

/** Preview next due date for each rating (for button labels). */
export function previewIntervals(card: StoredCard, now = new Date()): Record<Grade, Date> {
  const p = scheduler.repeat(fromStored(card), now);
  return {
    [Rating.Again]: p[Rating.Again].card.due,
    [Rating.Hard]: p[Rating.Hard].card.due,
    [Rating.Good]: p[Rating.Good].card.due,
    [Rating.Easy]: p[Rating.Easy].card.due,
  } as Record<Grade, Date>;
}

/** Map an objective score (0..1) to a suggested FSRS rating. */
export function suggestRating(score: number): Grade {
  if (score >= 0.85) return Rating.Good;
  if (score >= 0.6) return Rating.Hard;
  return Rating.Again;
}

export function humanInterval(due: Date, now = new Date()): string {
  const mins = Math.max(1, Math.round((due.getTime() - now.getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months}mo`;
  return `${(days / 365).toFixed(1)}y`;
}

/** The three self-ratings offered, in plain words. (FSRS's fourth, "Easy", is not used.) */
export const RATING_CHOICES = [Rating.Again, Rating.Hard, Rating.Good] as Grade[];
export const RATING_LABEL: Record<Grade, string> = {
  [Rating.Again]: 'Forgot it',
  [Rating.Hard]: 'Partly',
  [Rating.Good]: 'Got it',
  [Rating.Easy]: 'Got it',
} as Record<Grade, string>;

/** "Tomorrow", "In 3 days", "In 2 weeks" — when this item will come back. */
export function whenAgain(due: Date, now = new Date()): string {
  const hrs = (due.getTime() - now.getTime()) / 3600000;
  if (hrs < 1) return 'Now';
  if (hrs < 20) return 'Later today';
  const days = Math.max(1, Math.round(hrs / 24));
  if (days === 1) return 'Tomorrow';
  if (days < 14) return `In ${days} days`;
  if (days < 60) return `In ${Math.round(days / 7)} weeks`;
  if (days < 365) return `In ${Math.round(days / 30)} months`;
  return `In ${(days / 365).toFixed(1)} years`;
}
