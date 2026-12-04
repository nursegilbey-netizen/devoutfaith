import type { Perspective } from './types';

/** Traditions a learner can choose under Settings → "My tradition". */
export const TRADITIONS = [
  { id: 'adventist', name: 'Seventh-day Adventist' },
  { id: 'catholic', name: 'Roman Catholic' },
  { id: 'orthodox', name: 'Eastern Orthodox' },
  { id: 'lutheran', name: 'Lutheran' },
  { id: 'reformed', name: 'Reformed / Presbyterian' },
  { id: 'anglican', name: 'Anglican / Episcopal' },
  { id: 'methodist', name: 'Methodist / Wesleyan' },
  { id: 'baptist', name: 'Baptist' },
  { id: 'pentecostal', name: 'Pentecostal / Charismatic' },
  { id: 'evangelical', name: 'Non-denominational / Evangelical' },
] as const;

export type TraditionId = (typeof TRADITIONS)[number]['id'];

export const traditionName = (id?: string) => TRADITIONS.find((t) => t.id === id)?.name;

const PROTESTANT: TraditionId[] = ['adventist', 'lutheran', 'reformed', 'anglican', 'methodist', 'baptist', 'pentecostal', 'evangelical'];

/** Names that identify a tradition directly in a perspective's label. */
const DIRECT: Record<TraditionId, RegExp> = {
  adventist: /adventist/i,
  catholic: /catholic/i,
  orthodox: /(?<!oriental )orthodox/i,
  lutheran: /lutheran/i,
  reformed: /reformed|calvin|presbyterian|westminster/i,
  anglican: /anglican|episcopal/i,
  methodist: /methodist|wesleyan|arminian/i,
  baptist: /(?<!seventh day )baptist/i,
  pentecostal: /(?<!oneness )pentecostal|charismatic/i,
  evangelical: /evangelical|non-denominational/i,
};

/** Broader labels that include a tradition when nothing names it directly. */
const BROAD: Partial<Record<TraditionId, RegExp>> = {
  baptist: /evangelical|believer.?s baptism|memorial/i,
  pentecostal: /evangelical/i,
  evangelical: /baptist|memorial/i,
};

function matches(p: Perspective, re: RegExp) {
  return re.test(p.tradition);
}

/**
 * The views in one comparison that belong to a tradition: a view naming it directly if there is one,
 * otherwise a broader label that includes it (for example "Most Protestants"). Empty when the
 * comparison does not list it.
 */
export function viewsFor(items: Perspective[], id: TraditionId): number[] {
  const idx = (re: RegExp) => items.flatMap((p, i) => (matches(p, re) && !p.outside ? [i] : []));
  const direct = idx(DIRECT[id]);
  if (direct.length) return direct;
  const broad = BROAD[id] ? idx(BROAD[id]!) : [];
  if (broad.length) return broad;
  if (PROTESTANT.includes(id)) {
    const protestant = idx(/protestant/i);
    if (protestant.length) return protestant;
  }
  return [];
}
