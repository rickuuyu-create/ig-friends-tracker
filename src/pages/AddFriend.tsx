import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { FriendRecord, addFriend, fetchFriends } from '../lib/api';
import { getAccessToken } from '../lib/firebase';
import { parseProfile, validHandle, type ImportDraft } from '../lib/profile';
import { useProfileFields } from '../lib/useProfileFields';
import AvatarUploadField from '../components/AvatarUploadField';
import InstagramIdField from '../components/InstagramIdField';
import TagPicker from '../components/TagPicker';
import { useI18n } from '../i18n';

export default function AddFriend({ spreadsheetId, note, onMatch }: {
  spreadsheetId: string; note: string; onMatch: (friends: FriendRecord[]) => void;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const draft = useLocation().state as ImportDraft | null;
  const [isSaving, setIsSaving] = useState(false);
  const [checking, setChecking] = useState(true);
  const [failed, setFailed] = useState(false);
  const [existing, setExisting] = useState<FriendRecord[]>([]);
  const [formData, setFormData] = useState({
    username: draft?.handle || '', name: '', occasion: '', date: new Date().toLocaleDateString('sv-SE'),
    location: '', tags: '', notes: draft?.handle ? note : '', photoUrl: '', reminderDate: '', instagramUserId: '',
    birthday: '',
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const token = await getAccessToken();
        if (!token) throw new Error('Missing token');
        const friends = await fetchFriends(token, spreadsheetId);
        if (cancelled) return;
        const match = draft?.handle && friends.find(friend =>
          friend.username.trim().toLowerCase() === draft.handle.toLowerCase());
        if (match) {
          onMatch(friends);
          navigate('/edit/' + encodeURIComponent(match.id), { replace: true, state: draft });
          return;
        }
        setExisting(friends);
        setChecking(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [spreadsheetId, draft, navigate]);

  const { change: handleChange, editField, onProfile, fetching, setFetching } = useProfileFields(formData, setFormData);

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    // Use the same import path on a blank Add screen. Never discard a draft.
    const { date, ...fields } = formData;
    if (draft?.handle || Object.values(fields).some(Boolean) || date !== new Date().toLocaleDateString('sv-SE')) return;
    const handle = parseProfile(event.clipboardData.getData('text'));
    if (!handle) return;
    event.preventDefault();
    navigate('/add', { replace: true, state: { handle, auto: true } });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (checking || isSaving || fetching || !validHandle(formData.username)) return;
    if (!spreadsheetId) {
      alert(t('form.databaseNotReady'));
      return;
    }

    const permanentId = formData.instagramUserId.trim();
    const username = formData.username.trim().toLocaleLowerCase();
    const duplicate = existing.find((friend) =>
      (permanentId && (friend.instagramUserId || '').trim() === permanentId)
      || friend.username.trim().toLocaleLowerCase() === username,
    );
    if (duplicate && !window.confirm(t('form.duplicate', {
      username: duplicate.username,
      name: duplicate.name ? ` (${duplicate.name})` : '',
    }))) return;

    setIsSaving(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error(t('form.notAuthenticated'));
      const newFriend: FriendRecord = {
        id: crypto.randomUUID(),
        ...formData,
        originalUsername: formData.username,
        usernameHistory: formData.username,
        lastCheckedAt: '',
      };
      await addFriend(token, spreadsheetId, newFriend);
      navigate('/', { replace: true });
    } catch (error: any) {
      console.error(error);
      alert(error?.message || t('form.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  if (failed) return (
    <div role="alert" className="mx-auto max-w-md space-y-4 p-6">
      <p>{t('import.retry')}</p>
      <button onClick={() => window.location.reload()} className="mr-4 text-indigo-700">{t('common.sync')}</button>
      <Link to="/">{t('common.back')}</Link>
    </div>
  );
  if (checking && draft?.handle) return <p role="status" className="p-10 text-center">{t('common.loading')}</p>;

  return (
    <div className="mx-auto flex h-screen max-w-md flex-col bg-gray-50">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="-ml-2 flex h-9 w-9 flex-none items-center justify-center rounded-full text-gray-500 hover:bg-gray-100" title={t('common.back')}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="truncate text-xl font-bold text-gray-900">{t('form.newFriend')}</h1>
        </div>
        <button
          data-tour="save-friend"
          type="button"
          onClick={handleSubmit}
          disabled={checking || isSaving || fetching || !validHandle(formData.username)}
          className="flex h-10 flex-none items-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSaving ? <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Save className="h-4 w-4" />}
          {fetching ? t('instagramId.fetching') : isSaving ? t('common.saving') : t('common.save')}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        <form id="add-form" onSubmit={handleSubmit} className="space-y-5">
          <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase text-gray-400">{t('form.profile')}</h2>
            <div>
              <label htmlFor="username" className="mb-1 block text-sm font-medium text-gray-700">{t('form.username')} *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                <input type="text" id="username" name="username" onPaste={handlePaste} autoCapitalize="none" spellCheck={false} required value={formData.username} onChange={handleChange} className="w-full rounded-lg border border-gray-300 py-2 pl-8 pr-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" placeholder="cristiano" />
              </div>
              {((formData.username && !validHandle(formData.username)) || (!formData.username && draft?.handle === '')) &&
                <p role="alert" className="mt-1 text-xs text-red-700">{t('import.invalid')}</p>}
            </div>
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">{t('form.realName')}</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" placeholder="Chris" />
            </div>
            <div>
              <label htmlFor="notes" className="mb-1 block text-sm font-medium text-gray-700">{t('form.notes')}</label>
              <textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} rows={2} className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" placeholder={t('form.notesPlaceholder')} />
            </div>
            <AvatarUploadField value={formData.photoUrl} onChange={value => editField('photoUrl', value)} name={formData.name || formData.username} username={formData.username} />
            <InstagramIdField
              value={formData.instagramUserId}
              onChange={value => editField('instagramUserId', value)}
              username={formData.username}
              imported={!!draft?.handle && draft.handle.toLowerCase() === formData.username.toLowerCase()}
              automatic={draft?.auto && draft.handle.toLowerCase() === formData.username.toLowerCase() && (!formData.instagramUserId || !formData.photoUrl)}
              onProfile={onProfile}
              onBusy={setFetching}
              hasPhoto={!!formData.photoUrl}
            />
            <div data-tour="birthday">
              <label htmlFor="birthday" className="mb-1 block text-sm font-medium text-gray-700">{t('form.birthday')}</label>
              <input type="date" id="birthday" name="birthday" value={formData.birthday} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
            </div>
          </section>

          <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase text-gray-400">{t('form.meetingContext')}</h2>
            <div>
              <label htmlFor="occasion" className="mb-1 block text-sm font-medium text-gray-700">{t('form.occasion')}</label>
              <input type="text" id="occasion" name="occasion" value={formData.occasion} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" placeholder={t('form.occasionPlaceholder')} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="date" className="mb-1 block text-sm font-medium text-gray-700">{t('form.date')}</label>
                <input type="date" id="date" name="date" value={formData.date} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
              </div>
              <div>
                <label htmlFor="location" className="mb-1 block text-sm font-medium text-gray-700">{t('form.location')}</label>
                <input type="text" id="location" name="location" value={formData.location} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" placeholder={t('form.locationPlaceholder')} />
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-bold uppercase text-gray-400">{t('form.details')}</h2>
            <TagPicker value={formData.tags} onChange={(tags) => setFormData((current) => ({ ...current, tags }))} friends={existing} tourId="form-tags" />
            <div>
              <label htmlFor="reminderDate" className="mb-1 block text-sm font-medium text-gray-700">{t('form.reminder')}</label>
              <input type="date" id="reminderDate" name="reminderDate" value={formData.reminderDate} onChange={handleChange} className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200" />
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}
