import { useI18n } from '../i18n';

export default function ShareGuide() {
  const { t } = useI18n();
  const origin = typeof window === 'undefined' ? 'https://ig-friends-tracker.vercel.app' : window.location.origin;
  return (
    <details className="text-left text-sm leading-relaxed text-gray-600">
      <summary className="cursor-pointer font-medium text-indigo-700">{t('import.guide')}</summary>
      <p className="mt-3">{t('import.android')}</p>
      <p className="mt-3">{t('import.ios')}</p>
      <code className="mt-2 block select-all break-all rounded-lg bg-gray-100 p-2 text-xs">{origin}/share#</code>
      <p className="mt-3">{t('import.optional')}</p>
    </details>
  );
}
