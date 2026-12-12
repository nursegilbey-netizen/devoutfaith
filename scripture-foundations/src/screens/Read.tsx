import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { chapterVerses, currentTranslation, OMITTED_NOTE } from '../bible/bible';
import { BOOKS, chapterCount } from '../bible/books';
import { formatPassage } from '../bible/reference';
import { selectionPassage, versesInChapter } from '../bible/selection';
import { StudyText } from '../components/WordStudy';
import { SaveSheet } from '../components/SaveSheet';
import { useStudy } from '../study/store';
import { Badge, Button, Card, Chip, cx, Header, Page } from '../components/ui';

const chapterName = (b: number, c: number) => `${BOOKS[b].name === 'Psalms' ? 'Psalm' : BOOKS[b].name} ${c}`;
const readPath = (b: number, c: number) => `/read/${BOOKS[b].code}/${c}`;

/** Book → chapter index, with a link back to where you left off. */
export function ReadIndex() {
  const pos = useStudy((s) => s.readerPos);
  const [open, setOpen] = useState<number | null>(pos?.book ?? null);
  const [filter, setFilter] = useState('');
  const nav = useNavigate();
  const q = filter.trim().toLowerCase();
  const books = BOOKS.filter((b) => !q || b.aliases.some((a) => a.startsWith(q)) || b.name.toLowerCase().includes(q));

  const section = (t: 'OT' | 'NT', label: string) => {
    const list = books.filter((b) => b.testament === t);
    if (!list.length) return null;
    return (
      <>
        <p className="mt-5 mb-2 text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {list.map((b) => (
            <div key={b.code}>
              <button onClick={() => (chapterCount(b.index) === 1 ? nav(readPath(b.index, 1)) : setOpen(open === b.index ? null : b.index))}
                aria-expanded={open === b.index}
                className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-sunk">
                <span className="flex-1 font-medium">{b.name}</span>
                <span className="text-xs text-muted">{chapterCount(b.index)} {chapterCount(b.index) === 1 ? 'chapter' : 'chapters'}</span>
                {chapterCount(b.index) > 1 && <span className={cx('text-muted transition', open === b.index && 'rotate-90')}>›</span>}
              </button>
              {open === b.index && (
                <div className="grid grid-cols-6 gap-1.5 px-4 pb-4 sm:grid-cols-10">
                  {Array.from({ length: chapterCount(b.index) }, (_, i) => i + 1).map((c) => (
                    <Link key={c} to={readPath(b.index, c)}
                      className={cx('grid h-10 place-items-center rounded-lg border text-sm font-medium hover:border-accent hover:text-accent',
                        pos?.book === b.index && pos.chapter === c ? 'border-accent bg-accent-soft text-accent' : 'border-line')}>
                      {c}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </>
    );
  };

  return (
    <>
      <Header title="Read the Bible" subtitle={currentTranslation().name} />
      <Page>
        {pos && (
          <Card onClick={() => nav(readPath(pos.book, pos.chapter))} className="mb-1">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Continue reading</p>
            <p className="mt-0.5 font-serif text-xl font-semibold">{chapterName(pos.book, pos.chapter)}</p>
          </Card>
        )}
        <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a book" aria-label="Find a book"
          className="mt-3 min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm" />
        {section('OT', 'Old Testament')}
        {section('NT', 'New Testament')}
        {!books.length && <p className="mt-4 text-sm text-muted">No book matches “{filter}”.</p>}
      </Page>
    </>
  );
}

/** One chapter: tap verses to select them, then save, memorize, copy or open them. */
export function Reader() {
  const { book: code = 'GEN', chapter: ch = '1' } = useParams();
  const nav = useNavigate();
  const st = useStudy();
  const b = Math.max(0, BOOKS.findIndex((x) => x.code === code));
  const c = Math.min(Math.max(1, Number(ch) || 1), chapterCount(b));
  const verses = chapterVerses(b, c);
  const [selected, setSelected] = useState<number[]>([]);
  const [study, setStudy] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { st.setReaderPos({ book: b, chapter: c }); setSelected([]); }, [b, c]); // eslint-disable-line react-hooks/exhaustive-deps

  const savedIds = useMemo(() => Object.values(st.collections).flatMap((col) => col.items.map((i) => i.passageId)), [st.collections]);
  const saved = useMemo(() => versesInChapter(savedIds, b, c), [savedIds, b, c]);
  const memorized = useMemo(() => versesInChapter(Object.keys(st.memorize), b, c), [st.memorize, b, c]);
  const sel = selectionPassage(b, c, selected);
  const inMemorize = !!(sel && st.memorize[sel.id]);

  const go = (delta: number) => {
    let nb = b, nc = c + delta;
    if (nc < 1) { if (b === 0) return; nb = b - 1; nc = chapterCount(nb); }
    if (nc > chapterCount(b)) { if (b === BOOKS.length - 1) return; nb = b + 1; nc = 1; }
    nav(readPath(nb, nc));
  };
  const toggle = (v: number) => setSelected((s) => (s.includes(v) ? s.filter((x) => x !== v) : [...s, v]));
  const copy = async () => {
    if (!sel) return;
    const text = verses.filter((v) => selected.includes(v.verse) && !v.omitted).map((v) => v.text).join(' ');
    try {
      await navigator.clipboard.writeText(`${text} — ${formatPassage(sel)} (${currentTranslation().abbreviation})`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <>
      <Header title={chapterName(b, c)} subtitle={currentTranslation().name} back="/read"
        right={<Badge tone="scripture">{currentTranslation().abbreviation}</Badge>} />
      <Page className={sel ? 'pb-48 md:pb-32' : undefined}>
        <div className="mb-3 flex items-center gap-2">
          <Chip active={!study} onClick={() => setStudy(false)}>Read</Chip>
          <Chip active={study} onClick={() => { setStudy(true); setSelected([]); }}>Word study</Chip>
          <div className="flex-1" />
          <button onClick={() => go(-1)} aria-label="Previous chapter" className="grid h-9 w-9 place-items-center rounded-full border border-line hover:bg-sunk">‹</button>
          <button onClick={() => go(1)} aria-label="Next chapter" className="grid h-9 w-9 place-items-center rounded-full border border-line hover:bg-sunk">›</button>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4 md:p-6">
          {study ? (
            <>
              <StudyText verses={verses.map((v) => ({ b, c, v: v.verse }))} />
              <p className="mt-3 border-t border-line pt-2 text-xs text-muted">Tap an underlined word for its Hebrew or Greek. Word study uses the King James Version.</p>
            </>
          ) : (
            <p className="scripture">
              {verses.map((v) => {
                const on = selected.includes(v.verse);
                return (
                  <span key={v.verse} role="button" tabIndex={0} aria-pressed={on}
                    onClick={() => toggle(v.verse)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(v.verse))}
                    className={cx('cursor-pointer rounded box-decoration-clone px-0.5 transition-colors hover:bg-sunk',
                      on && 'bg-accent-soft hover:bg-accent-soft',
                      !on && memorized.has(v.verse) && 'bg-gold/15',
                      saved.has(v.verse) && 'underline decoration-accent/40 decoration-dotted underline-offset-4')}>
                    <sup>{v.verse}</sup>
                    {v.omitted ? <i className="font-sans text-sm text-muted" title={OMITTED_NOTE}>[not in the {currentTranslation().abbreviation}] </i> : <>{v.text}{' '}</>}
                  </span>
                );
              })}
            </p>
          )}
        </div>

        {!study && (
          <p className="mt-2 text-xs text-muted">
            Tap verses to select them. <span className="underline decoration-accent/40 decoration-dotted underline-offset-4">Dotted underline</span>: saved in a collection. <span className="rounded bg-gold/15 px-1">Shaded</span>: on your memorize list.
          </p>
        )}

        <div className="mt-4 flex gap-2">
          <Button small variant="secondary" onClick={() => go(-1)} disabled={b === 0 && c === 1}>‹ Previous</Button>
          <div className="flex-1" />
          <Button small variant="secondary" onClick={() => go(1)} disabled={b === BOOKS.length - 1 && c === chapterCount(b)}>Next ›</Button>
        </div>
      </Page>

      {sel && (
        <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 px-3 md:bottom-4">
          <div className="rise mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-3 shadow-xl">
            <div className="mb-2 flex items-center gap-2">
              <p className="flex-1 font-semibold">{formatPassage(sel)}</p>
              <button onClick={() => setSelected([])} aria-label="Clear selection" className="grid h-8 w-8 place-items-center rounded-full hover:bg-sunk">✕</button>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              <ActionBtn primary onClick={() => setSaving(sel.id)}>Save</ActionBtn>
              <ActionBtn primary={!inMemorize} onClick={() => (inMemorize ? nav('/saved') : st.memorizeAdd([sel.id]))}>{inMemorize ? '✓ Added' : 'Memorize'}</ActionBtn>
              <ActionBtn onClick={() => nav(`/practice/${encodeURIComponent(sel.id)}`)}>Practice</ActionBtn>
              <ActionBtn onClick={copy}>{copied ? 'Copied' : 'Copy'}</ActionBtn>
              <ActionBtn onClick={() => nav(`/passage/${encodeURIComponent(sel.id)}`)}>Study</ActionBtn>
            </div>
          </div>
        </div>
      )}
      {saving && <SaveSheet passageId={saving} onClose={() => setSaving(null)} />}
    </>
  );
}

function ActionBtn({ children, onClick, primary }: { children: ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button onClick={onClick}
      className={cx('min-h-10 rounded-xl px-1 text-[0.8rem] font-semibold', primary ? 'bg-accent text-surface hover:opacity-90 dark:text-paper' : 'bg-sunk text-ink hover:bg-line')}>
      {children}
    </button>
  );
}
