import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { chapterVerses, currentTranslation } from '../bible/bible';
import { formatPassage } from '../bible/reference';
import { selectionPassage } from '../bible/selection';
import { useSelection } from '../study/selection';
import { useStudy } from '../study/store';
import { SaveSheet } from './SaveSheet';
import { cx } from './ui';

/** Appears whenever verses are selected anywhere in the app: save, memorize, practice, copy or study them. */
export function VerseActionBar() {
  const { book, chapter, verses, clear } = useSelection();
  const st = useStudy();
  const nav = useNavigate();
  const loc = useLocation();
  const [saving, setSaving] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { clear(); }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const sel = verses.length ? selectionPassage(book, chapter, verses) : null;
  if (!sel && !saving) return null;
  const inMemorize = !!(sel && st.memorize[sel.id]);
  const copy = async () => {
    if (!sel) return;
    const text = chapterVerses(book, chapter).filter((v) => verses.includes(v.verse) && !v.omitted).map((v) => v.text).join(' ');
    try {
      await navigator.clipboard.writeText(`${text} — ${formatPassage(sel)} (${currentTranslation().abbreviation})`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* clipboard unavailable */ }
  };

  return (
    <>
      {sel && (
        <div className="fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-40 px-3 md:bottom-4">
          <div className="rise mx-auto max-w-2xl rounded-2xl border border-line bg-surface p-3 shadow-xl">
            <div className="mb-2 flex items-center gap-2">
              <p className="flex-1 font-semibold">{formatPassage(sel)}</p>
              <button onClick={clear} aria-label="Clear selection" className="grid h-8 w-8 place-items-center rounded-full hover:bg-sunk">✕</button>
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
