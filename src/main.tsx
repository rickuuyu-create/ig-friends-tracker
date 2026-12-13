import { lazy, StrictMode, Suspense, useEffect } from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Demo from './pages/Demo';
import Privacy from './pages/Privacy';
import ShareHelp from './pages/ShareHelp';
import './index.css';
import { I18nProvider } from './i18n';
import { guidePath, isDemoPath, publicPageView } from './lib/publicPages';
import { consumeShare } from './lib/profile';

// Keep public pages independent of Firebase, Drive and the user's address book.
const App = lazy(() => import('./App.tsx'));

function Site() {
  const { pathname } = useLocation();
  const demo = isDemoPath(pathname);
  const guide = pathname === guidePath;
  const personal = !demo && !guide && pathname !== '/privacy';
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname]);
  useEffect(() => {
    if (!personal || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const register = () => navigator.serviceWorker.register('/sw.js').catch(error =>
      console.error('Service worker registration failed:', error));
    if (document.readyState === 'complete') void register();
    else window.addEventListener('load', register, { once: true });
    return () => window.removeEventListener('load', register);
  }, [personal]);
  if (demo) return <Demo />;
  if (guide) return <ShareHelp />;
  if (pathname === '/privacy') return <Privacy />;
  return (
    <Suspense fallback={<div className="grid min-h-dvh place-items-center bg-gray-50">IG Friends Tracker</div>}>
      <App />
    </Suspense>
  );
}

consumeShare();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <Site />
      </I18nProvider>
    </BrowserRouter>
    <Analytics beforeSend={event => {
      const url = publicPageView(new URL(event.url, window.location.origin));
      return url ? { ...event, url } : null;
    }} />
  </StrictMode>,
);
