import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DOCTRINES, doctrineById, topicById, lessonKeyForTopic } from '../content';
import type { Agreement, Basis } from '../content/types';
import { useStudy } from '../study/store';
import { Badge, Callout, Card, Header, Page, Prose, SectionTitle } from '../components/ui';
import { RefButton, VerseBlock } from '../components/Scripture';
import { Perspectives } from '../components/assess';
import { parseReference } from '../bible/reference';
import { currentTranslation } from '../bible/bible';

const BASIS: Record<Basis, { label: string; tone: 'scripture' | 'gold' | 'interp'; desc: string }> = {
  explicit: { label: 'Explicit', tone: 'scripture', desc: 'Stated directly in the cited text.' },
  synthesis: { label: 'Synthesis', tone: 'gold', desc: 'A conclusion drawn from several texts.' },
  interpretation: { label: 'Interpretation', tone: 'interp', desc: 'A reading that needs further reasoning; traditions differ.' },
};

export const AGREEMENT: Record<Agreement, { label: string; desc: string }> = {
  foundational: { label: 'Foundational', desc: 'Central to historic Christian faith.' },
  broad: { label: 'Broad agreement', desc: 'Widely held, though not always worded the same way.' },
  denominational: { label: 'Denominational', desc: 'Christian traditions disagree.' },
  'non-nicene': { label: 'Non-Nicene', desc: 'Outside historic Nicene Christianity.' },
};

function AgreementTag({ a }: { a: Agreement }) {
  return <span className="text-[0.7rem] font-semibold uppercase tracking-wide text-muted" title={AGREEMENT[a].desc}>· {AGREEMENT[a].label}</span>;
}

export function DoctrineList() {
  return (
    <>
      <Header title="Doctrine Explorer" subtitle="Central questions · labeled claims · challenge texts" />
      <Page>
        <Callout tone="gold" title="How claims are labeled">
          <p className="mt-1 text-sm">Each claim gets two labels: how directly it rests on the text, and how widely Christians hold it.</p>
          <div className="mt-2 space-y-1">
            {(Object.keys(BASIS) as Basis[]).map((c) => (
              <p key={c}><Badge tone={BASIS[c].tone}>{BASIS[c].label}</Badge> <span className="text-sm">{BASIS[c].desc}</span></p>
            ))}
          </div>
          <div className="mt-2 space-y-0.5 text-sm">
            {(Object.keys(AGREEMENT) as Agreement[]).map((a) => (
              <p key={a}><b>{AGREEMENT[a].label}:</b> {AGREEMENT[a].desc}</p>
            ))}
          </div>
        </Callout>
        <div className="mt-4 space-y-2">
          {DOCTRINES.map((d) => (
            <Link key={d.id} to={`/doctrine/${d.id}`} className="block rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-interp">{d.topicId}</span>
                <span className="font-semibold">{d.title}</span>
              </div>
              <p className="mt-1 font-serif text-[0.95rem] italic text-muted">{d.question}</p>
            </Link>
          ))}
        </div>
      </Page>
    </>
  );
}

function ExplicitItem({ refStr, statement }: { refStr: string; statement: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <div className="flex items-start gap-2">
        <div className="flex-1">
          <RefButton refStr={refStr} />
          <p className="mt-0.5 text-sm text-ink/85"><Prose text={statement} /></p>
        </div>
        <button onClick={() => setOpen(!open)} className="text-xs font-semibold text-accent" aria-expanded={open}>{open ? 'Hide' : currentTranslation().abbreviation}</button>
      </div>
      {open && <VerseBlock passage={parseReference(refStr)} compact className="mt-2 border-t border-line pt-2" />}
    </div>
  );
}

export function DoctrineView() {
  const { id = '' } = useParams();
  const d = doctrineById(id);
  const st = useStudy();
  const [text, setText] = useState(st.reflections[`doctrine:${id}`] ?? '');
  const hide = st.settings.comparisonMode === 'hide';
  if (!d) return null;
  const topic = topicById(d.topicId);
  return (
    <>
      <Header title={d.title} subtitle={`Doctrine Explorer · Topic ${d.topicId}`} back />
      <Page>
        <Card className="border-interp/30 bg-interp-soft">
          <p className="text-xs font-bold uppercase tracking-wide text-interp">Central question</p>
          <p className="mt-1 font-serif text-xl leading-snug">{d.question}</p>
        </Card>

        <SectionTitle><Badge tone="scripture">Explicit</Badge> What the texts state</SectionTitle>
        <div className="space-y-2">{d.explicit.map((e) => <ExplicitItem key={e.ref} refStr={e.ref} statement={e.statement} />)}</div>

        <SectionTitle><Badge tone="gold">Synthesis</Badge> Drawn from several texts</SectionTitle>
        <div className="space-y-2">
          {d.synthesis.filter((x) => !hide || x.agreement === 'foundational' || x.agreement === 'broad').map((x, i) => (
            <Card key={i}>
              <AgreementTag a={x.agreement} />
              <p className="mt-0.5 text-[0.95rem]"><Prose text={x.statement} /></p>
              <div className="mt-1.5 flex flex-wrap gap-x-2 gap-y-1 text-sm"><span className="text-muted">Built from:</span>{x.refs.map((r) => <RefButton key={r} refStr={r} />)}</div>
            </Card>
          ))}
        </div>

        {d.disputed.map((x, i) => (
          <div key={i}>
            <SectionTitle><Badge tone="interp">Interpretation</Badge> {x.issue}</SectionTitle>
            {!hide && <p className="-mt-1 mb-2"><AgreementTag a={x.agreement ?? 'denominational'} />{x.agreement === 'foundational' && <span className="text-[0.7rem] text-muted"> · disputed only outside Nicene Christianity</span>}</p>}
            <Perspectives items={x.perspectives} />
          </div>
        ))}

        <SectionTitle>Challenging passages</SectionTitle>
        <div className="space-y-2">
          {d.challenges.map((c) => (
            <div key={c.ref} className="rounded-xl border border-bad/30 bg-surface p-3">
              <RefButton refStr={c.ref} />
              <p className="mt-0.5 text-sm text-ink/85">{c.why}</p>
            </div>
          ))}
        </div>

        <SectionTitle>Written synthesis</SectionTitle>
        <Card>
          <p className="font-semibold">{d.synthesisPrompt}</p>
          <textarea value={text} onChange={(e) => setText(e.target.value)} onBlur={() => st.saveReflection(`doctrine:${id}`, text)} rows={6}
            className="mt-3 w-full rounded-xl border border-line bg-paper p-3 text-[0.95rem] outline-none focus:border-accent"
            placeholder="Label each claim: explicit, synthesis, or interpretation — and cite the verse." />
          <p className="mt-1 text-xs text-muted">Saved on this device.</p>
        </Card>

        {topic && (
          <Link to={`/lesson/${lessonKeyForTopic(topic)}`} className="mt-4 block">
            <Card><p className="font-semibold text-accent">Study topic {topic.id} lesson →</p></Card>
          </Link>
        )}
      </Page>
    </>
  );
}
