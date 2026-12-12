import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPassage, passageFromId } from '../bible/reference';
import { lessonForQuestion, questionById } from '../content';
import { cardKey, cardKind, newCard, Rating, suggestRating, whenAgain, type Grade } from '../study/scheduler';
import { RatingButtons } from '../components/RatingButtons';
import { dueCardIds, kindLabel, useStudy } from '../study/store';
import { Badge, Button, Card, cx, Header, Page, pct } from '../components/ui';
import { RefRecall, TypedRecall, ProgressiveHide } from '../components/memorize';
import { MCQuestion } from '../components/assess';
import { VerseBlock } from '../components/Scripture';

export default function Review() {
  const st = useStudy();
  const nav = useNavigate();
  // Freeze the queue at session start so re-scheduled learning cards don't jump around mid-session.
  const [queue] = useState(() => dueCardIds(useStudy.getState()));
  const [i, setI] = useState(0);
  const [score, setScore] = useState<number | undefined>();
  const [done, setDone] = useState<{ id: string; rating: Grade }[]>([]);
  const id = queue[i];

  const counts = useMemo(() => {
    const c = { text: 0, ref: 0, q: 0 };
    queue.forEach((q) => c[cardKind(q)]++);
    return c;
  }, [queue]);

  if (!queue.length || i >= queue.length) {
    const ok = done.filter((d) => d.rating !== Rating.Again).length;
    return (
      <>
        <Header title="Review" />
        <Page>
          <Card className="text-center">
            <p className="font-serif text-2xl font-semibold">{done.length ? 'Session complete' : 'All caught up'}</p>
            <p className="mt-2 text-muted">
              {done.length ? `${done.length} reviewed · ${ok} remembered · ${done.length - ok} coming back tomorrow.` : 'Nothing is due right now. What’s coming up is listed below.'}
            </p>
            <Button className="mt-4" onClick={() => nav('/')}>Back to dashboard</Button>
          </Card>
          <ComingUp />
          <p className="mt-4 text-center text-xs text-muted">Daily review cap: {st.settings.dailyReviewCap} · change it in <Link className="text-accent" to="/settings">Settings</Link>.</p>
        </Page>
      </>
    );
  }

  const kind = cardKind(id);
  const key = cardKey(id);
  const card = st.cards[id] ?? newCard();
  const suggested = score !== undefined ? suggestRating(score) : undefined;

  const rate = (r: Grade) => {
    st.rate(id, r, score);
    setDone([...done, { id, rating: r }]);
    setScore(undefined);
    setI(i + 1);
    window.scrollTo(0, 0);
  };

  return (
    <>
      <Header title="Review" subtitle={`${i + 1} of ${queue.length}`}>
        <div className="mx-auto h-1 max-w-2xl bg-sunk"><div className="h-full bg-accent transition-all" style={{ width: `${(i / queue.length) * 100}%` }} /></div>
      </Header>
      <Page key={id}>
        <div className="mb-3 flex items-center gap-2">
          <Badge tone={kind === 'q' ? 'interp' : kind === 'ref' ? 'gold' : 'scripture'}>{kindLabel(id)}</Badge>
          {card.lapses > 0 && <Badge tone="bad">Lapsed ×{card.lapses}</Badge>}
        </div>
        {kind === 'text' && <TextCard passageId={key} onScore={setScore} />}
        {kind === 'ref' && <RefRecall passage={passageFromId(key)} onResult={(g) => setScore(g.score)} />}
        {kind === 'q' && <QuestionCard qid={key} onScore={setScore} />}

        <div className="mt-6">
          <p className="mb-2 font-semibold">How well did you remember it?</p>
          {score !== undefined && <p className="mb-2 text-xs text-muted">You scored {pct(score)} — the highlighted choice matches that.</p>}
          <RatingButtons card={card} suggested={suggested} onPick={rate} />
        </div>
      </Page>
    </>
  );
}

function TextCard({ passageId, onScore }: { passageId: string; onScore: (s: number) => void }) {
  const p = passageFromId(passageId);
  const st = useStudy();
  const [hint, setHint] = useState(false);
  const [peek, setPeek] = useState(false);
  return (
    <div>
      <p className="mb-1 font-serif text-2xl font-semibold">{formatPassage(p)}</p>
      <p className="mb-3 text-sm text-muted">Type the passage from memory.</p>
      <TypedRecall passage={p} hideReference onResult={(a, whole) => { onScore(a); if (whole) st.recordText(p.id, a); }} />
      <div className="mt-3 flex gap-2">
        <Button small variant="ghost" onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Hint (50% hidden)'}</Button>
        <Button small variant="ghost" onClick={() => setPeek(!peek)}>{peek ? 'Hide text' : 'Show text'}</Button>
      </div>
      {hint && <div className="mt-2"><ProgressiveHide passage={p} sessionSeed="review" /></div>}
      {peek && <div className="mt-2 rounded-xl border border-line bg-surface p-3"><VerseBlock passage={p} selectable={false} /></div>}
    </div>
  );
}

function QuestionCard({ qid, onScore }: { qid: string; onScore: (s: number) => void }) {
  const q = questionById(qid);
  const lesson = lessonForQuestion(qid);
  const st = useStudy();
  if (!q) return <p className="text-muted">This question is no longer in the curriculum. Rate it to clear it.</p>;
  return (
    <div>
      {lesson && <p className="mb-2 text-sm text-muted">From: {lesson.title}</p>}
      {q.kind === 'mc' ? (
        <MCQuestion q={q} onAnswer={(c) => { onScore(c ? 1 : 0); st.recordQuestion(qid, c); }} />
      ) : (
        <Card><p>{q.stem}</p></Card>
      )}
    </div>
  );
}

/** What is scheduled next, grouped by day, so new lesson and memorize items are visible before they are due. */
function ComingUp() {
  const cards = useStudy((s) => s.cards);
  const now = new Date();
  const upcoming = Object.entries(cards)
    .filter(([, c]) => new Date(c.due) > now)
    .sort(([, a], [, b]) => +new Date(a.due) - +new Date(b.due));
  if (!upcoming.length) return <p className="mt-4 text-center text-sm text-muted">Nothing scheduled yet. Finish a lesson, or tap a verse in the Bible reader and choose Memorize.</p>;
  const groups = new Map<string, string[]>();
  for (const [id, c] of upcoming.slice(0, 60)) {
    const k = whenAgain(new Date(c.due), now);
    groups.set(k, [...(groups.get(k) ?? []), id]);
  }
  const label = (id: string) => {
    const kind = cardKind(id), key = cardKey(id);
    if (kind === 'q') return `Question: ${lessonForQuestion(key)?.title ?? 'understanding'}`;
    try { return `${formatPassage(passageFromId(key))} · ${kind === 'text' ? 'wording' : 'reference'}`; } catch { return key; }
  };
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">Coming up</p>
      <div className="space-y-3">
        {[...groups].map(([when, ids]) => (
          <div key={when} className="overflow-hidden rounded-2xl border border-line bg-surface">
            <p className="bg-sunk px-4 py-1.5 text-xs font-semibold">{when} · {ids.length}</p>
            <ul className="divide-y divide-line">
              {ids.map((id) => <li key={id} className="px-4 py-2 text-sm">{label(id)}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
