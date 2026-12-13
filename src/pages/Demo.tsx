import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronRight, PencilLine, RotateCcw, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicHeader from '../components/PublicHeader';
import { useI18n } from '../i18n';
import { matchesFriend } from '../lib/search';

const people = [
  { name: 'Leo', username: 'demo.leo', occasion: 'demo.occasion2', note: 'demo.note2', color: 'bg-[#fae5d2] text-[#884523]' },
  { name: 'Mira', username: 'demo.mira', occasion: 'demo.occasion1', note: 'demo.note1', color: 'bg-[#cdeae0] text-[#155848]' },
  { name: 'Yui', username: 'demo.yui', occasion: 'demo.occasion3', note: 'demo.note3', color: 'bg-[#dae8fa] text-[#294f82]' },
] as const;

export default function Demo() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState('');
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);
  const contacts = people.map(person => ({
    ...person, notes: edits[person.username] ?? t(person.note), occasion: t(person.occasion),
  }));
  const results = contacts.filter(friend => matchesFriend(friend, query));
  const found = results.length === 1 && results[0].name === 'Mira' && query.normalize('NFKC').includes('35');

  function search(value: string) {
    setQuery(value);
    setSaved(false);
    setEditing('');
  }

  function save(event: FormEvent) {
    event.preventDefault();
    if (!editing || !draft.trim()) return;
    setEdits(old => ({ ...old, [editing]: draft.trim() }));
    search('');
    setSaved(true);
  }

  return (
    <div className="demo-screen min-h-dvh bg-[#f4f7f5] text-[#152a25]">
      <PublicHeader />

      <main className="mx-auto grid max-w-5xl items-center gap-5 px-4 pb-10 pt-4 sm:px-8 md:min-h-[76dvh] md:grid-cols-[0.85fr_1.15fr] md:gap-x-12 lg:gap-x-20">
        <div className="md:col-start-1 md:row-start-1 md:self-end">
          <h1 className="text-balance text-[1.8rem] font-bold leading-[1.2] tracking-tight sm:text-[2.25rem] lg:text-[2.9rem]">{t('demo.title')}</h1>
          <p className="mt-3 max-w-md text-pretty leading-relaxed text-[#45615a] sm:text-lg">{t('demo.tip')}</p>
        </div>

        <section aria-labelledby="demo-list" className="demo-list min-w-0 rounded-2xl border border-[#dbe4df] bg-white px-4 pb-4 shadow-[0_10px_35px_-20px_rgba(18,52,42,0.2)] sm:px-6 md:col-start-2 md:row-span-2 md:row-start-1">
          <div className="flex items-center justify-between py-2 sm:py-3">
            <h2 id="demo-list" className="font-semibold sm:text-lg">{t('demo.sample')}</h2>
            <button className="flex min-h-11 items-center gap-1.5 text-sm text-[#365f53] hover:underline"
              onClick={() => { setEdits({}); search(''); setDraft(''); }}>
              <RotateCcw size={15} aria-hidden="true" />{t('demo.reset')}
            </button>
          </div>
          <div className="flex min-h-12 items-center gap-2 rounded-xl bg-[#f1f5f3] pl-3 focus-within:ring-2 focus-within:ring-[#186853]">
            <Search size={19} className="shrink-0 text-[#537268]" aria-hidden="true" />
            <input value={query} disabled={!!editing} aria-label={t('demo.search')} autoComplete="off"
              onChange={e => search(e.target.value)} placeholder={t('demo.search')}
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#577069]" />
            {query && !editing && <button aria-label={t('demo.clear')} className="grid size-11 place-items-center" onClick={() => search('')}><X size={18} /></button>}
          </div>
          <div className="my-2 flex flex-wrap items-center gap-1.5 text-sm">
            <span className="mr-1 text-[#546d64]">{t('demo.try')}</span>
            {['35mm', t('demo.coffee'), t('demo.travel')].map(word =>
              <button key={word} disabled={!!editing} aria-pressed={query === word}
                className="min-h-11 rounded-lg px-2.5 font-semibold text-[#12624c] hover:bg-[#eff5f2] aria-pressed:bg-[#17634d] aria-pressed:text-white disabled:opacity-50"
                onClick={() => search(query === word ? '' : word)}>{word}</button>)}
          </div>
          <p role="status" className="text-sm font-medium text-[#2f6352]">
            {saved ? t('demo.updated') : found && !editing ? t('demo.goal') : t('demo.matched', { count: results.length })}
          </p>
          <ul className="mt-2 divide-y divide-[#e6eeeb] border-y border-[#e6eeeb]">
            {results.map(friend => (
              <li key={friend.username}>
                {editing === friend.username ? (
                  <form onSubmit={save} className="space-y-3 py-4">
                    <label htmlFor="demo-note" className="block font-semibold">{friend.name} · {t('demo.edit')}</label>
                    <textarea id="demo-note" rows={3} maxLength={240} value={draft} autoFocus
                      onChange={event => setDraft(event.target.value)}
                      className="block w-full resize-y rounded-lg border border-[#b7cbc3] p-3" />
                    <div className="flex flex-wrap justify-end gap-3">
                      <button type="button" className="min-h-11 px-2 text-sm" onClick={() => setEditing('')}>{t('common.cancel')}</button>
                      <button type="submit" disabled={!draft.trim()} className="flex min-h-11 items-center gap-2 rounded-lg bg-[#145b47] px-4 text-sm font-semibold text-white disabled:opacity-50">
                        <Check size={17} />{t('demo.save')}
                      </button>
                    </div>
                  </form>
                ) : (
                  <button className="group flex w-full items-center gap-3 py-3 text-left sm:py-4 disabled:opacity-50" disabled={!!editing}
                    aria-label={[friend.name, friend.username, friend.occasion, query || saved ? friend.notes : '', t('demo.edit')].join(' · ')}
                    onClick={() => { setEditing(friend.username); setDraft(friend.notes); setSaved(false); }}>
                    <span className={'grid size-10 shrink-0 place-items-center rounded-full font-bold ' + friend.color}>{friend.name[0]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <strong className="font-semibold">{friend.name}</strong>
                        <span className="text-xs text-[#58716b]">@{friend.username}</span>
                      </span>
                      <span className="block break-words text-sm leading-5 text-[#47635a]">{query || saved || edits[friend.username] ? friend.notes : friend.occasion}</span>
                    </span>
                    {query ? <PencilLine aria-hidden="true" className="shrink-0 text-[#257159]" size={18} /> :
                      <ChevronRight aria-hidden="true" className="shrink-0 text-[#527b70] transition-transform group-hover:translate-x-0.5" size={19} />}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {!results.length && <p className="py-6 text-sm">{t('dashboard.noFriends')} <button onClick={() => search('')} className="min-h-11 font-semibold text-[#17634d] underline">{t('demo.clear')}</button></p>}
          <p className="mt-3 text-xs leading-relaxed text-[#526d64]">{t('demo.safety')}</p>
        </section>

        <div className="md:col-start-1 md:row-start-2 md:self-start">
          <Link to="/add" className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#145b47] px-5 font-semibold text-white hover:bg-[#0a4938] md:w-auto">
            {t('demo.start')} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-[#516c63]">{t('demo.real')}</p>
        </div>
      </main>
    </div>
  );
}
