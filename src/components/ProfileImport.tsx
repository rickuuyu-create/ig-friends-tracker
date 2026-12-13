import { useRef, useState } from 'react';
import { ClipboardPaste, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { parseProfile } from '../lib/profile';
import { useI18n } from '../i18n';

export default function ProfileImport({ invalid = false }: { invalid?: boolean }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const [invalidInput, setInvalidInput] = useState(invalid);
  const [manual, setManual] = useState(false);
  const [value, setValue] = useState('');

  function open(raw: string) {
    const handle = parseProfile(raw);
    if (!handle) {
      setInvalidInput(true);
      input.current?.focus();
      return;
    }
    setValue('');
    setInvalidInput(false);
    navigate('/add', { state: { handle, auto: true } });
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (/instagram\.com\/|^@/i.test(text.trim())) open(text);
      else { setInvalidInput(true); input.current?.focus(); }
    } catch {
      setManual(true);
      input.current?.focus();
    }
  }

  return (
    <div className="space-y-1.5 text-left">
      <div className="flex items-center rounded-xl border border-[#b7cbc3] bg-white p-1 focus-within:ring-2 focus-within:ring-[#186853]">
        <input ref={input} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false}
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base text-gray-900 outline-none"
          placeholder={t('import.link')} aria-label={t('import.link')} value={value}
          onChange={e => { setValue(e.target.value); setInvalidInput(false); }}
          onPaste={e => { e.preventDefault(); open(e.clipboardData.getData('text')); }}
          onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) open(value); }} />
        <button type="button" className="flex min-h-11 items-center gap-1 rounded-lg bg-[#e2f1ec] px-3 py-2.5 text-sm font-semibold text-[#145b47] hover:bg-[#cdeae0]"
          onClick={() => value ? open(value) : paste()}>
          {value ? <ArrowRight size={17} /> : <ClipboardPaste size={16} />}
          {value ? t('common.open') : t('import.paste')}
        </button>
      </div>
      {invalidInput ? <p role="alert" className="text-xs text-red-700">{t('import.invalid')}</p> :
        manual && <p role="status" className="text-xs text-gray-600">{t('import.manual')}</p>}
    </div>
  );
}
