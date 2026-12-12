import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { translationNotesFor } from '../content/translationNotes';
import { currentTranslation, OMITTED_NOTE, passageVerses } from '../bible/bible';
import { formatPassage, parseReference, type Passage } from '../bible/reference';
import { BOOKS } from '../bible/books';
import { useStudy } from '../study/store';
import { isSelected, useSelection } from '../study/selection';
import { Badge, cx } from './ui';
import { REL_LABELS, type CrossRef, type RelType } from '../content/types';

/**
 * Verse-labelled Bible text. Verses can be tapped to select them (the action bar then offers save, memorize,
 * practice, copy and study) unless `selectable` is false.
 */
export function VerseBlock({ passage, className, compact, selectable = true }: { passage: Passage; className?: string; compact?: boolean; selectable?: boolean }) {
  const showNums = useStudy((s) => s.settings.showVerseNumbers);
  const selection = useSelection();
  const verses = passageVerses(passage);
  let lastChapter = -1;
  return (
    <p className={cx('scripture', compact && '!text-base !leading-relaxed', className)}>
      {verses.map((v, i) => {
        const showChapter = passage.segments.length > 1 && v.chapter !== lastChapter;
        lastChapter = v.chapter;
        const gap = i > 0 && verses[i - 1].verse + 1 !== v.verse;
        const on = selectable && isSelected(selection, v.book, v.chapter, v.verse);
        const tap = (e: React.SyntheticEvent) => { e.stopPropagation(); selection.toggle(v.book, v.chapter, v.verse); };
        return (
          <span key={`${v.chapter}:${v.verse}`}>
            {gap && <span className="text-muted"> … </span>}
            <span {...(selectable ? { role: 'button', tabIndex: 0, 'aria-pressed': on, onClick: tap, onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap(e)) } : {})}
              className={cx(selectable && 'cursor-pointer rounded box-decoration-clone transition-colors hover:bg-sunk', on && 'bg-accent-soft hover:bg-accent-soft')}>
              {showNums && <sup>{showChapter ? `${v.chapter}:${v.verse}` : v.verse}</sup>}
              {v.omitted ? <span className="font-sans text-sm italic text-muted" title={OMITTED_NOTE}>[verse {v.verse} not in the {currentTranslation().abbreviation}] </span> : <>{v.text}{' '}</>}
            </span>
          </span>
        );
      })}
    </p>
  );
}

/** Canonical passage display: reference + translation + verse-labelled text. */
export function PassageCard({ ref_, passage, children, onOpen }: { ref_?: string; passage?: Passage; children?: React.ReactNode; onOpen?: boolean }) {
  const p = passage ?? parseReference(ref_!);
  const nav = useNavigate();
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-2 flex items-center gap-2">
        <h3 className="flex-1 font-serif text-lg font-semibold">{formatPassage(p)}</h3>
        <Badge tone="scripture" title={currentTranslation().name}>{currentTranslation().abbreviation}</Badge>
      </div>
      <VerseBlock passage={p} />
      <TranslationNotes passage={p} />
      {children}
      {onOpen !== false && <StudyMenu passage={p} />}
    </div>
  );
}

/** One "Study" link that opens three ways in: the passage page, the whole chapter, or word study. */
export function StudyMenu({ passage }: { passage: Passage }) {
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  const seg = passage.segments[0];
  const items = [
    { label: 'Passage', desc: 'Cross-references, comparisons and notes', to: `/passage/${encodeURIComponent(passage.id)}` },
    { label: 'Chapter', desc: 'Read the whole chapter in the reader', to: `/read/${BOOKS[seg.book].code}/${seg.chapter}` },
    { label: 'Word study', desc: 'Hebrew and Greek behind each word', to: `/passage/${encodeURIComponent(passage.id)}?study=1` },
  ];
  return (
    <div className="mt-2">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="text-sm font-semibold text-accent">
        Study <span className={cx('inline-block transition', open && 'rotate-90')}>›</span>
      </button>
      {open && (
        <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
          {items.map((i) => (
            <button key={i.label} onClick={() => nav(i.to)} className="rounded-xl border border-line px-3 py-2 text-left hover:border-accent hover:bg-sunk">
              <span className="block text-sm font-semibold text-accent">{i.label}</span>
              <span className="block text-xs text-muted">{i.desc}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function RefButton({ refStr, passage, className }: { refStr?: string; passage?: Passage; className?: string }) {
  const nav = useNavigate();
  const p = passage ?? parseReference(refStr!);
  return (
    <button onClick={() => nav(`/passage/${encodeURIComponent(p.id)}`)} className={cx('font-semibold text-accent underline decoration-accent/30 underline-offset-2', className)}>
      {formatPassage(p)}
    </button>
  );
}

export const REL_TONE: Record<RelType, string> = {
  quotation: '#8a2c20', parallel: '#2f6b5a', allusion: '#6b4a8a', background: '#6d6556',
  fulfillment: '#a8741a', support: '#3d5f8f', tension: '#b0442f', alternate: '#4b5b8a',
  teaching: '#2f6b5a', typology: '#7a5a1e',
};

export function RelBadge({ type }: { type: RelType }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide"
      style={{ color: REL_TONE[type], background: `color-mix(in srgb, ${REL_TONE[type]} 13%, transparent)` }}>
      {REL_LABELS[type]}
    </span>
  );
}

/** One cross-reference: typed relationship, label, explanation, and the actual cited verses on demand. */
export function CrossRefItem({ x, defaultOpen, direction }: { x: CrossRef; defaultOpen?: boolean; direction?: 'in' | 'out' }) {
  const [open, setOpen] = useState(!!defaultOpen);
  const p = parseReference(x.ref);
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <RefButton passage={p} />
        <span className="text-sm text-muted">— {x.label}</span>
      </div>
      <div className="mt-1.5 flex flex-wrap gap-1">
        <RelBadge type={x.type} />
        {x.challenge && <Badge tone="bad">Challenge text</Badge>}
        {x.tradition && <Badge tone="interp">{x.tradition}</Badge>}
      </div>
      {x.note && <p className="mt-2 text-sm leading-relaxed text-ink/85">{x.note}</p>}
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="mt-2 text-sm font-semibold text-accent">
        {open ? 'Hide verses' : 'Show verses'}
      </button>
      {open && <VerseBlock passage={p} compact className="mt-2 border-t border-line pt-2" />}
    </div>
  );
}

/** Collapsible translation note(s) for any passage they touch, in every translation. */
export function TranslationNotes({ passage }: { passage: Passage }) {
  const notes = translationNotesFor(passage);
  if (!notes.length) return null;
  return (
    <div className="mt-3 space-y-2">
      {notes.map((n) => (
        <details key={n.id} className="group rounded-xl border border-gold/40 bg-gold/5">
          <summary className="flex cursor-pointer list-none items-center gap-2 p-3 text-sm">
            <span className="rounded-md bg-gold/15 px-1.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-wide text-gold">Translation note</span>
            <span className="flex-1 font-semibold">{n.title}</span>
            <span className="text-gold transition group-open:rotate-90">›</span>
          </summary>
          <div className="space-y-2 px-3 pb-3 text-sm leading-relaxed">
            {n.points.map((pt) => <p key={pt.label}><b>{pt.label}.</b> {pt.text}</p>)}
            {n.related && <Link to={`/topic/${n.related.topicId}`} className="inline-block font-semibold text-accent">Topic {n.related.topicId}: {n.related.label} →</Link>}
          </div>
        </details>
      ))}
    </div>
  );
}
