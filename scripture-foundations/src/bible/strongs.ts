/** Strong's numbers for the KJV and the Hebrew/Greek dictionary. Loaded only when word study is opened. */
import { fetchTranslation } from './bible';

export interface LexEntry {
  w: string; // original word
  x?: string; // transliteration
  p?: string; // pronunciation (Hebrew)
  pos?: string;
  g?: string[]; // brief glosses (STEPBible)
  md?: string[]; // modern definition: Abbott-Smith (Greek) / BDB-based (Hebrew), via STEPBible
  sd?: string; // Strong's own definition (1890)
  der?: string; // derivation
  kjv?: string; // how the KJV translates it
  occ?: number; // times tagged in the KJV
  vc?: number; // verses
  r?: string[]; // root Strong's numbers
  aram?: 1;
}

export interface TaggedPhrase {
  start: number;
  end: number;
  nums: string[]; // "H7225", "G3439"
  morph: string[]; // verb-form codes, kept for later use
}

let tags: string[][][] | null = null;
let lexicon: Record<string, LexEntry> | null = null;
let loading: Promise<void> | null = null;
const base = () => import.meta.env?.BASE_URL ?? './';

export function loadStudyData(): Promise<void> {
  if (tags && lexicon) return Promise.resolve();
  if (!loading) {
    loading = Promise.all([
      fetch(`${base()}data/kjv-strongs.json`).then((r) => r.json()),
      fetch(`${base()}data/lexicon.json`).then((r) => r.json()),
      fetchTranslation('KJV'),
    ]).then(([t, l]) => { tags = t.b; lexicon = l; }).catch((e) => { loading = null; throw e; });
  }
  return loading;
}
export const studyLoaded = () => !!(tags && lexicon);

export const entry = (id: string): LexEntry | undefined => lexicon?.[id];

export function parseTags(enc: string): TaggedPhrase[] {
  if (!enc) return [];
  return enc.split(';').map((part) => {
    const [range, list] = part.split(':');
    const [s, e = s] = range.split('-').map(Number);
    const all = list.split(',');
    return { start: s, end: e, nums: all.filter((x) => x[0] !== 'm'), morph: all.filter((x) => x[0] === 'm').map((x) => x.slice(1)) };
  });
}

export const verseTags = (b: number, c: number, v: number) => parseTags(tags?.[b]?.[c - 1]?.[v - 1] ?? '');

/** One-line summary for hover previews. */
export function shortGloss(id: string): string {
  const e = entry(id);
  if (!e) return id;
  const gloss = e.g?.[0]?.split(':').pop()?.trim() || e.sd;
  return `${id} ${e.w}${gloss ? ' — ' + gloss : ''}`;
}

export interface Occurrence { b: number; c: number; v: number; spans: [number, number][] }

const concCache = new Map<string, Occurrence[]>();
/** Every KJV verse where this Strong's number appears. */
export function concordance(id: string): Occurrence[] {
  if (!tags) return [];
  const hit = concCache.get(id);
  if (hit) return hit;
  const re = new RegExp(`(?:^|[:,])${id}(?:,|;|$)`);
  const out: Occurrence[] = [];
  tags.forEach((book, b) => book.forEach((ch, c) => ch.forEach((enc, v) => {
    if (enc && re.test(enc)) {
      const spans = parseTags(enc).filter((p) => p.nums.includes(id)).map((p) => [p.start, p.end] as [number, number]);
      out.push({ b, c: c + 1, v: v + 1, spans });
    }
  })));
  concCache.set(id, out);
  return out;
}

export const isStrongs = (q: string) => /^[GH]\d{1,4}$/i.test(q.trim());
export const normStrongs = (q: string) => q.trim().toUpperCase().replace(/^([GH])0*/, '$1');
