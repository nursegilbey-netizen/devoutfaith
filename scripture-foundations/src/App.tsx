import { useEffect, useState, type ReactNode } from 'react';
import { HashRouter, MemoryRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';

/** Inside a hosted preview frame the URL hash isn't ours to use, so navigate in memory there. */
const framed = (() => { try { return window.self !== window.top; } catch { return true; } })();
const Router = framed ? MemoryRouter : HashRouter;
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { loadBible } from './bible/bible';
import { dueCardIds, useStudy } from './study/store';
import Home from './screens/Home';
import { CategoryView, Library, TopicView } from './screens/Library';
import Lesson from './screens/Lesson';
import PassageView from './screens/PassageView';
import Review from './screens/Review';
import { DoctrineList, DoctrineView } from './screens/Doctrine';
import Progress from './screens/Progress';
import Settings from './screens/Settings';
import Search from './screens/Search';
import Word from './screens/Word';
import { cx } from './components/ui';
import { ReadIndex, Reader } from './screens/Read';
import Saved, { CollectionView } from './screens/Saved';
import Practice from './screens/Practice';
import { VerseActionBar } from './components/VerseActionBar';

function useTheme() {
  const { theme, fontScale } = useStudy((s) => s.settings);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#121318' : '#f5efe3');
      if (Capacitor.isNativePlatform()) {
        StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
        StatusBar.setBackgroundColor({ color: dark ? '#121318' : '#f5efe3' }).catch(() => {});
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty('--scale', String(fontScale)); }, [fontScale]);
}

/** Android hardware back button: go back in history, or exit from the dashboard. */
function BackButton() {
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const h = CapApp.addListener('backButton', () => {
      if (loc.pathname === '/' || loc.pathname === '') CapApp.exitApp();
      else nav(-1);
    });
    return () => { h.then((x) => x.remove()); };
  }, [loc.pathname]);
  return null;
}

const NAV: { to: string; label: string; icon: ReactNode; wideOnly?: boolean }[] = [
  { to: '/', label: 'Home', icon: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /> },
  { to: '/read', label: 'Read', icon: <><path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z" /><path d="M12 6v13.5" /></> },
  { to: '/saved', label: 'My verses', icon: <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /> },
  { to: '/library', label: 'Library', icon: <><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M8 7h7" /></> },
  { to: '/review', label: 'Review', icon: <><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 4v5h-5" /></> },
  { to: '/doctrines', label: 'Doctrine', icon: <><path d="M12 3v18" /><path d="M5 8h14" /><path d="M5 8l-2 6h4zM19 8l-2 6h4z" /></> },
  { to: '/progress', label: 'Progress', icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />, wideOnly: true },
];

function BottomNav() {
  const due = useStudy((s) => dueCardIds(s).length);
  const loc = useLocation();
  if (loc.pathname.startsWith('/lesson/')) return null;
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur md:hidden" aria-label="Main">
      <div className="mx-auto grid max-w-2xl grid-cols-6">
        {NAV.filter((n) => !n.wideOnly).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'}
            className={({ isActive }) => cx('relative flex flex-col items-center gap-0.5 py-2 text-[0.64rem] font-semibold', isActive ? 'text-accent' : 'text-muted')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{n.icon}</svg>
            {n.label}
            {n.to === '/review' && due > 0 && (
              <span className="absolute right-[calc(50%-20px)] top-1 min-w-4 rounded-full bg-accent px-1 text-[0.6rem] leading-4 text-surface dark:text-paper">{due}</span>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

/** On wide screens (the website on a computer or tablet) the menu sits in a bar across the top. */
function TopNav() {
  const due = useStudy((s) => dueCardIds(s).length);
  const iconLink = ({ isActive }: { isActive: boolean }) =>
    cx('grid h-9 w-9 place-items-center rounded-full hover:bg-sunk', isActive ? 'text-accent' : 'text-muted hover:text-ink');
  return (
    <nav className="sticky top-0 z-30 hidden h-14 border-b border-line bg-surface/95 backdrop-blur md:block" aria-label="Main">
      <div className="mx-auto flex h-full max-w-6xl items-center gap-0.5 px-4">
        <NavLink to="/" className="mr-3 whitespace-nowrap font-serif text-lg font-semibold text-ink">Scripture Foundations</NavLink>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} title={n.label}
            className={({ isActive }) => cx('relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm font-semibold hover:bg-sunk', isActive ? 'bg-accent-soft text-accent' : 'text-muted hover:text-ink')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{n.icon}</svg>
            <span className="hidden lg:inline">{n.label}</span>
            {n.to === '/review' && due > 0 && (
              <span className="min-w-4 rounded-full bg-accent px-1 text-center text-[0.6rem] leading-4 text-surface dark:text-paper">{due}</span>
            )}
          </NavLink>
        ))}
        <span className="flex-1" />
        <NavLink to="/search" aria-label="Search" title="Search" className={iconLink}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </NavLink>
        <NavLink to="/settings" aria-label="Settings" title="Settings" className={iconLink}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
        </NavLink>
      </div>
    </nav>
  );
}

export default function App() {
  useTheme();
  const translation = useStudy((s) => s.settings.translation);
  const [loaded, setLoaded] = useState<string | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    loadBible(translation).then(() => { setLoaded(translation); setError(''); }).catch((e) => setError(String(e.message ?? e)));
  }, [translation]);

  if (!loaded) {
    return (
      <div className="grid min-h-screen place-items-center p-8 text-center">
        <div>
          <p className="font-serif text-3xl font-semibold">Scripture Foundations</p>
          <p className="mt-2 text-sm text-muted">{error || 'Opening the Scriptures…'}</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <BackButton />
      <TopNav />
      <VerseActionBar />
      {/* Re-key on translation so every screen re-renders with the newly loaded text. */}
      <Routes key={loaded}>
        <Route path="/" element={<Home />} />
        <Route path="/read" element={<ReadIndex />} />
        <Route path="/read/:book/:chapter" element={<Reader />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/practice/:id" element={<Practice />} />
        <Route path="/collection/:id" element={<CollectionView />} />
        <Route path="/library" element={<Library />} />
        <Route path="/category/:id" element={<CategoryView />} />
        <Route path="/topic/:id" element={<TopicView />} />
        <Route path="/lesson/:key" element={<Lesson />} />
        <Route path="/passage/:id" element={<PassageView />} />
        <Route path="/review" element={<Review />} />
        <Route path="/doctrines" element={<DoctrineList />} />
        <Route path="/doctrine/:id" element={<DoctrineView />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/search" element={<Search />} />
        <Route path="/word/:id" element={<Word />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <BottomNav />
    </Router>
  );
}
