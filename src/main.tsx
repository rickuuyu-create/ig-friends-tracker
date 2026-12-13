import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import App from './App.tsx';
import './index.css';
import { I18nProvider } from './i18n';
import { consumeShare } from './lib/profile';

consumeShare();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <App />
      </I18nProvider>
    </BrowserRouter>
    <Analytics beforeSend={event => {
      const url = new URL(event.url, window.location.origin);
      const page = url.pathname.replace(/^\/(edit|view)\/[^/]+$/, '/$1');
      if (!['/', '/privacy', '/add', '/edit', '/view', '/settings'].includes(page)) return null;
      return { ...event, url: url.origin + page };
    }} />
  </StrictMode>,
);

// Register the service worker so the app is installable and works offline.
// Production only: a caching SW would serve stale assets during local dev.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.error('Service worker registration failed:', err);
    });
  });
}
