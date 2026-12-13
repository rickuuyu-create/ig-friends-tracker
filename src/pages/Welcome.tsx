import { Link, useLocation } from 'react-router-dom';
import { Users } from 'lucide-react';
import ShareGuide from '../components/ShareGuide';
import LanguageSwitcher from '../components/LanguageSwitcher';
import LandingContent from '../components/LandingContent';
import ProfileImport from '../components/ProfileImport';
import type { ImportDraft } from '../lib/profile';
import { useI18n } from '../i18n';

export default function Welcome({ handleLogin, isLoggingIn = false, loginError = '', note = '', onNote }: {
  note?: string; onNote?: (note: string) => void;
  handleLogin: () => void; isLoggingIn?: boolean; loginError?: string;
}) {
  const { t } = useI18n();
  const draft = useLocation().state as ImportDraft | null;
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative flex flex-col items-center justify-center px-4 pb-12 pt-20 sm:py-20">
        <div className="absolute right-4 top-4"><LanguageSwitcher /></div>
        <div className="w-full max-w-md space-y-5 rounded-2xl border border-gray-200 bg-white p-5 text-center shadow-sm sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
            <Users className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('login.title')}</h1>
            <p className="mt-3 leading-relaxed text-gray-500">{t('login.subtitle')}</p>
          </div>
          {draft?.handle ? (
            <div className="rounded-xl bg-indigo-50 p-4 text-left">
              <div className="flex items-center gap-3">
                <strong className="min-w-0 flex-1 break-all text-indigo-900">@{draft.handle}</strong>
                <Link to="/" replace className="text-sm text-indigo-700">{t('common.cancel')}</Link>
              </div>
              <textarea className="mt-3 w-full rounded-lg border border-indigo-200 bg-white p-3 text-base focus:outline-indigo-500"
                rows={2} value={note} aria-label={t('form.notes')} placeholder={t('form.notesPlaceholder')}
                onChange={event => onNote?.(event.target.value)} />
              <p className="mt-1 text-sm text-gray-600">{t('import.pending')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <ProfileImport invalid={draft?.handle === ''} />
              <p className="text-left text-xs leading-relaxed text-gray-500">{t('import.help')}</p>
            </div>
          )}
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60"
          >
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            {isLoggingIn ? t('login.signingIn') : t('login.signIn')}
          </button>
          {loginError && <p className="text-sm text-red-600">{loginError}</p>}
          <ShareGuide />
          <Link to="/privacy" className="block text-xs text-gray-400 hover:text-gray-600 hover:underline">{t('login.privacy')}</Link>
        </div>
      </div>
      <LandingContent onGetStarted={handleLogin} />
    </div>
  );
}
