import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { translationData } from '../bible/bible';
import { BOOKS } from '../bible/books';
import { passageId } from '../bible/reference';
import { concordance, entry, normStrongs } from '../bible/strongs';
import { LexEntryView, useStudyData, refLabel } from '../components/WordStudy';
import { Button, Chip, Header, Page, SectionTitle } from '../components/ui';

const PAGE = 60;

export default function Word() {
  const { id: raw = '' } = useParams();
  const id = normStrongs(raw);
  const nav = useNavigate();
  const { ready, error } = useStudyData();
  const [limit, setLimit] = useState(PAGE);
  const [book, setBook] = useState<number | 'all'>('all');
  const occ = useMemo(() => (ready ? concordance(id) : []), [ready, id]);
  const books = useMemo(() => [...new Set(occ.map((o) => o.b))], [occ]);
  const list = book === 'all' ? occ : occ.filter((o) => o.b === book);
  const e = ready ? entry(id) : undefined;

  return (
    <>
      <Header title={e ? `${e.w} · ${id}` : id} subtitle="Strong’s dictionary and concordance" back />
      <Page>
        {error && <p className="text-bad">{error}</p>}
        {!ready && !error && <p className="text-muted">Loading Hebrew and Greek…</p>}
        {ready && (
          <>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <LexEntryView id={id} onOpen={(r) => nav(`/word/${r}`)} />
            </div>

            <SectionTitle>{occ.length.toLocaleString()} verse{occ.length === 1 ? '' : 's'} in the KJV</SectionTitle>
            {books.length > 1 && (
              <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
                <Chip active={book === 'all'} onClick={() => { setBook('all'); setLimit(PAGE); }}>All books</Chip>
                {books.map((b) => (
                  <Chip key={b} active={book === b} onClick={() => { setBook(b); setLimit(PAGE); }}>
                    {BOOKS[b].name} ({occ.filter((o) => o.b === b).length})
                  </Chip>
                ))}
              </div>
            )}
            <div className="space-y-2">
              {list.slice(0, limit).map((o) => {
                const words = (translationData('KJV')?.b[o.b][o.c - 1][o.v - 1] ?? '').split(/\s+/);
                const hit = (i: number) => o.spans.some(([s, e2]) => i >= s && i <= e2);
                return (
                  <Link key={`${o.b}.${o.c}.${o.v}`} to={`/passage/${encodeURIComponent(passageId([{ book: o.b, chapter: o.c, start: o.v, end: o.v }]))}?study=1`}
                    className="block rounded-xl border border-line bg-surface p-3">
                    <p className="text-sm font-semibold text-accent">{refLabel(o.b, o.c, o.v)}</p>
                    <p className="font-serif text-[0.95rem] leading-relaxed">
                      {words.map((w, i) => <span key={i} className={hit(i) ? 'rounded bg-gold/25 font-semibold' : undefined}>{w} </span>)}
                    </p>
                  </Link>
                );
              })}
            </div>
            {list.length > limit && <Button variant="secondary" className="mt-3 w-full" onClick={() => setLimit(limit + PAGE)}>Show more ({list.length - limit} left)</Button>}
          </>
        )}
      </Page>
    </>
  );
}
