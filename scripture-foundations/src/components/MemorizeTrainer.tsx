import { useMemo, useState } from 'react';
import { passageVerses } from '../bible/bible';
import { chunkVerses } from '../study/text';
import { formatPassage, type Passage } from '../bible/reference';
import { ReadChunks, ProgressiveHide, PhraseOrder, TypedRecall, RefRecall } from './memorize';
import { Badge, Chip, cx, pct } from './ui';

type Mode = 'read' | 'hide' | 'order' | 'type' | 'ref';
const MODES: { id: Mode; label: string }[] = [
  { id: 'read', label: 'Read & chunk' }, { id: 'hide', label: 'Hide words' }, { id: 'order', label: 'Order phrases' }, { id: 'type', label: 'Type it' }, { id: 'ref', label: 'Reference' },
];

/** The five memorization exercises, used in lessons and for any verse on the memorize list. */
export function MemorizeTrainer({ passages, onTyped, onRef, typed, refs }: {
  passages: Passage[]; onTyped: (p: Passage, a: number, whole: boolean) => void; onRef: (p: Passage, s: number) => void; typed: Record<string, number>; refs: Record<string, number>;
}) {
  const [pi, setPi] = useState(0);
  const [mode, setMode] = useState<Mode>('read');
  const p = passages[pi];
  // Ordering needs at least three phrases to be a real exercise.
  const modes = useMemo(() => MODES.filter((m) => m.id !== 'order' || chunkVerses(passageVerses(p)).length >= 3), [p.id]);
  const active = modes.some((m) => m.id === mode) ? mode : 'read';
  return (
    <div>
      {passages.length > 1 && (
        <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
          {passages.map((x, i) => <Chip key={x.id} active={i === pi} onClick={() => setPi(i)}>{formatPassage(x)}</Chip>)}
        </div>
      )}
      <div className={cx('mb-4 grid gap-1 rounded-xl bg-sunk p-1', modes.length === 5 ? 'grid-cols-5' : 'grid-cols-4')}>
        {modes.map((m) => (
          <button key={m.id} onClick={() => setMode(m.id)} aria-pressed={active === m.id}
            className={cx('rounded-lg px-1 py-2 text-[0.7rem] font-semibold leading-tight', active === m.id ? 'bg-surface text-ink shadow-sm' : 'text-muted')}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="mb-3 flex gap-2 text-xs">
        <Badge tone={typed[p.id] !== undefined ? (typed[p.id] >= 0.85 ? 'ok' : 'gold') : 'neutral'}>Typed: {pct(typed[p.id])}</Badge>
        <Badge tone={refs[p.id] !== undefined ? (refs[p.id] === 1 ? 'ok' : 'gold') : 'neutral'}>Reference: {pct(refs[p.id])}</Badge>
      </div>
      <div key={`${p.id}-${active}`}>
        {active === 'read' && <><p className="mb-2 font-serif text-lg font-semibold">{formatPassage(p)}</p><ReadChunks passage={p} /></>}
        {active === 'hide' && <><p className="mb-2 font-serif text-lg font-semibold">{formatPassage(p)}</p><ProgressiveHide passage={p} /></>}
        {active === 'order' && <><p className="mb-2 font-serif text-lg font-semibold">{formatPassage(p)}</p><PhraseOrder passage={p} /></>}
        {active === 'type' && <TypedRecall passage={p} onResult={(a, whole) => onTyped(p, a, whole)} />}
        {active === 'ref' && <RefRecall passage={p} onResult={(g) => onRef(p, g.score)} />}
      </div>
    </div>
  );
}

