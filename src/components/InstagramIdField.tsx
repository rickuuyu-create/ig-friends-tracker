import { compressImageToDataUrl } from '../lib/image';
import { validHandle } from '../lib/profile';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { hasApifyToken, fetchInstagramProfile, type IgProfile } from '../lib/apify';
import { useI18n } from '../i18n';

interface InstagramIdFieldProps {
  onBusy: (busy: boolean) => void;
  imported?: boolean;
  hasPhoto?: boolean;
  automatic?: boolean;
  value: string;
  onChange: (value: string) => void;
  username?: string;
  onProfile?: (profile: IgProfile) => void;
}

const LOOKUP_URL = 'https://commentpicker.com/instagram-user-id.php';

export default function InstagramIdField({ value, onChange, username, onProfile, imported, automatic, onBusy, hasPhoto }: InstagramIdFieldProps) {
  const { t } = useI18n();
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState('');
  const canAutoFetch = !!onProfile && hasApifyToken();

  const started = useRef(false);
  const active = useRef<AbortController | null>(null);
  const latest = useRef({ username, value });
  const notify = useRef(onProfile);
  notify.current = onProfile;
  latest.current = { username, value };
  useEffect(() => {
    setError('');
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [username]);
  useEffect(() => {
    if (!automatic || !canAutoFetch || started.current || localStorage.getItem('ig-auto-import') !== 'yes') return;
    // StrictMode remounts must not launch multiple paid runs.
    const timer = window.setTimeout(() => {
      if (active.current) return;
      started.current = true;
      history.replaceState({ ...history.state, usr: { handle: username, auto: false } }, '');
      void handleAutoFetch();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [automatic, canAutoFetch, username]);

  const handleAutoFetch = async () => {
    if (!username || !validHandle(username)) {
      setError(t('instagramId.enterUsername'));
      return;
    }
    setError('');
    const controller = new AbortController();
    active.current = controller;
    setIsFetching(true);
    onBusy(true);
    try {
      const profile = await fetchInstagramProfile(username, controller.signal);
      if (controller.signal.aborted) return;
      if (latest.current.username !== username) return;
      if (profile && latest.current.value && latest.current.value !== profile.id) {
        setError(t('import.mismatch'));
        return;
      }
      if (!profile) {
        setError(t('instagramId.notFound'));
        return;
      }
      // Instagram image URLs expire. Store a small copy when the image host
      // permits CORS. Otherwise keep the validated URL as a fallback.
      if (!hasPhoto && profile.profilePicUrl) {
        const timer = setTimeout(() => controller.abort(), 5000);
        try {
          const res = await fetch(profile.profilePicUrl, {
            credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal,
          });
          if (res.ok && res.headers.get('content-type')?.startsWith('image/')) {
            const blob = await res.blob();
            if (blob.size <= 5_000_000) {
              profile.profilePicUrl = await compressImageToDataUrl(new File([blob], 'avatar', { type: blob.type }));
            }
          }
        } catch { /* The direct image may still display in an img tag. */ }
        finally { clearTimeout(timer); }
      }
      if (active.current === controller && latest.current.username === username) notify.current?.(profile);
    } catch {
      if (!controller.signal.aborted && latest.current.username === username) setError(t('instagramId.lookupFailed'));
    } finally {
      active.current = null;
      setIsFetching(false);
      onBusy(false);
    }
  };

  return (
    <div data-tour="instagram-id">
      {imported && !canAutoFetch && (
        <p className="mb-3 rounded-lg bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-900">{t('import.optional')}</p>
      )}
      <div className="mb-1 flex items-center justify-between gap-3">
        <label htmlFor="instagram-id" className="block text-sm font-medium text-gray-700">{t('instagramId.label')}</label>
        {canAutoFetch && (
          <button
            type="button"
            onClick={() => {
              if (isFetching) {
                active.current?.abort();
                active.current = null;
              } else void handleAutoFetch();
            }}
            className="flex flex-none items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
          >
            {isFetching ? (
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {isFetching ? t('common.cancel') : t('instagramId.autoFetch')}
          </button>
        )}
      </div>
      <input
        type="text"
        inputMode="numeric"
        id="instagram-id"
        name="instagramUserId"
        value={value}
        onChange={(event) => onChange(event.target.value.trim())}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
        placeholder="e.g. 1234567890"
      />
      <div className="mt-1.5 flex items-start justify-between gap-3">
        <p className="text-xs leading-tight text-gray-500">
          {error ? <span className="text-red-600">{error}</span> : t('instagramId.hint')}
        </p>
        <a
          href={LOOKUP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-none items-center gap-0.5 whitespace-nowrap text-xs font-medium text-indigo-600 hover:underline"
        >
          {t('instagramId.find')}<ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
