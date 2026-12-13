import { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Welcome from './pages/Welcome';
import { initAuth, googleSignIn } from './lib/firebase';
import { findOrCreateSpreadsheet, type FriendRecord } from './lib/api';
import Dashboard from './pages/Dashboard';
import AddFriend from './pages/AddFriend';
import FriendDetails from './pages/FriendDetails';
import EditFriend from './pages/EditFriend';
import Settings from './pages/Settings';
import Privacy from './pages/Privacy';
import { useI18n } from './i18n';
import { OnboardingProvider } from './onboarding';

export default function App() {
  const { t } = useI18n();
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();
  // Pass the exact-match lookup to Edit without serializing the address
  // book into history or downloading every compressed photo a second time.
  const handoff = useRef<FriendRecord[] | null>(null);
  useEffect(() => { handoff.current = null; }, [location.key]);
  // Keep the guest note in memory only. Never put it in router history or URLs.
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!location.state?.handle) setNote('');
  }, [location.state]);

  // The popup and Firebase auth observer can finish in either order.
  // Reuse their setup request so a first sign-in creates only one sheet.
  const setup = useRef<{ token: string; request: Promise<string> } | null>(null);
  function openSheet(token: string) {
    if (setup.current?.token === token) return setup.current.request;
    const request = findOrCreateSpreadsheet(token).catch(error => {
      if (setup.current?.token === token) setup.current = null;
      throw error;
    });
    setup.current = { token, request };
    return request;
  }

  useEffect(() => {
    const unsubscribe = initAuth(
      async (_user, token) => {
        setNeedsAuth(false);
        try {
          setSpreadsheetId(await openSheet(token));
        } catch (error) {
          console.error('Error setting up spreadsheet:', error);
        } finally {
          setIsLoading(false);
        }
      },
      () => {
        setup.current = null;
        setSpreadsheetId(null);
        setNeedsAuth(true);
        setIsLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError('');
    try {
      const result = await googleSignIn();
      if (result) {
        setNeedsAuth(false);
        setIsLoading(true);
        setSpreadsheetId(await openSheet(result.accessToken));
      }
    } catch (error: any) {
      setNeedsAuth(true);
      console.error('Login failed:', error);
      if (error?.code === 'auth/popup-blocked') setLoginError(t('login.popupBlocked'));
      else if (error?.code === 'auth/popup-closed-by-user' || error?.code === 'auth/cancelled-popup-request') setLoginError(t('login.cancelled'));
      else if (error?.code === 'auth/unauthorized-domain') setLoginError(t('login.unauthorized'));
      else setLoginError(t('login.failed', { code: error?.code || 'unknown' }));
    } finally {
      setIsLoading(false);
      setIsLoggingIn(false);
    }
  };

  if (location.pathname === '/privacy') return <Privacy />;

  if (isLoading) {
    return <div className="flex h-screen items-center justify-center bg-gray-50"><div className="h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600" /></div>;
  }

  if (needsAuth) {
    return <Welcome note={note} onNote={setNote} handleLogin={handleLogin} isLoggingIn={isLoggingIn} loginError={loginError} />;
  }

  if (!spreadsheetId) {
    return (
      <div role="alert" className="mx-auto max-w-md space-y-4 p-6 text-center">
        <p>{t('form.databaseNotReady')}</p>
        <button onClick={handleLogin} disabled={isLoggingIn} className="text-indigo-700">{t('login.signIn')}</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <OnboardingProvider>
        <Routes>
          <Route path="/" element={<Dashboard spreadsheetId={spreadsheetId} />} />
          <Route path="/add" element={<AddFriend onMatch={friends => { handoff.current = friends; }} note={note} key={location.key} spreadsheetId={spreadsheetId} />} />
          <Route path="/view/:id" element={<FriendDetails spreadsheetId={spreadsheetId} />} />
          <Route path="/edit/:id" element={<EditFriend initialFriends={handoff.current} note={note} key={location.key} spreadsheetId={spreadsheetId} />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </OnboardingProvider>
    </div>
  );
}
