import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { categoryById, resolveLesson, topicById } from '../content';
import type { CrossRef, Topic } from '../content/types';
import { formatPassage, parseReference, type Passage } from '../bible/reference';
import { verseCount } from '../bible/books';
import { currentTranslation } from '../bible/bible';
import { Badge, Button, Callout, Card, Chip, cx, Header, Page, pct, Prose, SectionTitle } from '../components/ui';
import { CrossRefItem, PassageCard, VerseBlock } from '../components/Scripture';
import { PhraseOrder, ProgressiveHide, ReadChunks, RefRecall, TypedRecall } from '../components/memorize';
import { MatchExercise, MCQuestion, Perspectives, ShortQuestion } from '../components/assess';
import { useStudy } from '../study/store';
import { cardId, newCard, Rating, suggestRating, whenAgain, type Grade } from '../study/scheduler';
import { MemorizeTrainer } from '../components/MemorizeTrainer';
import { RatingButtons } from '../components/RatingButtons';

type StepId = 'overview' | 'read' | 'context' | 'memorize' | 'understand' | 'connect' | 'apply' | 'review';
const STEP_LABEL: Record<StepId, string> = {
  overview: 'Overview', read: 'Read', context: 'Context', memorize: 'Memorize', understand: 'Understand', connect: 'Connect', apply: 'Apply', review: 'Review',
};

export default function Lesson() {
  const { key = '' } = useParams();
  const lesson = resolveLesson(key);
  const nav = useNavigate();
  const st = useStudy();
  const saved = st.lessons[key];
  const steps: StepId[] = lesson?.authored
    ? ['overview', 'read', 'context', 'memorize', 'understand', 'connect', 'apply', 'review']
    : ['overview', 'read', 'context', 'memorize', 'connect', 'apply', 'review'];
  const [step, setStep] = useState(Math.min(saved?.step ?? 0, steps.length - 1));
  const passages = useMemo(() => (lesson?.memorize ?? []).map((r) => parseReference(r)), [key]);

  // session scores
  const [typed, setTyped] = useState<Record<string, number>>({});
  const [refs, setRefs] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [matchScore, setMatchScore] = useState<number | null>(null);

  useEffect(() => { if (lesson) st.setLessonStep(key, step); window.scrollTo(0, 0); }, [step]);

  if (!lesson) return <><Header title="Lesson not found" back /><Page><p>That lesson doesn’t exist.</p></Page></>;
  const { authored, topic } = lesson;
  const cat = topic ? categoryById(topic.categoryId) : undefined;
  const cur = steps[step];

  const recordTyped = (p: Passage, acc: number, whole: boolean) => {
    if (!whole) return;
    setTyped((t) => ({ ...t, [p.id]: Math.max(acc, t[p.id] ?? 0) }));
    st.recordText(p.id, acc);
  };
  const recordRef = (p: Passage, score: number) => {
    setRefs((r) => ({ ...r, [p.id]: Math.max(score, r[p.id] ?? 0) }));
    st.recordRef(p.id, score);
  };
  const answer = (qid: string, correct: boolean) => {
    setAnswers((a) => ({ ...a, [qid]: correct }));
    st.recordQuestion(qid, correct);
  };

  return (
    <>
      <Header title={lesson.title} subtitle={topic ? `${topic.id} · ${cat?.title}` : undefined} back
        right={authored ? <Badge tone="gold">Full lesson</Badge> : <Badge>Guided</Badge>}>
        <div className="mx-auto flex max-w-2xl gap-1 overflow-x-auto px-4 pb-2" role="tablist">
          {steps.map((s, i) => (
            <button key={s} role="tab" aria-selected={i === step} onClick={() => setStep(i)}
              className={cx('shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition',
                i === step ? 'bg-ink text-paper' : i < step ? 'bg-sunk text-ink' : 'text-muted')}>
              {i + 1}. {STEP_LABEL[s]}
            </button>
          ))}
        </div>
      </Header>
      <Page key={cur}>
        {cur === 'overview' && <Overview lesson={lesson} passages={passages} />}
        {cur === 'read' && (
          <div className="space-y-3">
            {passages.map((p) => <PassageCard key={p.id} passage={p} />)}
          </div>
        )}
        {cur === 'context' && <ContextStep lesson={lesson} passages={passages} onAnswer={answer} />}
        {cur === 'memorize' && <MemorizeTrainer passages={passages} onTyped={recordTyped} onRef={recordRef} typed={typed} refs={refs} />}
        {cur === 'understand' && authored && (
          <div className="space-y-4">
            {authored.questions.map((q) =>
              q.kind === 'mc'
                ? <MCQuestion key={q.id} q={q} onAnswer={(c) => answer(q.id, c)} />
                : <ShortQuestion key={q.id} q={q} storageKey={`${key}:${q.id}`} />,
            )}
          </div>
        )}
        {cur === 'connect' && <ConnectStep lessonKey={key} lesson={lesson} onMatch={(s) => { setMatchScore(s); st.recordCrossRef(key, s); }} />}
        {cur === 'apply' && <ApplyStep lessonKey={key} lesson={lesson} />}
        {cur === 'review' && (
          <ReviewStep lessonKey={key} passages={passages} typed={typed} refs={refs} answers={answers} matchScore={matchScore}
            onFinish={() => nav(topic ? `/topic/${topic.id}` : '/')} />
        )}

        <div className="mt-8 flex gap-2">
          {step > 0 && <Button variant="secondary" onClick={() => setStep(step - 1)}>Back</Button>}
          {step < steps.length - 1 && <Button className="flex-1" onClick={() => setStep(step + 1)}>Next: {STEP_LABEL[steps[step + 1]]}</Button>}
        </div>
      </Page>
    </>
  );
}

type L = NonNullable<ReturnType<typeof resolveLesson>>;

function Overview({ lesson, passages }: { lesson: L; passages: Passage[] }) {
  const { authored, topic } = lesson;
  return (
    <div className="space-y-4">
      {topic && (
        <div className="flex flex-wrap gap-1.5">
          {(authored?.topicIds ?? [topic.id]).map((id) => {
            const t = topicById(id)!;
            return <Link key={id} to={`/topic/${id}`}><Badge>{id} · {t.title}</Badge></Link>;
          })}
        </div>
      )}
      <Card>
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Lesson objective</p>
        <p className="mt-1 text-lg font-semibold leading-snug">{authored?.objective ?? topic?.objective}</p>
        {authored && (
          <>
            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">You will be able to</p>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[0.95rem]">{authored.outcomes.map((o) => <li key={o}><Prose text={o} /></li>)}</ul>
          </>
        )}
      </Card>
      {authored && <Callout tone="gold" title="Why this passage"><Prose text={authored.why} /></Callout>}
      {!authored && topic && <Callout tone="gold" title="Understanding exercise">{topic.exercise}</Callout>}
      <div>
        <SectionTitle>Memorization passages</SectionTitle>
        <div className="flex flex-wrap gap-2">{passages.map((p) => <Badge key={p.id} tone="scripture">{formatPassage(p)}</Badge>)}</div>
      </div>
      <p className="text-xs text-muted">Scripture: {currentTranslation().name}</p>
    </div>
  );
}

function expandContext(p: Passage, pad = 4): Passage {
  const s = p.segments[0];
  const e = p.segments[p.segments.length - 1];
  if (s.chapter !== e.chapter) return p;
  const seg = { ...s, start: Math.max(1, s.start - pad), end: Math.min(verseCount(s.book, s.chapter), e.end + pad) };
  return { id: `${p.id}~ctx`, segments: [seg] };
}

function ContextStep({ lesson, passages, onAnswer }: { lesson: L; passages: Passage[]; onAnswer: (q: string, c: boolean) => void }) {
  const { authored, topic } = lesson;
  if (authored) {
    const c = authored.context;
    return (
      <div className="space-y-4">
        <Card className="space-y-3 text-[0.95rem]">
          {[['Author', c.author], ['Audience', c.audience], ['Genre', c.genre], ['Surrounding argument', c.argument]].map(([k, v]) => (
            <div key={k}><p className="text-xs font-bold uppercase tracking-wide text-muted">{k}</p><p className="mt-0.5 leading-relaxed"><Prose text={v} /></p></div>
          ))}
        </Card>
        <div>
          <SectionTitle>Read in sequence</SectionTitle>
          <div className="space-y-2">{c.sequence.map((s) => <SequenceItem key={s.ref} refStr={s.ref} label={s.label} />)}</div>
        </div>
        <SectionTitle>Check your understanding</SectionTitle>
        {authored.contextQuestion.kind === 'mc' && <MCQuestion q={authored.contextQuestion} onAnswer={(ok) => onAnswer(authored.contextQuestion.id, ok)} />}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {passages.map((p) => (
        <Card key={p.id}>
          <p className="mb-1 font-serif font-semibold">{formatPassage(expandContext(p))}</p>
          <ContextVerses passage={p} />
          <Link to={`/passage/${encodeURIComponent(p.id)}`} className="mt-2 inline-block text-sm font-semibold text-accent">Full chapter →</Link>
        </Card>
      ))}
      {topic && <Callout title="Keep in mind">{topic.caution}</Callout>}
    </div>
  );
}

/** Shows surrounding verses, with the lesson passage emphasized. */
function ContextVerses({ passage }: { passage: Passage }) {
  const ctx = expandContext(passage);
  const s = passage.segments[0];
  const e = passage.segments[passage.segments.length - 1];
  const c = ctx.segments[0];
  const before = { id: 'b', segments: s.start > c.start ? [{ ...c, end: s.start - 1 }] : [] };
  const after = { id: 'a', segments: e.end < c.end && s.chapter === e.chapter ? [{ ...c, start: e.end + 1 }] : [] };
  return (
    <div>
      {before.segments.length > 0 && <VerseBlock passage={before} compact className="text-muted" />}
      <div className="my-1 border-l-4 border-accent pl-3"><VerseBlock passage={passage} /></div>
      {after.segments.length > 0 && <VerseBlock passage={after} compact className="text-muted" />}
    </div>
  );
}

function SequenceItem({ refStr, label }: { refStr: string; label: string }) {
  const [open, setOpen] = useState(false);
  const p = parseReference(refStr);
  return (
    <div className="rounded-xl border border-line bg-surface">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center gap-3 p-3 text-left">
        <span className="font-serif font-semibold">{formatPassage(p)}</span>
        <span className="flex-1 text-sm text-muted">{label}</span>
        <span className="text-muted">{open ? '−' : '+'}</span>
      </button>
      {open && <VerseBlock passage={p} compact className="border-t border-line px-3 pb-3 pt-2" />}
    </div>
  );
}

function ConnectStep({ lessonKey, lesson, onMatch }: { lessonKey: string; lesson: L; onMatch: (s: number) => void }) {
  const { authored, topic } = lesson;
  const [revealed, setRevealed] = useState(false);
  const seqRefs = new Set((authored?.connect.sequence ?? []).map((x) => parseReference(x.ref).id));
  const others: CrossRef[] = (topic?.crossRefs ?? []).filter((x) => !seqRefs.has(parseReference(x.ref).id));
  const main = others.filter((x) => !x.challenge);
  const challenges = others.filter((x) => x.challenge);
  const seen = new Set<string>();
  const autoPairs = main
    .map((x) => ({ ref: x.ref, argument: x.label.charAt(0).toUpperCase() + x.label.slice(1) }))
    .filter((p) => !seen.has(p.argument) && (seen.add(p.argument), true));
  const pairs = authored?.connect.match?.pairs ?? (autoPairs.length >= 3 ? autoPairs : null);

  return (
    <div className="space-y-4">
      {authored?.connect.intro && <p className="text-sm text-muted">{authored.connect.intro}</p>}
      {pairs ? (
        <MatchExercise prompt={authored?.connect.match?.prompt ?? 'Match each passage to the theme it connects to.'} pairs={pairs} seed={lessonKey}
          onScore={(sc) => { onMatch(sc); setRevealed(true); }} />
      ) : null}

      {pairs && !revealed ? (
        <button onClick={() => setRevealed(true)} className="w-full rounded-2xl border border-dashed border-line p-4 text-left hover:bg-sunk">
          <p className="font-semibold text-accent">Show the connections</p>
          <p className="text-sm text-muted">Each passage with notes on how it relates. This reveals the matching answers, so try the exercise first.</p>
        </button>
      ) : (
        <>
          {authored && (
            <div>
              <SectionTitle>The connections</SectionTitle>
              <div className="space-y-2">{authored.connect.sequence.map((x) => <CrossRefItem key={x.ref} x={x} />)}</div>
            </div>
          )}
          {main.length > 0 && (
            <div>
              <SectionTitle>{authored ? 'More connections from the topic' : 'Cross-references'}</SectionTitle>
              <div className="space-y-2">{main.map((x) => <CrossRefItem key={x.ref} x={x} />)}</div>
            </div>
          )}
        </>
      )}

      {topic && (
        <div>
          <SectionTitle>Keep in mind</SectionTitle>
          <p className="rounded-xl bg-sunk p-3 text-sm leading-relaxed"><Prose text={topic.caution} /></p>
          {(revealed || !pairs) && <div className="mt-2 space-y-2">{challenges.map((x) => <CrossRefItem key={x.ref} x={x} />)}</div>}
        </div>
      )}
    </div>
  );
}

function ApplyStep({ lessonKey, lesson }: { lessonKey: string; lesson: L }) {
  const { authored, topic } = lesson;
  const st = useStudy();
  const [text, setText] = useState(st.reflections[`${lessonKey}:apply`] ?? '');
  const [synth, setSynth] = useState(st.reflections[`${lessonKey}:synthesis`] ?? '');
  const [showFb, setShowFb] = useState(false);
  const [showSynth, setShowSynth] = useState(false);
  return (
    <div className="space-y-4">
      {authored ? (
        <>
          <Card>
            <Badge>Scenario</Badge>
            <p className="mt-2 font-serif text-lg leading-snug">{authored.apply.scenario}</p>
            <p className="mt-2 font-semibold">{authored.apply.prompt}</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} onBlur={() => st.saveReflection(`${lessonKey}:apply`, text)} rows={4}
              className="mt-3 w-full rounded-xl border border-line bg-paper p-3 text-[0.95rem] outline-none focus:border-accent" placeholder="Your response…" />
            {!showFb ? (
              <Button variant="secondary" className="mt-2 w-full" disabled={text.trim().length < 10} onClick={() => { st.saveReflection(`${lessonKey}:apply`, text); setShowFb(true); }}>See feedback</Button>
            ) : (
              <div className="mt-3 grid gap-2">
                <Callout tone="ok" title="Textual support — what the passage says">
                  <ul className="list-disc space-y-1 pl-4">{authored.apply.textual.map((t) => <li key={t}><Prose text={t} /></li>)}</ul>
                </Callout>
                <Callout title="Interpretation — where judgment is involved">
                  <ul className="list-disc space-y-1 pl-4">{authored.apply.interpretive.map((t) => <li key={t}><Prose text={t} /></li>)}</ul>
                </Callout>
              </div>
            )}
          </Card>
          <Card>
            <Badge tone="interp">Synthesis</Badge>
            <p className="mt-2 font-semibold">{authored.synthesis.prompt}</p>
            <textarea value={synth} onChange={(e) => setSynth(e.target.value)} onBlur={() => st.saveReflection(`${lessonKey}:synthesis`, synth)} rows={4}
              className="mt-3 w-full rounded-xl border border-line bg-paper p-3 text-[0.95rem] outline-none focus:border-accent" placeholder="Explain how the passages relate…" />
            {!showSynth ? (
              <Button variant="secondary" className="mt-2 w-full" disabled={synth.trim().length < 10} onClick={() => setShowSynth(true)}>{st.settings.comparisonMode !== 'hide' ? 'Compare & see how traditions differ' : 'Compare with sample'}</Button>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="rounded-xl bg-sunk p-3 text-sm"><p className="mb-1 text-xs font-bold uppercase tracking-wide text-muted">Sample reasoning</p><Prose text={authored.synthesis.sample} /></div>
                <Perspectives items={authored.synthesis.perspectives} />
              </div>
            )}
          </Card>
        </>
      ) : topic && (
        <>
          <Card>
            <Badge>Understanding exercise</Badge>
            <p className="mt-2 font-serif text-lg leading-snug">{topic.exercise}</p>
            <textarea value={text} onChange={(e) => setText(e.target.value)} onBlur={() => st.saveReflection(`${lessonKey}:apply`, text)} rows={5}
              className="mt-3 w-full rounded-xl border border-line bg-paper p-3 text-[0.95rem] outline-none focus:border-accent" placeholder="Write your response, citing passages…" />
          </Card>
          <p className="rounded-xl bg-sunk p-3 text-sm leading-relaxed">{topic.caution}</p>
          {topic.doctrineId && <Link to={`/doctrine/${topic.doctrineId}`}><Card className="mt-2"><p className="font-semibold">Open in Doctrine Explorer →</p><p className="text-sm text-muted">What the texts state, what is drawn from them, where traditions differ, and challenge passages.</p></Card></Link>}
        </>
      )}
    </div>
  );
}

function ReviewStep({ lessonKey, passages, typed, refs, answers, matchScore, onFinish }: {
  lessonKey: string; passages: Passage[]; typed: Record<string, number>; refs: Record<string, number>; answers: Record<string, boolean>; matchScore: number | null; onFinish: () => void;
}) {
  const st = useStudy();
  const nav = useNavigate();
  const [ratings, setRatings] = useState<Record<string, Grade>>({});
  const [finished, setFinished] = useState(false);
  const items = passages.flatMap((p) => [
    { id: cardId('text', p.id), label: `${formatPassage(p)}: wording`, score: typed[p.id] ?? st.textMastery[p.id] },
    { id: cardId('ref', p.id), label: `${formatPassage(p)}: reference`, score: refs[p.id] ?? st.refMastery[p.id] },
  ]);
  const qids = Object.keys(answers);
  const correct = qids.filter((q) => answers[q]).length;
  const ratingFor = (i: { id: string; score?: number }) => ratings[i.id] ?? (i.score !== undefined ? suggestRating(i.score) : Rating.Again);

  const finish = () => {
    st.ensureCards([...items.map((a) => a.id), ...qids.map((q) => cardId('q', q))]);
    items.forEach((a) => st.rate(a.id, ratingFor(a), a.score));
    qids.forEach((q) => st.rate(cardId('q', q), answers[q] ? Rating.Good : Rating.Again, answers[q] ? 1 : 0));
    st.memorizeAdd(passages.map((p) => p.id));
    st.completeLesson(lessonKey);
    setFinished(true);
    window.scrollTo(0, 0);
  };

  if (finished) {
    const cards = useStudy.getState().cards;
    return (
      <div className="space-y-4">
        <Card className="text-center">
          <p className="font-serif text-2xl font-semibold">Lesson complete</p>
          <p className="mt-1 text-sm text-muted">These are now in your daily review and on your memorize list in My verses.</p>
        </Card>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {[...items, ...qids.map((q) => ({ id: cardId('q', q), label: 'Understanding question', score: answers[q] ? 1 : 0 }))].map((i) => (
            <div key={i.id} className="flex items-center gap-2 px-4 py-2.5 text-sm">
              <span className="flex-1">{i.label}</span>
              <span className="font-semibold">{cards[i.id] ? whenAgain(new Date(cards[i.id].due)) : ''}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={onFinish}>Done</Button>
          <Button variant="secondary" onClick={() => nav('/saved')}>My verses</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="font-semibold">Your results from this lesson</p>
        <p className="text-sm text-muted">Each score comes from an earlier step. A dash means you skipped that exercise.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Wording" value={avg(passages.map((p) => typed[p.id]))} source="Typing the passage from memory (Memorize step)" />
        <Stat label="Reference" value={avg(passages.map((p) => refs[p.id]))} source="Naming the book, chapter and verses (Memorize step)" />
        <Stat label="Understanding" value={qids.length ? correct / qids.length : undefined} source={qids.length ? `${correct} of ${qids.length} questions right (Understand step)` : 'Questions in the Understand step'} />
        <Stat label="Connections" value={matchScore ?? undefined} source="Matching passages to how they relate (Connect step)" />
      </div>

      <Card>
        <p className="font-semibold">What happens next</p>
        <p className="mt-1 text-sm">
          Finishing adds {passages.length === 1 ? 'this passage' : `these ${passages.length} passages`} to your daily review and your memorize list
          {qids.length ? `, along with the ${qids.length} understanding question${qids.length === 1 ? '' : 's'}` : ''}. Each passage is reviewed two ways: recalling its <b>wording</b> and recalling its <b>reference</b>.
        </p>
      </Card>

      {items.length > 0 && (
        <div className="space-y-2">
          <p className="font-semibold">How well do you know it right now?</p>
          <p className="text-xs text-muted">These are the same three choices as in Review. Your scores pre-select one; change it if it feels wrong. Each button shows when that item comes back.</p>
          {items.map((i) => (
            <div key={i.id} className="rounded-xl border border-line bg-surface p-3">
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className="font-semibold">{i.label}</span>
                {i.score !== undefined && <span className="text-xs text-muted">scored {pct(i.score)}</span>}
              </div>
              <RatingButtons card={st.cards[i.id] ?? newCard()} chosen={ratingFor(i)} onPick={(r) => setRatings({ ...ratings, [i.id]: r })} compact />
            </div>
          ))}
        </div>
      )}

      <Button className="w-full" onClick={finish}>Finish lesson</Button>
    </div>
  );
}

const avg = (xs: (number | undefined)[]) => {
  const v = xs.filter((x): x is number => x !== undefined);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
};
function Stat({ label, value, source }: { label: string; value?: number; source: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="text-2xl font-semibold tabular-nums">{value === undefined ? '—' : pct(value)}</p>
      <p className="mt-0.5 text-[0.7rem] leading-snug text-muted">{source}</p>
    </div>
  );
}

export type { Topic };
