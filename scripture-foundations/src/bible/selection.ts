import { passageVerses } from './bible';
import { passageFromId, passageId, type Passage, type Segment } from './reference';

/** Turns selected verse numbers in one chapter into a canonical passage, merging consecutive verses. */
export function selectionPassage(book: number, chapter: number, verses: number[]): Passage | null {
  const sorted = [...new Set(verses)].sort((a, b) => a - b);
  if (!sorted.length) return null;
  const segments: Segment[] = [];
  for (const v of sorted) {
    const last = segments[segments.length - 1];
    if (last && v === last.end + 1) last.end = v;
    else segments.push({ book, chapter, start: v, end: v });
  }
  return { id: passageId(segments), segments };
}

/** The passage's text in the current translation, cut to about `max` characters. */
export function passageSnippet(id: string, max = 140): string {
  try {
    const text = passageVerses(passageFromId(id)).filter((v) => !v.omitted).map((v) => v.text).join(' ');
    return text.length > max ? text.slice(0, text.lastIndexOf(' ', max)) + '…' : text;
  } catch {
    return '';
  }
}

/** Verse numbers of a chapter covered by any of the given passage ids. */
export function versesInChapter(ids: string[], book: number, chapter: number): Set<number> {
  const out = new Set<number>();
  for (const id of ids) {
    try {
      for (const s of passageFromId(id).segments) {
        if (s.book === book && s.chapter === chapter) for (let v = s.start; v <= s.end; v++) out.add(v);
      }
    } catch { /* skip malformed ids */ }
  }
  return out;
}
