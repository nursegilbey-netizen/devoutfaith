import { useMemo, useState } from 'react';
import type { Perspective, Question } from '../content/types';
import { Link } from 'react-router-dom';
import type { Comparison } from '../content';
import { formatRef } from '../bible/reference';
import { shuffle } from '../study/text';
import { useStudy } from '../study/store';
import { RefButton } from './Scripture';
import { Badge, Button, cx, Prose } from './ui';
import { traditionName, viewsFor } from '../content/traditions';

/** Multiple choice with a rationale for every choice and linked evidence. */
export function MCQuestion({ q, onAnswer }: { q: Extract<Question, { kind: 'mc' }>; onAnswer?: (correct: boolean) => void }) {
  const options = useMemo(() => shuffle(q.options, q.id), [q.id]);
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="mb-3 font-semibold leading-snug"><Prose text={q.stem} /></p>
      <div className="space-y-2">
        {options.map((o, i) => {
          const state = !answered ? 'idle' : o.correct ? 'ok' : picked === i ? 'bad' : 'dim';
          return (
            <div key={i}>
              <button disabled={answered} onClick={() => { setPicked(i); onAnswer?.(!!o.correct); }}
                className={cx('w-full rounded-xl border px-3 py-2.5 text-left text-[0.95rem] transition',
                  state === 'idle' && 'border-line hover:border-accent/50 hover:bg-sunk',
                  state === 'ok' && 'border-ok bg-ok-soft',
                  state === 'bad' && 'border-bad bg-bad-soft',
                  state === 'dim' && 'border-line opacity-70')}>
                <Prose text={o.text} />
              </button>
              {answered && (o.correct || picked === i) && (
                <p className={cx('mt-1 px-2 text-sm', o.correct ? 'text-ok' : 'text-bad')}>
                  <b>{o.correct ? 'Correct. ' : 'Not quite. '}</b><span className="text-ink/85"><Prose text={o.rationale} /></span>
                </p>
              )}
            </div>
          );
        })}
      </div>
      {answered && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-2 text-sm">
          <span className="text-muted">Evidence:</span>
          {q.evidence.map((r) => <RefButton key={r} refStr={r} />)}
        </div>
      )}
    </div>
  );
}

/** Short answer: learner writes, then compares with a sample and a self-check list. Not auto-graded. */
export function ShortQuestion({ q, storageKey, onDone }: { q: Extract<Question, { kind: 'short' }>; storageKey: string; onDone?: (selfScore: number) => void }) {
  const saved = useStudy((s) => s.reflections[storageKey] ?? '');
  const save = useStudy((s) => s.saveReflection);
  const [text, setText] = useState(saved);
  const [shown, setShown] = useState(false);
  const [checks, setChecks] = useState<boolean[]>(q.checklist.map(() => false));
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-1 flex items-center gap-2"><Badge>Short answer</Badge></div>
      <p className="mb-3 font-semibold leading-snug"><Prose text={q.stem} /></p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} onBlur={() => save(storageKey, text)} rows={4}
        className="w-full rounded-xl border border-line bg-paper p-3 text-[0.95rem] outline-none focus:border-accent" placeholder="Write your answer…" />
      {!shown ? (
        <Button variant="secondary" className="mt-2 w-full" onClick={() => { save(storageKey, text); setShown(true); }} disabled={text.trim().length < 10}>
          Compare with sample reasoning
        </Button>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="rounded-xl bg-sunk p-3 text-sm">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">Sample reasoning</p>
            <Prose text={q.sample} />
          </div>
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">Did your answer…</p>
            {q.checklist.map((c, i) => (
              <label key={i} className="flex items-start gap-2 py-1 text-sm">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-[var(--accent)]" checked={checks[i]}
                  onChange={() => { const n = checks.slice(); n[i] = !n[i]; setChecks(n); onDone?.(n.filter(Boolean).length / n.length); }} />
                {c}
              </label>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Evidence:</span>
            {q.evidence.map((r) => <RefButton key={r} refStr={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}

/** Match passages to the argument each makes (cross-reference reasoning). */
const ROUND_SIZE = 6;

/** Match passages to their roles. Long lists are split into rounds of up to six, each with its own choices. */
export function MatchExercise({ prompt, pairs, seed, onScore }: { prompt: string; pairs: { ref: string; argument: string }[]; seed: string; onScore?: (score: number) => void }) {
  const rounds = useMemo(() => {
    const n = Math.ceil(pairs.length / ROUND_SIZE);
    const size = Math.ceil(pairs.length / n);
    return Array.from({ length: n }, (_, r) => pairs.map((p, i) => ({ ...p, i })).slice(r * size, (r + 1) * size));
  }, [pairs]);
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<number[]>([]); // correct count per checked round
  const cur = rounds[round];
  const args = useMemo(() => shuffle(cur.map((p) => ({ text: p.argument, i: p.i })), `${seed}|${round}`), [seed, round, cur]);
  const [sel, setSel] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const correct = cur.filter((p) => sel[p.i] === p.i).length;
  const allDone = results.length === rounds.length;
  const total = results.reduce((a, b) => a + b, 0);

  const check = () => {
    setChecked(true);
    const next = [...results.slice(0, round), correct];
    setResults(next);
    if (next.length === rounds.length) onScore?.(next.reduce((a, b) => a + b, 0) / pairs.length);
  };
  const nextRound = () => { setRound(round + 1); setSel({}); setChecked(false); };

  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="mb-3 flex items-center gap-2">
        <p className="flex-1 font-semibold">{prompt}</p>
        {rounds.length > 1 && <Badge>Round {round + 1} of {rounds.length}</Badge>}
      </div>
      <div className="space-y-3">
        {cur.map((p) => (
          <div key={p.i}>
            <p className="mb-1 font-serif font-semibold">{formatRef(p.ref)}</p>
            <select value={sel[p.i] ?? -1} disabled={checked}
              onChange={(e) => setSel({ ...sel, [p.i]: Number(e.target.value) })}
              className={cx('min-h-12 w-full rounded-xl border px-2 text-sm', !checked ? 'border-line bg-paper' : sel[p.i] === p.i ? 'border-ok bg-ok-soft' : 'border-bad bg-bad-soft')}>
              <option value={-1}>Choose…</option>
              {args.map((a) => <option key={a.i} value={a.i}>{a.text}</option>)}
            </select>
            {checked && sel[p.i] !== p.i && <p className="mt-1 text-xs text-ok">Answer: {p.argument}</p>}
          </div>
        ))}
      </div>
      {!checked ? (
        <Button className="mt-3 w-full" disabled={cur.some((p) => sel[p.i] === undefined)} onClick={check}>Check matches</Button>
      ) : (
        <div className="mt-3 flex items-center gap-2">
          <Badge tone={correct === cur.length ? 'ok' : 'gold'}>{correct}/{cur.length} correct</Badge>
          {allDone && rounds.length > 1 && <span className="text-xs text-muted">Total {total}/{pairs.length}</span>}
          <div className="flex-1" />
          <Button small variant="ghost" onClick={() => { setChecked(false); setSel({}); }}>Try again</Button>
          {round < rounds.length - 1 && <Button small onClick={nextRound}>Next round</Button>}
        </div>
      )}
    </div>
  );
}

function PerspectiveCard({ p, mine }: { p: Perspective; mine?: boolean }) {
  return (
    <div className={cx('rounded-xl border bg-surface p-3', mine ? 'border-interp/50' : 'border-line')}>
      <p className="mb-1 text-sm font-semibold text-interp">{p.tradition}{mine && <span className="ml-1.5 align-middle"><Badge tone="interp">Your tradition</Badge></span>}</p>
      <p className="text-sm leading-relaxed"><Prose text={p.summary} /></p>
      <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-sm">
        {p.refs.map((r) => <RefButton key={r} refStr={r} />)}
      </div>
    </div>
  );
}

const OUTSIDE_HEADING: Record<NonNullable<Perspective['outside']>, string> = {
  'non-nicene': 'Outside historic Nicene Christianity',
  jewish: 'Jewish interpretation',
};

/** Lists views, with those outside historic Christian orthodoxy under their own headings. */
function GroupedViews({ items, mine = [] }: { items: Perspective[]; mine?: Perspective[] }) {
  const inside = items.filter((p) => !p.outside);
  const groups = (Object.keys(OUTSIDE_HEADING) as NonNullable<Perspective['outside']>[])
    .map((g) => ({ g, list: items.filter((p) => p.outside === g) }))
    .filter((x) => x.list.length);
  return (
    <div className="space-y-2">
      {inside.map((p, i) => <PerspectiveCard key={i} p={p} mine={mine.includes(p)} />)}
      {groups.map(({ g, list }) => (
        <div key={g} className="space-y-2 pt-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">{OUTSIDE_HEADING[g]}</p>
          {list.map((p, i) => <PerspectiveCard key={i} p={p} />)}
        </div>
      ))}
    </div>
  );
}

/**
 * How traditions read a disputed question, following the comparisons setting:
 * hidden behind a one-line reveal, the learner's tradition first, or every view.
 */
export function Perspectives({ items }: { items: Perspective[] }) {
  const mode = useStudy((s) => s.settings.comparisonMode);
  const tradition = useStudy((s) => s.settings.tradition);
  const [revealed, setRevealed] = useState(false);

  if (mode === 'hide' && !revealed) {
    return (
      <button onClick={() => setRevealed(true)} className="text-left text-sm text-muted">
        Christians differ here. <span className="font-semibold text-accent">Show views</span>
      </button>
    );
  }
  if (mode === 'mine' && tradition && !revealed) {
    const idx = viewsFor(items, tradition);
    if (idx.length) {
      const mine = idx.map((i) => items[i]);
      const rest = items.filter((_, i) => !idx.includes(i));
      return (
        <div className="space-y-2">
          {mine.map((p, i) => <PerspectiveCard key={i} p={p} mine />)}
          {rest.length > 0 && (
            <details className="group">
              <summary className="cursor-pointer list-none text-sm font-semibold text-accent">
                <span className="inline-block transition group-open:rotate-90">›</span> See how others read this ({rest.length})
              </summary>
              <div className="mt-2"><GroupedViews items={rest} /></div>
            </details>
          )}
        </div>
      );
    }
    return (
      <div className="space-y-2">
        <p className="text-xs text-muted">{traditionName(tradition)} isn’t listed separately here.</p>
        <GroupedViews items={items} />
      </div>
    );
  }
  return <GroupedViews items={items} />;
}

/** Collapsible "how traditions differ" block: one row per question, tap to compare. */
export function Comparisons({ items, title = 'How traditions differ', note }: { items: (Comparison & { citedBy?: string[]; challenge?: string })[]; title?: string; note?: string }) {
  const mode = useStudy((s) => s.settings.comparisonMode);
  if (mode === 'hide' || !items.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h2>
      {note && <p className="mb-2 text-sm text-muted">{note}</p>}
      <div className="space-y-2">
        {items.map((c, i) => (
          <details key={i} className="group rounded-2xl border border-interp/30 bg-interp-soft/50">
            <summary className="flex cursor-pointer list-none items-start gap-2 p-3">
              <span className="flex-1">
                <span className="block font-semibold leading-snug">{c.issue}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {c.citedBy?.length ? `Cited by: ${c.citedBy.join('; ')}` : `${c.perspectives.length} views compared`}
                </span>
              </span>
              <span className="mt-0.5 text-interp transition group-open:rotate-90">›</span>
            </summary>
            <div className="space-y-2 px-3 pb-3">
              {c.challenge && <p className="rounded-lg bg-surface p-2 text-sm"><b>Why this passage matters here:</b> {c.challenge}</p>}
              <Perspectives items={c.perspectives} />
              <Link to={c.link} className="inline-block text-sm font-semibold text-accent">{c.linkLabel} →</Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
