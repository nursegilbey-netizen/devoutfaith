import { useState } from 'react';
import { createPortal } from 'react-dom';
import { formatPassage, passageFromId } from '../bible/reference';
import { passageSnippet } from '../bible/selection';
import { useStudy } from '../study/store';
import { Button, cx } from './ui';

/** Bottom sheet for saving a passage into one or more collections, with an optional note. */
export function SaveSheet({ passageId, onClose }: { passageId: string; onClose: () => void }) {
  const st = useStudy();
  const collections = Object.values(st.collections).sort((a, b) => a.name.localeCompare(b.name));
  const [newName, setNewName] = useState('');
  const existingNote = collections.flatMap((c) => c.items).find((i) => i.passageId === passageId)?.note ?? '';
  const [note, setNote] = useState(existingNote);
  const has = (cid: string) => st.collections[cid]?.items.some((i) => i.passageId === passageId);

  const toggle = (cid: string) => (has(cid) ? st.removeFromCollection(cid, passageId) : st.saveToCollection(cid, passageId, note));
  const create = () => {
    if (!newName.trim()) return;
    const id = st.createCollection(newName);
    st.saveToCollection(id, passageId, note);
    setNewName('');
  };
  const done = () => {
    for (const c of collections) if (has(c.id)) st.setItemNote(c.id, passageId, note.trim());
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center" role="dialog" aria-label="Save to a collection">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/30" />
      <div className="rise relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-5 pb-8 shadow-2xl safe-bottom md:rounded-3xl">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" />
        <p className="font-serif text-lg font-semibold">Save {formatPassage(passageFromId(passageId))}</p>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{passageSnippet(passageId)}</p>

        <p className="mt-4 mb-2 text-xs font-bold uppercase tracking-wide text-muted">Collections</p>
        {collections.length === 0 && <p className="mb-2 text-sm text-muted">No collections yet. Create one below, for example “Prayer,” “Promises” or a study name.</p>}
        <div className="space-y-1.5">
          {collections.map((c) => (
            <button key={c.id} onClick={() => toggle(c.id)} aria-pressed={has(c.id)}
              className={cx('flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left', has(c.id) ? 'border-accent bg-accent-soft' : 'border-line hover:bg-sunk')}>
              <span className={cx('grid h-5 w-5 place-items-center rounded-md border text-xs', has(c.id) ? 'border-accent bg-accent text-surface' : 'border-line')}>{has(c.id) ? '✓' : ''}</span>
              <span className="flex-1 font-medium">{c.name}</span>
              <span className="text-xs text-muted">{c.items.length}</span>
            </button>
          ))}
        </div>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); create(); }}>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New collection name"
            className="min-h-11 flex-1 rounded-xl border border-line bg-paper px-3 text-sm" />
          <Button small type="submit" variant="secondary" disabled={!newName.trim()}>Create</Button>
        </form>

        <label htmlFor="save-note" className="mt-4 mb-1 block text-xs font-bold uppercase tracking-wide text-muted">Note (optional)</label>
        <textarea id="save-note" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Why this verse matters to you, or what to study next"
          className="w-full rounded-xl border border-line bg-paper p-3 text-sm" />

        <Button className="mt-4 w-full" onClick={done}>Done</Button>
      </div>
    </div>,
    document.body,
  );
}
