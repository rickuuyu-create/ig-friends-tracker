import { Link } from 'react-router-dom';
import { home, useI18n } from '../i18n';
import LanguageSwitcher from './LanguageSwitcher';

export default function PublicHeader({ narrow = false }: { narrow?: boolean }) {
  const { language } = useI18n();
  return (
    <header className={'mx-auto flex w-full items-center justify-between gap-2 px-4 py-3 sm:px-8 sm:py-6 ' + (narrow ? 'max-w-3xl' : 'max-w-5xl')}>
      <Link to={home(language)} className="flex min-h-11 items-center gap-2 text-sm font-bold tracking-tight sm:text-lg">
        <img src="/icon-192.png" width="32" height="32" className="rounded-lg" alt="" />IG Friends Tracker
      </Link>
      <LanguageSwitcher compact />
    </header>
  );
}
