import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { formatPassage, passageFromId, validatePassage, type Passage } from '../bible/reference';
import { MemorizeTrainer } from '../components/MemorizeTrainer';
import { memorizeStatus, useStudy } from '../study/store';
import { Badge, Button, Header, Page } from '../components/ui';

/** The lesson's memorization exercises for any verse: read, hide words, order phrases, type it, reference. */
export default function Practice() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const st = useStudy();
  const passage = useMemo<Passage | null>(() => {
    try { const p = passageFromId(decodeURIComponent(id)); return validatePassage(p).length ? null : p; } catch { return null; }
  }, [id]);
  const [typed, setTyped] = useState<Record<string, number>>({});
  const [refs, setRefs] = useState<Record<string, number>>({});
  if (!passage) return <><Header title="Practice" back /><Page><p>That reference could not be found.</p></Page></>;
  const entry = st.memorize[passage.id];
  const status = entry ? memorizeStatus(passage.id, st) : null;

  return (
    <>
      <Header title={`Practice ${formatPassage(passage)}`} subtitle="Practice as often as you like; it doesn’t change your review schedule" back />
      <Page>
        <MemorizeTrainer passages={[passage]} typed={typed} refs={refs}
          onTyped={(p, a, whole) => { if (!whole) return; setTyped((t) => ({ ...t, [p.id]: Math.max(a, t[p.id] ?? 0) })); st.recordText(p.id, a); }}
          onRef={(p, s) => { setRefs((r) => ({ ...r, [p.id]: Math.max(s, r[p.id] ?? 0) })); st.recordRef(p.id, s); }} />
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {!entry && <Button small onClick={() => st.memorizeAdd([passage.id])}>Add to memorize list</Button>}
          {entry && <Badge tone={status === 'memorized' ? 'ok' : status === 'due' ? 'bad' : 'gold'}>{status === 'memorized' ? 'Memorized' : status === 'due' ? 'Due for review' : 'Learning'}</Badge>}
          {entry && (
            <Button small variant="secondary" onClick={() => st.setMemorized(passage.id, !entry.memorizedAt)}>
              {entry.memorizedAt ? 'Unmark memorized' : 'Mark memorized'}
            </Button>
          )}
          <div className="flex-1" />
          <Button small variant="ghost" onClick={() => nav(`/passage/${encodeURIComponent(passage.id)}`)}>Study this passage</Button>
        </div>
      </Page>
    </>
  );
}
