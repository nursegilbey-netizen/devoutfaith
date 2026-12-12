import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { formatPassage, passageFromId } from '../bible/reference';
import { passageSnippet } from '../bible/selection';
import { memorizationPassages } from '../content';
import { whenAgain, cardId } from '../study/scheduler';
import { collectionsWith, dueCardIds, memorizeStatus, useStudy, type MemorizeStatus } from '../study/store';
import { Badge, Button, Card, Chip, cx, Header, Page } from '../components/ui';
import { SaveSheet } from '../components/SaveSheet';

const STATUS: Record<MemorizeStatus, { label: string; tone: 'bad' | 'gold' | 'ok' }> = {
  due: { label: 'Due', tone: 'bad' },
  learning: { label: 'Learning', tone: 'gold' },
  memorized: { label: 'Memorized', tone: 'ok' },
};

const refOf = (id: string) => { try { return formatPassage(passageFromId(id)); } catch { return id; } };

/** My verses: the personal memorize list and saved collections. */
export default function Saved() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'collections' ? 'collections' : 'memorize';
  return (
    <>
      <Header title="My verses">
        <div className="mx-auto flex max-w-2xl gap-1.5 px-4 pb-3">
          <Chip active={tab === 'memorize'} onClick={() => setParams({}, { replace: true })}>Memorize</Chip>
          <Chip active={tab === 'collections'} onClick={() => setParams({ tab: 'collections' }, { replace: true })}>Collections</Chip>
        </div>
      </Header>
      <Page>{tab === 'memorize' ? <MemorizeList /> : <CollectionList />}</Page>
    </>
  );
}

function MemorizeList() {
  const st = useStudy();
  const nav = useNavigate();
  const [filter, setFilter] = useState<MemorizeStatus | 'all'>('all');
  const [col, setCol] = useState('');
  const curriculum = useMemo(() => new Set(memorizationPassages().map((p) => p.id)), []);
  const now = new Date();
  const entries = Object.entries(st.memorize)
    .map(([id, e]) => ({ id, e, status: memorizeStatus(id, st, now) }))
    .sort((a, b) => b.e.addedAt.localeCompare(a.e.addedAt));
  const counts = { due: 0, learning: 0, memorized: 0 } as Record<MemorizeStatus, number>;
  entries.forEach((x) => counts[x.status]++);
  const inCol = col ? new Set(st.collections[col]?.items.map((i) => i.passageId)) : null;
  const shown = entries.filter((x) => (filter === 'all' || x.status === filter) && (!inCol || inCol.has(x.id)));
  const dueNow = dueCardIds(st).length;

  if (!entries.length) {
    return (
      <Card className="text-center">
        <p className="font-serif text-xl font-semibold">Your memorize list is empty</p>
        <p className="mt-2 text-sm text-muted">Open the Bible, tap any verse, and choose Memorize. Your verses join the same spaced review as your lessons.</p>
        <Button className="mt-4" onClick={() => nav('/read')}>Read the Bible</Button>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-3 grid grid-cols-3 gap-2 text-center">
        {(['due', 'learning', 'memorized'] as const).map((s) => (
          <Card key={s} onClick={() => setFilter(filter === s ? 'all' : s)} className={cx('p-3', filter === s && 'border-accent')}>
            <p className="text-2xl font-semibold tabular-nums">{counts[s]}</p>
            <p className="text-xs text-muted">{STATUS[s].label}</p>
          </Card>
        ))}
      </div>
      {dueNow > 0 && <Button className="mb-3 w-full" onClick={() => nav('/review')}>Review now ({dueNow} due)</Button>}

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <Chip active={filter === 'all'} onClick={() => setFilter('all')}>All ({entries.length})</Chip>
        {Object.keys(st.collections).length > 0 && (
          <select value={col} onChange={(e) => setCol(e.target.value)} aria-label="Filter by collection"
            className="min-h-9 rounded-full border border-line bg-surface px-3 text-sm">
            <option value="">Any collection</option>
            {Object.values(st.collections).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}
      </div>

      <div className="space-y-2">
        {shown.map(({ id, e, status }) => {
          const card = st.cards[cardId('text', id)];
          return (
            <Card key={id}>
              <div className="flex items-start gap-2">
                <Link to={`/passage/${encodeURIComponent(id)}`} className="min-w-0 flex-1">
                  <p className="font-semibold text-accent">{refOf(id)}</p>
                  <p className="mt-0.5 line-clamp-2 font-serif text-sm text-ink/85">{passageSnippet(id)}</p>
                </Link>
                <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                {card && status !== 'due' && <span>Next review: {whenAgain(new Date(card.due), now).toLowerCase()}</span>}
                {collectionsWith(id, st.collections).map((c) => <Link key={c.id} to={`/collection/${c.id}`} className="text-accent">#{c.name}</Link>)}
                <span className="flex-1" />
                <Link to={`/practice/${encodeURIComponent(id)}`} className="rounded-full bg-accent px-3 py-1 font-semibold text-surface dark:text-paper">Practice</Link>
                <button onClick={() => st.setMemorized(id, !e.memorizedAt)} className="font-semibold text-accent">
                  {e.memorizedAt ? 'Unmark memorized' : 'Mark memorized'}
                </button>
                <button onClick={() => st.memorizeRemove(id, curriculum.has(id))} className="font-semibold text-bad">Remove</button>
              </div>
            </Card>
          );
        })}
        {!shown.length && <p className="text-sm text-muted">No verses match this filter.</p>}
      </div>
    </>
  );
}

function CollectionList() {
  const st = useStudy();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const list = Object.values(st.collections).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { const id = st.createCollection(name); setName(''); nav(`/collection/${id}`); } }}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New collection: a topic, category or study"
          className="min-h-11 flex-1 rounded-xl border border-line bg-surface px-3 text-sm" />
        <Button small type="submit" disabled={!name.trim()}>Create</Button>
      </form>
      {!list.length && (
        <Card className="text-center">
          <p className="font-serif text-xl font-semibold">No collections yet</p>
          <p className="mt-2 text-sm text-muted">Group verses by topic, category or a study you’re working through. Tap any verse in the Bible reader and choose Save.</p>
        </Card>
      )}
      <div className="space-y-2">
        {list.map((c) => (
          <Card key={c.id} onClick={() => nav(`/collection/${c.id}`)}>
            <div className="flex items-center gap-2">
              <p className="flex-1 font-semibold">{c.name}</p>
              <span className="text-xs text-muted">{c.items.length} {c.items.length === 1 ? 'verse' : 'verses'}</span>
            </div>
            {c.description && <p className="mt-0.5 text-sm text-muted">{c.description}</p>}
          </Card>
        ))}
      </div>
    </>
  );
}

/** One collection: its verses with notes, reordering, and memorize-all. */
export function CollectionView() {
  const { id = '' } = useParams();
  const st = useStudy();
  const nav = useNavigate();
  const c = st.collections[id];
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(c?.name ?? '');
  const [desc, setDesc] = useState(c?.description ?? '');
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [saving, setSaving] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!c) return <><Header title="Collection" back="/saved?tab=collections" /><Page><p>This collection no longer exists.</p></Page></>;
  const notMemorizing = c.items.filter((i) => !st.memorize[i.passageId]).map((i) => i.passageId);

  return (
    <>
      <Header title={c.name} subtitle={`${c.items.length} ${c.items.length === 1 ? 'verse' : 'verses'}`} back="/saved?tab=collections"
        right={<button onClick={() => { setName(c.name); setDesc(c.description ?? ''); setEditing(!editing); }} className="text-sm font-semibold text-accent">{editing ? 'Cancel' : 'Edit'}</button>} />
      <Page>
        {editing ? (
          <Card className="mb-3 space-y-2">
            <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Collection name" className="min-h-11 w-full rounded-xl border border-line bg-paper px-3" />
            <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} placeholder="Description (optional)" className="w-full rounded-xl border border-line bg-paper p-3 text-sm" />
            <div className="flex gap-2">
              <Button small onClick={() => { st.updateCollection(c.id, { name, description: desc.trim() || undefined }); setEditing(false); }}>Save</Button>
              <div className="flex-1" />
              {confirmDelete
                ? <Button small variant="danger" onClick={() => { st.deleteCollection(c.id); nav('/saved?tab=collections', { replace: true }); }}>Delete for good</Button>
                : <Button small variant="ghost" onClick={() => setConfirmDelete(true)}>Delete collection</Button>}
            </div>
          </Card>
        ) : c.description && <p className="mb-3 text-sm text-muted">{c.description}</p>}

        {notMemorizing.length > 0 && (
          <Button small variant="secondary" className="mb-3" onClick={() => st.memorizeAdd(notMemorizing)}>
            Memorize all ({notMemorizing.length} not yet on your list)
          </Button>
        )}

        {!c.items.length && <p className="text-sm text-muted">No verses yet. In the Bible reader, tap verses and choose Save.</p>}
        <div className="space-y-2">
          {c.items.map((item, idx) => {
            const status = st.memorize[item.passageId] ? memorizeStatus(item.passageId, st) : null;
            return (
              <Card key={item.passageId}>
                <div className="flex items-start gap-2">
                  <Link to={`/passage/${encodeURIComponent(item.passageId)}`} className="min-w-0 flex-1">
                    <p className="font-semibold text-accent">{refOf(item.passageId)}</p>
                    <p className="mt-0.5 font-serif text-sm text-ink/85">{passageSnippet(item.passageId, 400)}</p>
                  </Link>
                  {status && <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>}
                </div>
                {noteFor === item.passageId ? (
                  <div className="mt-2">
                    <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)} rows={2} autoFocus aria-label="Note" className="w-full rounded-xl border border-line bg-paper p-2 text-sm" />
                    <div className="mt-1 flex gap-2">
                      <Button small onClick={() => { st.setItemNote(c.id, item.passageId, noteText.trim()); setNoteFor(null); }}>Save note</Button>
                      <Button small variant="ghost" onClick={() => setNoteFor(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : item.note && <p className="mt-2 rounded-lg bg-sunk px-3 py-2 text-sm">{item.note}</p>}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <button onClick={() => { setNoteFor(item.passageId); setNoteText(item.note ?? ''); }} className="font-semibold text-accent">{item.note ? 'Edit note' : 'Add note'}</button>
                  {!status && <button onClick={() => st.memorizeAdd([item.passageId])} className="font-semibold text-accent">Memorize</button>}
                  <Link to={`/practice/${encodeURIComponent(item.passageId)}`} className="font-semibold text-accent">Practice</Link>
                  <button onClick={() => setSaving(item.passageId)} className="font-semibold text-accent">Collections…</button>
                  <span className="flex-1" />
                  <button onClick={() => st.moveItem(c.id, item.passageId, -1)} disabled={idx === 0} aria-label="Move up" className="grid h-7 w-7 place-items-center rounded-full border border-line disabled:opacity-30">↑</button>
                  <button onClick={() => st.moveItem(c.id, item.passageId, 1)} disabled={idx === c.items.length - 1} aria-label="Move down" className="grid h-7 w-7 place-items-center rounded-full border border-line disabled:opacity-30">↓</button>
                  <button onClick={() => st.removeFromCollection(c.id, item.passageId)} className="font-semibold text-bad">Remove</button>
                </div>
              </Card>
            );
          })}
        </div>
      </Page>
      {saving && <SaveSheet passageId={saving} onClose={() => setSaving(null)} />}
    </>
  );
}
