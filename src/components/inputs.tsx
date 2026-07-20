import { useEffect, useRef, useState } from 'react';
import { Mic, Volume2, Plus, Minus, Check, Square } from 'lucide-react';
import type { Lang } from '../i18n/i18n';
import { speak, listen, sttAvailable, type ListenHandle } from '../services/speech';
import { parseSpokenNumber } from '../lib/numberParse';
import { inrCompact } from '../lib/format';

/** Small round button that reads `text` aloud in `lang`. */
export function SpeakButton({ text, lang, className = '' }: { text: string; lang: Lang; className?: string }) {
  return (
    <button type="button" onClick={() => speak(text, lang)} aria-label="Listen"
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 hover:bg-brand-100 ${className}`}>
      <Volume2 size={18} />
    </button>
  );
}

/** A labelled question that is spoken aloud on mount and repeatable via the speaker. */
export function SpokenLabel({ text, lang, autoSpeak = false }: { text: string; lang: Lang; autoSpeak?: boolean }) {
  useEffect(() => { if (autoSpeak) speak(text, lang); /* eslint-disable-next-line */ }, [text, lang]);
  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-lg font-bold text-slate-800">{text}</h2>
      <SpeakButton text={text} lang={lang} />
    </div>
  );
}

/** Mic + editable field. Voice fills it; numeric answers are parsed to rupees/count. */
export function VoiceField({
  lang, value, onChange, placeholder, numeric = false, promptText,
}: {
  lang: Lang; value: string; onChange: (v: string) => void;
  placeholder?: string; numeric?: boolean; promptText?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [interim, setInterim] = useState('');
  const handleRef = useRef<ListenHandle | null>(null);
  const available = sttAvailable();

  const start = () => {
    if (promptText) speak(promptText, lang);
    setBusy(true); setInterim('');
    handleRef.current = listen(lang, {
      onResult: (text, isFinal) => {
        setInterim(text);
        if (isFinal) {
          if (numeric) { const n = parseSpokenNumber(text); onChange(n != null ? String(n) : value); }
          else onChange(text);
          setInterim('');
        }
      },
      onEnd: () => setBusy(false),
      onError: () => setBusy(false),
    });
  };
  const stop = () => { handleRef.current?.stop(); setBusy(false); };

  return (
    <div className="flex items-stretch gap-2">
      <input
        value={busy && interim ? interim : value}
        onChange={(e) => onChange(e.target.value)}
        inputMode={numeric ? 'numeric' : 'text'}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400"
      />
      <button type="button" onClick={busy ? stop : start}
        aria-label={busy ? 'Stop' : 'Speak'}
        className={`flex w-14 shrink-0 items-center justify-center rounded-xl text-white ${busy ? 'bg-red-500 animate-pulse' : available ? 'bg-brand-600 hover:bg-brand-700' : 'bg-slate-300'}`}
        title={available ? 'Tap and speak' : 'Voice not available'}>
        {busy ? <Square size={20} /> : <Mic size={22} />}
      </button>
    </div>
  );
}

export interface TileOption { value: string; emoji: string; label: string }

/** Big tappable picture tiles; each speaks its label on tap. */
export function IconPickGrid({
  options, value, onPick, lang, cols = 3, multi = false, selected = [],
}: {
  options: TileOption[]; value?: string; onPick: (v: string) => void; lang: Lang;
  cols?: number; multi?: boolean; selected?: string[];
}) {
  return (
    <div className={`grid gap-2.5`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const on = multi ? selected.includes(o.value) : value === o.value;
        return (
          <button key={o.value} type="button"
            onClick={() => { speak(o.label, lang); onPick(o.value); }}
            className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center transition ${on ? 'border-brand-500 bg-brand-50 ring-2 ring-brand-200' : 'border-slate-200 bg-white hover:border-brand-300'}`}>
            <span className="text-3xl leading-none">{o.emoji}</span>
            <span className="text-xs font-semibold text-slate-700">{o.label}</span>
            {on && multi && <Check size={14} className="text-brand-600" />}
          </button>
        );
      })}
    </div>
  );
}

/** Minus / big number / plus counter for whole quantities. */
export function TapCounter({ value, onChange, min = 0, max = 99 }: { value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  const btn = 'flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95';
  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" aria-label="Less" className={btn} onClick={() => onChange(Math.max(min, value - 1))}><Minus size={24} /></button>
      <div className="w-16 text-center text-3xl font-bold tabular text-slate-900">{value}</div>
      <button type="button" aria-label="More" className={btn} onClick={() => onChange(Math.min(max, value + 1))}><Plus size={24} /></button>
    </div>
  );
}

/** Rupee amount via slider + voice, shown large with a note-stack picture. */
export function RupeeInput({ lang, value, onChange, max = 10000, step = 100, promptText }: {
  lang: Lang; value: number; onChange: (v: number) => void; max?: number; step?: number; promptText?: string;
}) {
  const notes = Math.max(0, Math.min(12, Math.round((value / max) * 12)));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-3xl font-extrabold text-emerald-700">{inrCompact(value)}</div>
        <VoiceMoneyButton lang={lang} onValue={onChange} promptText={promptText} />
      </div>
      <div className="flex flex-wrap gap-0.5 text-lg" aria-hidden>{Array.from({ length: notes }).map((_, i) => <span key={i}>💵</span>)}</div>
      <input type="range" min={0} max={max} step={step} value={Math.min(value, max)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-3 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-600" />
    </div>
  );
}

function VoiceMoneyButton({ lang, onValue, promptText }: { lang: Lang; onValue: (v: number) => void; promptText?: string }) {
  const [busy, setBusy] = useState(false);
  const handleRef = useRef<ListenHandle | null>(null);
  const start = () => {
    if (promptText) speak(promptText, lang);
    setBusy(true);
    handleRef.current = listen(lang, {
      onResult: (text, isFinal) => { if (isFinal) { const n = parseSpokenNumber(text); if (n != null) onValue(n); setBusy(false); } },
      onEnd: () => setBusy(false), onError: () => setBusy(false),
    });
  };
  return (
    <button type="button" onClick={busy ? () => { handleRef.current?.stop(); setBusy(false); } : start}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-white ${busy ? 'bg-red-500 animate-pulse' : 'bg-brand-600 hover:bg-brand-700'}`}>
      {busy ? <Square size={16} /> : <Mic size={16} />} {busy ? '…' : ''}
    </button>
  );
}

/** Two large yes/no tap targets. */
export function YesNo({ value, onChange, lang, yesLabel, noLabel }: {
  value: boolean | null; onChange: (v: boolean) => void; lang: Lang; yesLabel: string; noLabel: string;
}) {
  const base = 'flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 py-4 text-lg font-bold transition';
  return (
    <div className="flex gap-3">
      <button type="button" onClick={() => { speak(yesLabel, lang); onChange(true); }}
        className={`${base} ${value === true ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-600'}`}>✅ {yesLabel}</button>
      <button type="button" onClick={() => { speak(noLabel, lang); onChange(false); }}
        className={`${base} ${value === false ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 text-slate-600'}`}>❌ {noLabel}</button>
    </div>
  );
}
