import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TranslationId } from '../bible/bible';
import type { TraditionId } from '../content/traditions';
import { newCard, rateCard, cardKind, cardId, State, type Grade, type StoredCard, Rating } from './scheduler';

export type Theme = 'system' | 'light' | 'dark';
export type ComparisonMode = 'hide' | 'mine' | 'all';

export interface Settings {
  translation: TranslationId;
  /** How differences between Christian traditions are shown: hidden, your tradition first, or every view. */
  comparisonMode: ComparisonMode;
  /** The learner's tradition, used when comparisonMode is 'mine'. */
  tradition?: TraditionId;
  dailyReviewCap: number;
  dailyLessonGoal: number;
  fontScale: number; // 0.9 – 1.5
  theme: Theme;
  showVerseNumbers: boolean;
}

export interface ReviewEvent {
  cardId: string;
  rating: Grade;
  at: string;
  score?: number;
  due: string;
}

export interface QuestionResult {
  correct: boolean;
  attempts: number;
  last: string;
}

export interface LessonProgress {
  step: number;
  startedAt: string;
  completedAt?: string;
}

/** A verse or passage saved into a collection. */
export interface CollectionItem {
  passageId: string;
  note?: string;
  addedAt: string;
}

/** A named set of saved verses: a topic, category or particular study. */
export interface Collection {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  items: CollectionItem[];
}

/** A verse the learner chose to memorize. Its review cards live in `cards`. */
export interface MemorizeEntry {
  addedAt: string;
  /** Set when the learner marks it memorized by hand. */
  memorizedAt?: string;
}

export type MemorizeStatus = 'due' | 'learning' | 'memorized';

export interface ReaderPosition {
  book: number;
  chapter: number;
}

export interface StudyState {
  settings: Settings;
  cards: Record<string, StoredCard>;
  events: ReviewEvent[];
  /** Best accuracy (0..1) per dimension, keyed by canonical passage id. */
  textMastery: Record<string, number>;
  refMastery: Record<string, number>;
  /** Comprehension answers, keyed by question id. */
  questions: Record<string, QuestionResult>;
  /** Cross-reference reasoning (match exercises) score per lesson key. */
  crossRef: Record<string, number>;
  lessons: Record<string, LessonProgress>;
  reflections: Record<string, string>;
  activityDays: string[];
  lastLesson?: string;
  collections: Record<string, Collection>;
  memorize: Record<string, MemorizeEntry>;
  readerPos?: ReaderPosition;

  updateSettings: (s: Partial<Settings>) => void;
  ensureCards: (ids: string[]) => void;
  rate: (id: string, rating: Grade, score?: number) => void;
  recordText: (passageId: string, accuracy: number) => void;
  recordRef: (passageId: string, score: number) => void;
  recordQuestion: (qid: string, correct: boolean) => void;
  recordCrossRef: (lessonKey: string, score: number) => void;
  setLessonStep: (key: string, step: number) => void;
  completeLesson: (key: string) => void;
  saveReflection: (key: string, text: string) => void;
  markActive: () => void;
  setReaderPos: (pos: ReaderPosition) => void;
  createCollection: (name: string, description?: string) => string;
  updateCollection: (id: string, patch: { name?: string; description?: string }) => void;
  deleteCollection: (id: string) => void;
  saveToCollection: (collectionId: string, passageId: string, note?: string) => void;
  removeFromCollection: (collectionId: string, passageId: string) => void;
  setItemNote: (collectionId: string, passageId: string, note: string) => void;
  moveItem: (collectionId: string, passageId: string, delta: number) => void;
  memorizeAdd: (passageIds: string[]) => void;
  /** Removes a verse from the memorize list; its review cards go too unless `keepCards` (curriculum passages). */
  memorizeRemove: (passageId: string, keepCards?: boolean) => void;
  setMemorized: (passageId: string, memorized: boolean) => void;
  importData: (data: Partial<StudyState>) => void;
  reset: () => void;
}

export const todayKey = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};

const DEFAULT_SETTINGS: Settings = {
  translation: 'KJV',
  comparisonMode: 'all',
  dailyReviewCap: 30,
  dailyLessonGoal: 1,
  fontScale: 1,
  theme: 'light',
  showVerseNumbers: true,
};

/** Fills in new settings and converts the old on/off comparisons switch. */
export function migrateSettings(old?: Partial<Settings> & { showComparisons?: boolean }): Settings {
  const { showComparisons, ...rest } = old ?? {};
  const mode = rest.comparisonMode ?? (showComparisons === false ? 'hide' : 'all');
  return { ...DEFAULT_SETTINGS, ...rest, comparisonMode: mode };
}

const initial = () => ({
  settings: { ...DEFAULT_SETTINGS },
  cards: {} as Record<string, StoredCard>,
  events: [] as ReviewEvent[],
  textMastery: {} as Record<string, number>,
  refMastery: {} as Record<string, number>,
  questions: {} as Record<string, QuestionResult>,
  crossRef: {} as Record<string, number>,
  lessons: {} as Record<string, LessonProgress>,
  reflections: {} as Record<string, string>,
  activityDays: [] as string[],
  lastLesson: undefined as string | undefined,
  collections: {} as Record<string, Collection>,
  memorize: {} as Record<string, MemorizeEntry>,
  readerPos: undefined as ReaderPosition | undefined,
});

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

const addDay = (days: string[]) => {
  const t = todayKey();
  return days.includes(t) ? days : [...days, t].slice(-400);
};

export const useStudy = create<StudyState>()(
  persist(
    (set, get) => ({
      ...initial(),
      updateSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      ensureCards: (ids) => {
        const cards = { ...get().cards };
        let changed = false;
        for (const id of ids) if (!cards[id]) { cards[id] = newCard(); changed = true; }
        if (changed) set({ cards });
      },
      rate: (id, rating, score) => {
        const card = get().cards[id] ?? newCard();
        const next = rateCard(card, rating);
        set({
          cards: { ...get().cards, [id]: next },
          events: [...get().events, { cardId: id, rating, at: new Date().toISOString(), score, due: next.due }].slice(-5000),
          activityDays: addDay(get().activityDays),
        });
      },
      recordText: (pid, acc) =>
        set({ textMastery: { ...get().textMastery, [pid]: Math.max(acc, get().textMastery[pid] ?? 0) }, activityDays: addDay(get().activityDays) }),
      recordRef: (pid, score) =>
        set({ refMastery: { ...get().refMastery, [pid]: Math.max(score, get().refMastery[pid] ?? 0) }, activityDays: addDay(get().activityDays) }),
      recordQuestion: (qid, correct) => {
        const prev = get().questions[qid];
        set({
          questions: { ...get().questions, [qid]: { correct, attempts: (prev?.attempts ?? 0) + 1, last: new Date().toISOString() } },
          activityDays: addDay(get().activityDays),
        });
      },
      recordCrossRef: (key, score) => set({ crossRef: { ...get().crossRef, [key]: Math.max(score, get().crossRef[key] ?? 0) } }),
      setLessonStep: (key, step) => {
        const prev = get().lessons[key];
        set({ lessons: { ...get().lessons, [key]: { ...prev, startedAt: prev?.startedAt ?? new Date().toISOString(), step } }, lastLesson: key });
      },
      completeLesson: (key) => {
        const prev = get().lessons[key];
        set({
          lessons: { ...get().lessons, [key]: { step: prev?.step ?? 0, startedAt: prev?.startedAt ?? new Date().toISOString(), completedAt: new Date().toISOString() } },
          activityDays: addDay(get().activityDays),
        });
      },
      saveReflection: (key, text) => set({ reflections: { ...get().reflections, [key]: text } }),
      markActive: () => set({ activityDays: addDay(get().activityDays) }),
      setReaderPos: (pos) => set({ readerPos: pos }),
      createCollection: (name, description) => {
        const id = newId();
        const c: Collection = { id, name: name.trim() || 'Untitled collection', description: description?.trim() || undefined, createdAt: new Date().toISOString(), items: [] };
        set({ collections: { ...get().collections, [id]: c } });
        return id;
      },
      updateCollection: (id, patch) => {
        const c = get().collections[id];
        if (c) set({ collections: { ...get().collections, [id]: { ...c, ...patch, name: (patch.name ?? c.name).trim() || c.name } } });
      },
      deleteCollection: (id) => {
        const { [id]: _gone, ...rest } = get().collections;
        set({ collections: rest });
      },
      saveToCollection: (cid, pid, note) => {
        const c = get().collections[cid];
        if (!c) return;
        const existing = c.items.find((i) => i.passageId === pid);
        const items = existing
          ? c.items.map((i) => (i.passageId === pid && note !== undefined ? { ...i, note: note || undefined } : i))
          : [...c.items, { passageId: pid, note: note || undefined, addedAt: new Date().toISOString() }];
        set({ collections: { ...get().collections, [cid]: { ...c, items } } });
      },
      removeFromCollection: (cid, pid) => {
        const c = get().collections[cid];
        if (c) set({ collections: { ...get().collections, [cid]: { ...c, items: c.items.filter((i) => i.passageId !== pid) } } });
      },
      setItemNote: (cid, pid, note) => {
        const c = get().collections[cid];
        if (c) set({ collections: { ...get().collections, [cid]: { ...c, items: c.items.map((i) => (i.passageId === pid ? { ...i, note: note || undefined } : i)) } } });
      },
      moveItem: (cid, pid, delta) => {
        const c = get().collections[cid];
        if (!c) return;
        const i = c.items.findIndex((x) => x.passageId === pid);
        const j = i + delta;
        if (i < 0 || j < 0 || j >= c.items.length) return;
        const items = [...c.items];
        [items[i], items[j]] = [items[j], items[i]];
        set({ collections: { ...get().collections, [cid]: { ...c, items } } });
      },
      memorizeAdd: (pids) => {
        const memorize = { ...get().memorize };
        const cards = { ...get().cards };
        for (const pid of pids) {
          if (!memorize[pid]) memorize[pid] = { addedAt: new Date().toISOString() };
          for (const kind of ['text', 'ref'] as const) {
            const id = cardId(kind, pid);
            if (!cards[id]) cards[id] = newCard();
          }
        }
        set({ memorize, cards });
      },
      memorizeRemove: (pid, keepCards) => {
        const { [pid]: _gone, ...memorize } = get().memorize;
        if (keepCards) return set({ memorize });
        const { [cardId('text', pid)]: _t, [cardId('ref', pid)]: _r, ...cards } = get().cards;
        set({ memorize, cards });
      },
      setMemorized: (pid, memorized) => {
        const e = get().memorize[pid];
        if (e) set({ memorize: { ...get().memorize, [pid]: { ...e, memorizedAt: memorized ? new Date().toISOString() : undefined } } });
      },
      importData: (data) => set({ ...initial(), ...data, settings: migrateSettings(data.settings) }),
      reset: () => set(initial()),
    }),
    {
      name: 'scripture-foundations',
      version: 3,
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Partial<StudyState>;
        return { ...p, settings: migrateSettings(p.settings) } as StudyState;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<StudyState>;
        return { ...current, ...p, settings: migrateSettings(p.settings) };
      },
    },
  ),
);

/** Cards due now, ordered: failed/learning first, then by due date, capped by today's remaining allowance. */
export function dueCardIds(state: Pick<StudyState, 'cards' | 'events' | 'settings'>, now = new Date()): string[] {
  const today = todayKey(now);
  const reviewedToday = new Set(state.events.filter((e) => todayKey(new Date(e.at)) === today).map((e) => e.cardId)).size;
  const remaining = Math.max(0, state.settings.dailyReviewCap - reviewedToday);
  return Object.entries(state.cards)
    .filter(([, c]) => new Date(c.due) <= now)
    .sort(([, a], [, b]) => a.state - b.state || +new Date(a.due) - +new Date(b.due))
    .map(([id]) => id)
    .slice(0, remaining);
}

export function streak(days: string[], now = new Date()): number {
  const set = new Set(days);
  let n = 0;
  const d = new Date(now);
  if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1); // today not yet done doesn't break streak
  while (set.has(todayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function masterySummary(s: Pick<StudyState, 'textMastery' | 'refMastery' | 'questions' | 'crossRef'>) {
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const q = Object.values(s.questions);
  return {
    text: avg(Object.values(s.textMastery)),
    ref: avg(Object.values(s.refMastery)),
    comprehension: q.length ? q.filter((x) => x.correct).length / q.length : null,
    crossRef: avg(Object.values(s.crossRef)),
  };
}

export const isSuccess = (r: Grade) => r !== Rating.Again;
export const kindLabel = (id: string) => ({ text: 'Wording', ref: 'Reference', q: 'Understanding' })[cardKind(id)];

/** Where a memorized verse stands: due for review, still being learned, or memorized (marked by hand or well established). */
export function memorizeStatus(pid: string, state: Pick<StudyState, 'memorize' | 'cards'>, now = new Date()): MemorizeStatus {
  const card = state.cards[cardId('text', pid)];
  if (card && card.state !== State.New && new Date(card.due) <= now) return 'due';
  if (state.memorize[pid]?.memorizedAt) return 'memorized';
  if (card && card.state === State.Review && card.stability >= 21) return 'memorized';
  return 'learning';
}

/** Collections that contain a passage. */
export const collectionsWith = (pid: string, collections: Record<string, Collection>) =>
  Object.values(collections).filter((c) => c.items.some((i) => i.passageId === pid));
