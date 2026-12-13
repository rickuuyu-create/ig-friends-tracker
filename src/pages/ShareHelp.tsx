import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Copy } from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import ProfileImport from '../components/ProfileImport';
import { home, useI18n } from '../i18n';
import { demoPath } from '../lib/publicPages';

export default function ShareHelp() {
  const { t, language } = useI18n();
  const [copied, setCopied] = useState<'ok' | 'manual' | null>(null);
  const prefix = useRef<HTMLElement>(null);
  const origin = typeof window === 'undefined' ? 'https://ig-friends-tracker.vercel.app' : window.location.origin;
  const address = origin + '/share#';

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied('ok');
    } catch {
      setCopied('manual');
      if (prefix.current) {
        const selection = window.getSelection();
        selection?.selectAllChildren(prefix.current);
      }
    }
  }

  return (
    <div className="demo-screen min-h-dvh bg-[#f4f7f5] text-[#152a25]">
      <PublicHeader narrow />
      <main className="mx-auto max-w-3xl px-4 pb-16 pt-5 leading-relaxed sm:px-8">
        <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-[2.65rem]">{t('guide.title')}</h1>
        <p className="mt-4 text-pretty text-[#425f56] sm:text-lg">{t('guide.intro')}</p>
        <nav aria-label={t('guide.link')} className="mb-5 mt-3 flex flex-wrap gap-x-5 text-sm font-semibold text-[#145b47]">
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#paste">{t('import.paste')}</a>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#iphone">iPhone</a>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#android">Android</a>
          <a className="inline-flex min-h-11 items-center underline underline-offset-4" href="#photo">{t('guide.photoLink')}</a>
        </nav>

        <section id="paste" className="scroll-mt-6 space-y-4 rounded-2xl border border-[#dbe4df] bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold">{t('guide.paste')}</h2>
          <p>{t('guide.pasteBody')}</p>
          <ProfileImport />
          <p className="text-sm text-[#45615a]">{t('guide.review')}</p>
        </section>

        <section id="iphone" className="mt-9 scroll-mt-6 space-y-4">
          <h2 className="text-xl font-bold sm:text-2xl">{t('guide.ios')}</h2>
          <ol className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-[#17634d]">
            <li>{t('guide.ios1')}</li>
            <li>{t('guide.ios2')}</li>
            <li>{t('guide.ios3')}</li>
          </ol>
          <div className="rounded-xl bg-[#deeee7] px-4 py-3">
            <code ref={prefix} className="block select-all break-all font-mono text-sm">{address}</code>
            <button onClick={copyAddress} aria-label={t('guide.copy')} className="mt-2 flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-[#145b47] hover:bg-[#f4f7f5]">
              {copied === 'ok' ? <Check size={16} /> : <Copy size={16} />}
              <span role="status">{copied === 'ok' ? t('avatar.copied') : t('guide.copy')}</span>
            </button>
            {copied === 'manual' && <p role="status" className="mt-2 text-sm">{t('guide.manual')}</p>}
          </div>
          <p className="text-[#425f56]">{t('guide.ios4')}</p>
          <a href="https://support.apple.com/en-gb/guide/shortcuts/apd163eb9f95/ios" target="_blank" rel="noreferrer"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-[#145b47] underline underline-offset-4">{t('guide.apple')}</a>
        </section>

        <section id="android" className="mt-6 scroll-mt-6 space-y-4 border-t border-[#cfdfd9] pt-7">
          <h2 className="text-xl font-bold sm:text-2xl">{t('guide.android')}</h2>
          <ol className="list-decimal space-y-3 pl-6 marker:font-semibold marker:text-[#17634d]">
            <li><Link className="inline-flex min-h-11 items-center font-semibold text-[#145b47] underline" to={home(language)}>{t('guide.home')}</Link> · {t('guide.android1')}</li>
            <li>{t('guide.android2')}</li>
            <li>{t('guide.android3')}</li>
          </ol>
        </section>

        <section id="photo" className="mt-8 scroll-mt-6 space-y-4 border-t border-[#cfdfd9] pt-7">
          <h2 className="text-xl font-bold sm:text-2xl">{t('guide.photo')}</h2>
          <p>{t('guide.photoBody')}</p>
          <p>{t('guide.trouble')}</p>
        </section>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#145b47] px-5 font-semibold text-white hover:bg-[#0a4938]" to={demoPath(language)}>
            {t('demo.link')} <ArrowRight size={17} />
          </Link>
          <Link to="/privacy" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#145b47] underline">{t('login.privacy')}</Link>
        </div>
      </main>
    </div>
  );
}
