import { Link } from 'react-router-dom';
import { guidePath, localPath } from '../lib/publicPages';
import { useI18n } from '../i18n';

export default function ShareGuide() {
  const { language, t } = useI18n();
  const origin = typeof window === 'undefined' ? 'https://ig-friends-tracker.vercel.app' : window.location.origin;
  return (
    <details className="text-left text-sm leading-relaxed text-gray-600">
      <summary className="min-h-11 cursor-pointer py-2.5 font-medium text-indigo-700">{t('import.guide')}</summary>
      <Link to={localPath(language, guidePath)} className="inline-flex min-h-11 items-center font-semibold text-indigo-700 underline">{t('guide.link')}</Link>
      <p className="mt-3">{t('import.android')}</p>
      <p className="mt-3">{t('import.ios')}</p>
      <code className="mt-2 block select-all break-all rounded-lg bg-gray-100 p-2 text-xs">{origin}/share#</code>
      <p className="mt-3">{t('import.optional')}</p>
    </details>
  );
}
