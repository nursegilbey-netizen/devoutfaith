import { Fragment, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { translationData } from '../bible/bible';
import { BOOKS } from '../bible/books';
import { entry, loadStudyData, shortGloss, studyLoaded, verseTags } from '../bible/strongs';
import { useStudy } from '../study/store';
import { cx } from './ui';

export function useStudyData() {
  const [ready, setReady] = useState(studyLoaded());
  const [error, setError] = useState('');
  useEffect(() => { if (!ready) loadStudyData().then(() => setReady(true)).catch((e) => setError(String(e?.message ?? e))); }, []);
  return { ready, error };
}

const kjvText = (b: number, c: number, v: number) => translationData('KJV')?.b[b]?.[c - 1]?.[v - 1] ?? '';

/** Strong's numbers in a derivation like "from G3441 and G1096" become tappable. */
function Linkify({ text, onOpen }: { text: string; onOpen: (id: string) => void }) {
  return (
    <>
      {text.split(/\b([GH]\d{1,4})\b/).map((part, i) =>
        /^[GH]\d+$/.test(part) ? (
          <button key={i} onClick={() => onOpen(part)} className="font-semibold text-accent underline decoration-accent/30">{part}</button>
        ) : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

/** A full dictionary entry: modern definition first, then Strong's. */
export function LexEntryView({ id, onOpen, compact }: { id: string; onOpen: (id: string) => void; compact?: boolean }) {
  const [more, setMore] = useState(false);
  const e = entry(id);
  if (!e) return <p className="text-sm text-muted">No dictionary entry for {id}.</p>;
  const hebrew = id[0] === 'H';
  const glosses = [...new Set((e.g ?? []).map((g) => g.split(':').pop()!.trim()).filter(Boolean))];
  const md = e.md ?? [];
  const LIMIT = 5;
  return (
    <div>
      <div className="flex items-baseline gap-3">
        <span lang={hebrew ? 'he' : 'grc'} dir={hebrew ? 'rtl' : 'ltr'} className={cx('font-serif leading-none', compact ? 'text-3xl' : 'text-4xl')}>{e.w}</span>
        <span className="flex-1" />
        <span className="rounded-md bg-sunk px-2 py-1 text-xs font-bold tabular-nums">{id}</span>
      </div>
      <p className="mt-2 text-sm text-muted">
        {[e.x, e.p && `(${e.p})`, e.pos, e.aram && 'Aramaic'].filter(Boolean).join(' · ')}
      </p>
      {glosses.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {glosses.map((g) => <span key={g} className="rounded-full bg-gold/15 px-2.5 py-0.5 text-sm font-semibold text-ink">{g}</span>)}
        </div>
      )}

      {md.length > 0 && (
        <section className="mt-4">
          <h4 className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Meaning · {hebrew ? 'Brown-Driver-Briggs' : 'Abbott-Smith'}</h4>
          <div className="mt-1 space-y-1 text-[0.95rem] leading-relaxed">
            {(more ? md : md.slice(0, LIMIT)).map((l, i) => (
              <p key={i} className={cx(/^\(?[a-z0-9]{1,3}[).]/i.test(l) && 'pl-3')}>{l}</p>
            ))}
          </div>
          {md.length > LIMIT && (
            <button onClick={() => setMore(!more)} className="mt-1 text-sm font-semibold text-accent">{more ? 'Show less' : `Show full entry (${md.length - LIMIT} more lines)`}</button>
          )}
        </section>
      )}

      <section className="mt-4 rounded-xl bg-sunk p-3">
        <h4 className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Strong’s dictionary (1890)</h4>
        {e.sd && <p className="mt-1 text-sm leading-relaxed">{e.sd}</p>}
        {e.der && <p className="mt-2 text-sm"><span className="text-muted">Origin: </span><Linkify text={e.der} onOpen={onOpen} /></p>}
        {e.kjv && <p className="mt-1 text-sm"><span className="text-muted">KJV translates it: </span>{e.kjv}</p>}
      </section>

      {e.occ !== undefined && (
        <p className="mt-3 text-sm text-muted">Tagged {e.occ.toLocaleString()} time{e.occ === 1 ? '' : 's'} in the KJV{e.vc && e.vc !== e.occ ? `, in ${e.vc.toLocaleString()} verses` : ''}.</p>
      )}
    </div>
  );
}

/** Panel that slides up when a word is tapped. */
export function WordSheet({ ids, phrase, onClose }: { ids: string[]; phrase: string; onClose: () => void }) {
  const [stack, setStack] = useState<string[]>([]);
  const nav = useNavigate();
  const shown = stack.length ? [stack[stack.length - 1]] : ids;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-label={`Word study: ${phrase}`}>
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/30" />
      <div className="rise relative max-h-[78vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-surface p-5 pb-8 shadow-2xl safe-bottom">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line" />
        <div className="mb-3 flex items-center gap-2">
          {stack.length > 0 && <button onClick={() => setStack(stack.slice(0, -1))} className="text-sm font-semibold text-accent">‹ Back</button>}
          <p className="flex-1 font-serif text-lg">“{phrase}”</p>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full hover:bg-sunk" aria-label="Close">✕</button>
        </div>
        <div className="space-y-5">
          {shown.map((id) => (
            <div key={id} className="border-t border-line pt-4 first:border-0 first:pt-0">
              <LexEntryView id={id} onOpen={(r) => setStack([...stack, r])} compact />
              <button onClick={() => { onClose(); nav(`/word/${id}`); }}
                className="mt-4 w-full rounded-xl bg-sunk py-3 text-sm font-semibold text-ink hover:bg-line">
                Every verse with {id} →
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** KJV verses with every tagged word or phrase tappable (hover shows a preview on desktop). */
export function StudyText({ verses, highlight }: { verses: { b: number; c: number; v: number }[]; highlight?: (b: number, c: number, v: number) => [number, number][] }) {
  const { ready, error } = useStudyData();
  const showNums = useStudy((s) => s.settings.showVerseNumbers);
  const [open, setOpen] = useState<{ ids: string[]; phrase: string } | null>(null);
  if (error) return <p className="text-sm text-bad">Couldn’t load word study data: {error}</p>;
  if (!ready) return <p className="text-sm text-muted">Loading Hebrew and Greek…</p>;
  return (
    <>
      <p className="scripture">
        {verses.map(({ b, c, v }) => {
          const words = kjvText(b, c, v).split(/\s+/);
          const phrases = verseTags(b, c, v);
          const hl = highlight?.(b, c, v) ?? [];
          const at = new Map(phrases.map((p) => [p.start, p]));
          const out: React.ReactNode[] = [];
          for (let i = 0; i < words.length; i++) {
            const p = at.get(i);
            if (p && p.nums.length) {
              const text = words.slice(p.start, p.end + 1).join(' ');
              const mark = hl.some(([s, e]) => s <= p.start && p.end <= e);
              out.push(
                <span key={i} className="group relative">
                  <button onClick={() => setOpen({ ids: p.nums, phrase: text.replace(/[,.;:!?]+$/, '') })}
                    className={cx('rounded-sm text-left decoration-gold/60 decoration-dotted underline-offset-4 hover:bg-gold/10 [text-decoration-line:underline]', mark && 'bg-gold/25')}>
                    {text}
                  </button>
                  <span role="tooltip" className="pointer-events-none absolute bottom-full left-0 z-20 mb-1 hidden w-max max-w-[18rem] rounded-lg bg-ink px-2.5 py-1.5 font-sans text-xs leading-snug text-paper shadow-lg [@media(hover:hover)]:group-hover:block">
                    {p.nums.map((n) => <span key={n} className="block">{shortGloss(n)}</span>)}
                  </span>{' '}
                </span>,
              );
              i = p.end;
            } else out.push(<span key={i}>{words[i]} </span>);
          }
          return (
            <span key={`${b}.${c}.${v}`}>
              {showNums && <sup>{v}</sup>}
              {out}
            </span>
          );
        })}
      </p>
      {open && <WordSheet ids={open.ids} phrase={open.phrase} onClose={() => setOpen(null)} />}
    </>
  );
}

export const refLabel = (b: number, c: number, v: number) => `${BOOKS[b].name === 'Psalms' ? 'Psalm' : BOOKS[b].name} ${c}:${v}`;
export { Link };
