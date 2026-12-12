import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, LESSONS, TOPICS, categoryById, lessonKeyForTopic, resolveLesson, topicsInCategory } from '../content';
import { formatRef } from '../bible/reference';
import { BOOKS } from '../bible/books';
import { dueCardIds, masterySummary, streak, todayKey, useStudy } from '../study/store';
import { Header, Meter, Page, SectionTitle } from '../components/ui';

export default function Home() {
  const st = useStudy();
  const nav = useNavigate();
  const due = dueCardIds(st);
  const s = streak(st.activityDays);
  const m = masterySummary(st);
  const today = todayKey();
  const lessonsToday = Object.values(st.lessons).filter((l) => l.completedAt && todayKey(new Date(l.completedAt)) === today).length;
  const reviewsToday = st.events.filter((e) => todayKey(new Date(e.at)) === today).length;

  const last = st.lastLesson ? resolveLesson(st.lastLesson) : null;
  const lastDone = st.lastLesson ? st.lessons[st.lastLesson]?.completedAt : undefined;
  const nextTopic = TOPICS.find((t) => !st.lessons[lessonKeyForTopic(t)]?.completedAt);
  const resume = last && !lastDone;
  const heroKey = resume ? st.lastLesson! : nextTopic ? lessonKeyForTopic(nextTopic) : undefined;
  const hero = heroKey ? resolveLesson(heroKey) : null;
  const heroCat = hero?.topic ? categoryById(hero.topic.categoryId) : undefined;
  const hasActivity = st.activityDays.length > 0;

  return (
    <>
      <Header title="Scripture Foundations" narrowOnly
        right={
          <div className="flex items-center gap-1">
            <Link to="/search" aria-label="Search" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunk">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            </Link>
            <Link to="/settings" aria-label="Settings" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sunk">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
            </Link>
          </div>
        } />
      <Page>
        {/* 1 — the next thing to study */}
        {hero && heroKey && (
          <button onClick={() => nav(`/lesson/${heroKey}`)}
            className="block w-full overflow-hidden rounded-3xl border border-line bg-surface text-left shadow-sm transition active:scale-[0.99]">
            <div className="h-1.5" style={{ background: heroCat?.color ?? 'var(--accent)' }} />
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                {resume ? 'Continue where you left off' : 'Start here'}{hero.topic ? ` · Topic ${hero.topic.id}` : ''}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold leading-tight">{hero.title}</p>
              <p className="mt-1 text-sm text-muted">{hero.memorize.map(formatRef).join(' · ')}</p>
              <span className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-semibold text-surface dark:text-paper">
                {resume ? 'Continue lesson' : 'Begin lesson'}
              </span>
            </div>
          </button>
        )}

        {due.length > 0 && (
          <Link to="/review" className="mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></svg>
            </span>
            <span className="flex-1 text-sm"><b>{due.length} {due.length === 1 ? 'passage' : 'items'} ready to review</b><br /><span className="text-muted">A few minutes keeps them fresh.</span></span>
            <span className="text-accent">›</span>
          </Link>
        )}

        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link to={st.readerPos ? `/read/${BOOKS[st.readerPos.book].code}/${st.readerPos.chapter}` : '/read'} className="rounded-2xl border border-line bg-surface px-4 py-3 hover:border-muted/40">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{st.readerPos ? 'Continue reading' : 'Read the Bible'}</p>
            <p className="mt-0.5 font-serif text-lg font-semibold">{st.readerPos ? `${BOOKS[st.readerPos.book].name === 'Psalms' ? 'Psalm' : BOOKS[st.readerPos.book].name} ${st.readerPos.chapter}` : 'Genesis to Revelation'}</p>
          </Link>
          <Link to="/saved" className="rounded-2xl border border-line bg-surface px-4 py-3 hover:border-muted/40">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">My verses</p>
            <p className="mt-0.5 font-serif text-lg font-semibold">{Object.keys(st.memorize).length ? `${Object.keys(st.memorize).length} memorizing` : 'Save & memorize'}</p>
          </Link>
        </div>

        {/* 2 — full lessons */}
        <SectionTitle>Featured lessons</SectionTitle>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {LESSONS.map((l) => {
            const cat = categoryById(Number(l.topicIds[0].split('.')[0]));
            return (
              <button key={l.id} onClick={() => nav(`/lesson/${l.id}`)}
                className="w-64 shrink-0 snap-start md:w-auto overflow-hidden rounded-2xl border border-line bg-surface text-left">
                <div className="h-1" style={{ background: cat.color }} />
                <div className="p-4">
                  <p className="font-serif text-lg font-semibold leading-snug">{l.memorize.map(formatRef).join(' + ')}</p>
                  <p className="mt-1 text-sm text-muted">{l.title}</p>
                  {st.lessons[l.id]?.completedAt && <p className="mt-2 text-xs font-semibold text-ok">✓ Completed</p>}
                </div>
              </button>
            );
          })}
        </div>

        {/* 3 — categories */}
        <SectionTitle action={<Link to="/library" className="text-xs font-semibold text-accent">All topics</Link>}>Explore by category</SectionTitle>
        <div className="space-y-2">
          {CATEGORIES.map((c) => {
            const ts = topicsInCategory(c.id);
            const done = ts.filter((t) => st.lessons[lessonKeyForTopic(t)]?.completedAt).length;
            return (
              <Link key={c.id} to={`/category/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl font-serif text-lg font-semibold text-white" style={{ background: c.color }}>{c.id}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold leading-tight">{c.title}</span>
                  <span className="block truncate text-sm text-muted">{c.summary}</span>
                </span>
                <span className="text-xs tabular-nums text-muted">{done}/{ts.length}</span>
              </Link>
            );
          })}
        </div>

        {/* 4 — stats, kept small */}
        {hasActivity && (
          <>
            <SectionTitle action={<Link to="/progress" className="text-xs font-semibold text-accent">Details</Link>}>Your progress</SectionTitle>
            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex justify-between text-center text-sm">
                <div><p className="text-xl font-semibold tabular-nums">{s}</p><p className="text-xs text-muted">day streak</p></div>
                <div><p className="text-xl font-semibold tabular-nums">{reviewsToday}</p><p className="text-xs text-muted">reviews today</p></div>
                <div><p className="text-xl font-semibold tabular-nums">{lessonsToday}/{st.settings.dailyLessonGoal}</p><p className="text-xs text-muted">lessons today</p></div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3">
                <Meter label="Wording" value={m.text} compact />
                <Meter label="References" value={m.ref} color="var(--gold)" compact />
                <Meter label="Understanding" value={m.comprehension} color="var(--ok)" compact />
                <Meter label="Connections" value={m.crossRef} color="var(--interp)" compact />
              </div>
            </div>
          </>
        )}
        {!hasActivity && (
          <p className="mt-6 text-center text-sm text-muted">Your streak and progress will appear here after your first lesson.</p>
        )}
      </Page>
    </>
  );
}
