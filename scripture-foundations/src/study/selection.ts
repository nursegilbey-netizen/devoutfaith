import { create } from 'zustand';

/** Verses the learner has tapped, anywhere in the app. One chapter at a time; not saved between visits. */
interface SelectionState {
  book: number;
  chapter: number;
  verses: number[];
  toggle: (book: number, chapter: number, verse: number) => void;
  clear: () => void;
}

export const useSelection = create<SelectionState>((set, get) => ({
  book: -1,
  chapter: -1,
  verses: [],
  toggle: (book, chapter, verse) => {
    const s = get();
    if (s.book !== book || s.chapter !== chapter) return set({ book, chapter, verses: [verse] });
    set({ verses: s.verses.includes(verse) ? s.verses.filter((v) => v !== verse) : [...s.verses, verse] });
  },
  clear: () => set({ book: -1, chapter: -1, verses: [] }),
}));

export const isSelected = (s: Pick<SelectionState, 'book' | 'chapter' | 'verses'>, book: number, chapter: number, verse: number) =>
  s.book === book && s.chapter === chapter && s.verses.includes(verse);
