import { Globe2 } from 'lucide-react';
import { locales, type Language, useI18n } from '../i18n';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useI18n();
  return (
    <label className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 text-sm text-gray-700">
      {!compact && <Globe2 className="h-4 w-4 text-gray-500" />}
      <select value={language} aria-label={t('settings.language')} className="h-11 bg-transparent text-xs font-medium"
        onChange={e => setLanguage(e.target.value as Language)}>
        {(Object.keys(locales) as Language[]).map(lang =>
          <option key={lang} value={lang} lang={locales[lang].tag}>{locales[lang].name}</option>)}
      </select>
    </label>
  );
}
