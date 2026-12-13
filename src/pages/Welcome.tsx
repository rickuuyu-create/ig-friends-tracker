import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import LandingContent from '../components/LandingContent';
import ProfileImport from '../components/ProfileImport';
import type { ImportDraft } from '../lib/profile';
import { demoPath, guidePath, localPath } from '../lib/publicPages';
import { home, useI18n } from '../i18n';

export default function Welcome({ handleLogin, isLoggingIn = false, loginError = '', note = '', onNote }: {
  note?: string; onNote?: (note: string) => void;
  handleLogin: () => void; isLoggingIn?: boolean; loginError?: string;
}) {
  const { language, t } = useI18n();
  const { pathname, state } = useLocation();
  const draft = state as ImportDraft | null;
  const landing = pathname === '/';
  const title = draft?.handle ? t('import.ready') : landing ? t('login.headline') : t('form.newFriend');
  return (
    <div className="demo-screen min-h-dvh bg-[#f4f7f5] text-[#152a25]">
      <PublicHeader />
      <main className="mx-auto grid max-w-5xl items-center gap-6 px-4 pb-10 pt-4 sm:px-8 md:min-h-[70dvh] md:grid-cols-[1fr_1fr] md:gap-x-10 md:pb-16 lg:gap-x-16">
        <div>
          <h1 className="text-balance text-[1.95rem] font-bold leading-[1.16] tracking-tight sm:text-4xl lg:text-[3.35rem]">{title}</h1>
          <p className="mt-3 max-w-md text-pretty leading-relaxed text-[#45615a] sm:text-lg">
            {draft?.handle ? t('import.pending') : t(landing ? 'login.subtitle' : 'import.prompt')}
          </p>
          {landing && (
            <Link to={demoPath(language)}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-[#145b47] px-5 font-semibold text-white hover:bg-[#0a4938] md:w-auto">
              <Search size={18} aria-hidden="true" />{t('demo.link')} <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
        </div>
        <div className="min-w-0 space-y-4 rounded-2xl border border-[#dbe4df] bg-white p-5 shadow-[0_10px_35px_-20px_rgba(18,52,42,0.2)] sm:p-7">
          {draft?.handle ? (
            <div className="text-left">
              <div className="flex items-center gap-3">
                <strong className="min-w-0 flex-1 break-all text-[#145b47]">@{draft.handle}</strong>
                <Link to={home(language)} replace className="inline-flex min-h-11 items-center text-sm text-[#145b47] underline">{t('common.cancel')}</Link>
              </div>
              <textarea className="mt-3 w-full rounded-lg border border-[#b7cbc3] bg-white p-3 text-base focus:outline-[#17634d]"
                rows={2} value={note} aria-label={t('form.notes')} placeholder={t('form.notesPlaceholder')}
                onChange={event => onNote?.(event.target.value)} />
            </div>
          ) : (
            <div className="space-y-2">
              <h2 className="text-left text-base font-semibold sm:text-lg">{t('import.action')}</h2>
              <ProfileImport invalid={draft?.handle === ''} />
              <p className="text-left text-sm leading-relaxed text-[#526d64]">{t('import.help')}</p>
            </div>
          )}
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#b7cbc3] bg-white px-3 py-3 font-medium text-[#153d31] transition-colors hover:bg-[#f4f7f5] focus:outline-none focus:ring-2 focus:ring-[#186853] focus:ring-offset-2 disabled:opacity-60"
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
          <div className="flex flex-wrap items-center justify-between gap-x-3 border-t border-[#e6eeeb] pt-1 text-sm">
            {!draft?.handle && <Link to={localPath(language, guidePath)} className="inline-flex min-h-11 items-center font-medium text-[#145b47] underline underline-offset-4">{t('import.guide')}</Link>}
            <Link to="/privacy" target={draft?.handle ? '_blank' : undefined} rel="noopener" className="inline-flex min-h-11 items-center text-[#526d64] hover:underline">{t('login.privacy')}</Link>
          </div>
        </div>
      </main>
      {landing && <LandingContent onGetStarted={handleLogin} />}
    </div>
  );
}
