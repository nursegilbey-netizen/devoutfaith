import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { setBibleData } from '../bible/bible';
import { formatPassage } from '../bible/reference';
import { passageSnippet, selectionPassage, versesInChapter } from '../bible/selection';
import { cardId, Rating } from './scheduler';
import { collectionsWith, memorizeStatus, useStudy } from './store';

setBibleData(JSON.parse(readFileSync('public/data/kjv.json', 'utf8')), 'KJV');

describe('verse selection', () => {
  it('merges consecutive verses into segments', () => {
    const p = selectionPassage(42, 3, [17, 16, 18, 21])!; // John 3
    expect(formatPassage(p)).toBe('John 3:16–18, 21');
    expect(p.id).toBe('JHN.3.16-18+JHN.3.21');
    expect(selectionPassage(42, 3, [])).toBeNull();
  });
  it('finds covered verses and builds snippets', () => {
    expect([...versesInChapter(['JHN.3.16-17', 'ROM.8.28'], 42, 3)]).toEqual([16, 17]);
    expect(passageSnippet('JHN.3.16')).toMatch(/^For God so loved the world/);
  });
});

describe('collections and memorize list', () => {
  beforeEach(() => useStudy.getState().reset());

  it('saves, annotates, reorders and removes collection items', () => {
    const st = useStudy.getState();
    const id = st.createCollection('  Promises ');
    st.saveToCollection(id, 'JHN.3.16', 'For the youth group');
    st.saveToCollection(id, 'ROM.8.28');
    st.saveToCollection(id, 'JHN.3.16'); // no duplicate
    let c = useStudy.getState().collections[id];
    expect(c.name).toBe('Promises');
    expect(c.items.map((i) => i.passageId)).toEqual(['JHN.3.16', 'ROM.8.28']);
    expect(c.items[0].note).toBe('For the youth group');
    useStudy.getState().moveItem(id, 'ROM.8.28', -1);
    useStudy.getState().setItemNote(id, 'ROM.8.28', 'All things');
    c = useStudy.getState().collections[id];
    expect(c.items.map((i) => i.passageId)).toEqual(['ROM.8.28', 'JHN.3.16']);
    expect(collectionsWith('ROM.8.28', useStudy.getState().collections)).toHaveLength(1);
    useStudy.getState().removeFromCollection(id, 'ROM.8.28');
    expect(useStudy.getState().collections[id].items).toHaveLength(1);
    useStudy.getState().deleteCollection(id);
    expect(useStudy.getState().collections[id]).toBeUndefined();
  });

  it('memorizing adds review cards and tracks status', () => {
    const st = useStudy.getState();
    st.memorizeAdd(['PSA.23.1-6']);
    let s = useStudy.getState();
    expect(s.cards[cardId('text', 'PSA.23.1-6')]).toBeDefined();
    expect(s.cards[cardId('ref', 'PSA.23.1-6')]).toBeDefined();
    expect(memorizeStatus('PSA.23.1-6', s)).toBe('learning'); // brand-new: learning, though already in the review queue
    s.rate(cardId('text', 'PSA.23.1-6'), Rating.Good);
    s = useStudy.getState();
    expect(memorizeStatus('PSA.23.1-6', s)).toBe('learning');
    s.setMemorized('PSA.23.1-6', true);
    expect(memorizeStatus('PSA.23.1-6', useStudy.getState())).toBe('memorized');
    useStudy.getState().memorizeRemove('PSA.23.1-6');
    s = useStudy.getState();
    expect(s.memorize['PSA.23.1-6']).toBeUndefined();
    expect(s.cards[cardId('text', 'PSA.23.1-6')]).toBeUndefined();
  });

  it('keeps curriculum review cards when a verse leaves the list', () => {
    useStudy.getState().memorizeAdd(['EPH.2.8-10']);
    useStudy.getState().memorizeRemove('EPH.2.8-10', true);
    expect(useStudy.getState().cards[cardId('text', 'EPH.2.8-10')]).toBeDefined();
  });

  it('imports collections and the memorize list from an export', () => {
    useStudy.getState().importData({
      collections: { a: { id: 'a', name: 'Prayer', createdAt: '2026-12-01', items: [{ passageId: 'MAT.6.9-13', addedAt: '2026-12-01' }] } },
      memorize: { 'MAT.6.9-13': { addedAt: '2026-12-01' } },
      readerPos: { book: 39, chapter: 6 },
    });
    const s = useStudy.getState();
    expect(s.collections.a.items[0].passageId).toBe('MAT.6.9-13');
    expect(s.memorize['MAT.6.9-13']).toBeDefined();
    expect(s.readerPos).toEqual({ book: 39, chapter: 6 });
    expect(s.settings.comparisonMode).toBe('all');
  });
});
