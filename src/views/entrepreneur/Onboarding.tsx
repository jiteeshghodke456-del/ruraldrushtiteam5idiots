import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import { useI18n, isRtl, LANGUAGES, type Lang } from '../../i18n/i18n';
import { wt } from '../../i18n/wizard';
import { SECTOR_LIST } from '../../data/sectors';
import { enterpriseFromEntry, type EntryInput } from '../../data/entry';
import { useStore } from '../../lib/store';
import { speak } from '../../services/speech';
import { sbEnabled, sbUpsertKyc } from '../../services/supabase';
import { inr, inrCompact } from '../../lib/format';
import type { EntityType, Sector } from '../../lib/types';
import {
  SpokenLabel, SpeakButton, VoiceField, IconPickGrid, TapCounter, RupeeInput, YesNo, type TileOption,
} from '../../components/inputs';

const ASSETS: TileOption[] = [
  { value: 'cow', emoji: '🐄', label: 'Cow' }, { value: 'buffalo', emoji: '🐃', label: 'Buffalo' },
  { value: 'goat', emoji: '🐐', label: 'Goats' }, { value: 'machine', emoji: '⚙️', label: 'Machine' },
  { value: 'shop', emoji: '🏪', label: 'Shop' }, { value: 'vehicle', emoji: '🛺', label: 'Vehicle' },
  { value: 'cold', emoji: '❄️', label: 'Cold storage' }, { value: 'solar', emoji: '🔆', label: 'Solar pump' },
];

const STEPS = 5;

export function Onboarding() {
  const nav = useNavigate();
  const { lang, setLang } = useI18n();
  const { addEnterprise } = useStore();
  const [step, setStep] = useState(0);

  // collected state
  const [sector, setSector] = useState<Sector | ''>('');
  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [family, setFamily] = useState(4);
  const [membership, setMembership] = useState<EntityType>('Individual');
  const [mobile, setMobile] = useState('');
  const [years, setYears] = useState(3);
  const [assets, setAssets] = useState<string[]>([]);
  const [dailyEarning, setDailyEarning] = useState(1500);
  const [dailyExpense, setDailyExpense] = useState(1000);
  const [hasLoan, setHasLoan] = useState<boolean | null>(null);
  const [emi, setEmi] = useState(3000);
  const [outstanding, setOutstanding] = useState(50000);
  const [savings, setSavings] = useState(20000);

  const T = (k: string) => wt(lang, k);
  const assetLabel = (v: string) => T('w.asset.' + (v === 'cold' ? 'cold' : v));
  const sectorName = (s: string) => SECTOR_LIST.find((x) => x.key === s)?.name ?? s;

  const canNext = step !== 1 || sector !== '';

  const finish = () => {
    const id = 'USR-' + Date.now().toString(36).toUpperCase();
    const input: EntryInput = {
      name: name || 'My Enterprise', owner: name || 'Owner', type: membership,
      sector: (sector || 'dairy') as Sector,
      district: village || 'My District', state: 'My State',
      monthlyIncome: Math.round(dailyEarning * 30),
      monthlyExpense: Math.round(dailyExpense * 30),
      savings, loanOutstanding: hasLoan ? outstanding : 0, monthlyEmi: hasLoan ? emi : 0,
    };
    // Keep the richer KYC locally (Enterprise model stays lean; Supabase phase migrates this).
    try {
      localStorage.setItem('drishti.kyc.' + id, JSON.stringify({ age, gender, family, mobile, years, assets }));
    } catch { /* ignore */ }
    addEnterprise(enterpriseFromEntry(input, id));
    if (sbEnabled()) sbUpsertKyc(id, { age, gender, family, mobile, years, assets });
    nav('/me');
  };

  const langOptions: TileOption[] = LANGUAGES.map((l) => ({ value: l.code, emoji: '🗣️', label: l.native }));
  const sectorOptions: TileOption[] = SECTOR_LIST.map((s) => ({ value: s.key, emoji: s.emoji, label: s.name }));
  const genderOptions: TileOption[] = [
    { value: 'female', emoji: '👩', label: T('w.female') }, { value: 'male', emoji: '👨', label: T('w.male') },
    { value: 'other', emoji: '🧑', label: T('w.other') },
  ];
  const memberOptions: TileOption[] = [
    { value: 'SHG', emoji: '🧺', label: T('w.shg') }, { value: 'FPO', emoji: '🤝', label: T('w.fpo') },
    { value: 'Individual', emoji: '🧍', label: T('w.individual') },
  ];

  const summaryText = [
    T('w.summary') + ':', sectorName(sector), name,
    T('w.dailyEarning') + ' ' + inrCompact(dailyEarning),
    T('w.dailyExpense') + ' ' + inrCompact(dailyExpense),
    T('w.savings') + ' ' + inrCompact(savings),
  ].filter(Boolean).join('. ');

  return (
    <div dir={isRtl(lang) ? 'rtl' : 'ltr'} lang={lang} className="mx-auto max-w-md space-y-5 pb-24">
      {/* progress */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-400">
          <span>{T('w.step')} {step + 1} {T('w.of')} {STEPS}</span>
          <Sparkles size={14} className="text-brand-500" />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${((step + 1) / STEPS) * 100}%` }} />
        </div>
      </div>

      {/* STEP 0 — language */}
      {step === 0 && (
        <div>
          <SpokenLabel text={T('w.chooseLanguage')} lang={lang} autoSpeak />
          <IconPickGrid options={langOptions} value={lang} lang={lang} cols={3}
            onPick={(v) => { setLang(v as Lang); speak(wt(v as Lang, 'w.hello'), v as Lang); }} />
        </div>
      )}

      {/* STEP 1 — business */}
      {step === 1 && (
        <div>
          <SpokenLabel text={T('w.chooseBusiness')} lang={lang} autoSpeak />
          <IconPickGrid options={sectorOptions} value={sector} lang={lang} cols={3} onPick={(v) => setSector(v as Sector)} />
        </div>
      )}

      {/* STEP 2 — KYC */}
      {step === 2 && (
        <div className="space-y-5">
          <SpokenLabel text={T('w.aboutYou')} lang={lang} autoSpeak />
          <Q text={T('w.name')} lang={lang}><VoiceField lang={lang} value={name} onChange={setName} promptText={T('w.name')} placeholder={T('w.name')} /></Q>
          <Q text={T('w.village')} lang={lang}><VoiceField lang={lang} value={village} onChange={setVillage} promptText={T('w.village')} placeholder={T('w.village')} /></Q>
          <Q text={T('w.age')} lang={lang}><VoiceField lang={lang} value={age} onChange={setAge} numeric promptText={T('w.age')} placeholder="35" /></Q>
          <Q text={T('w.gender')} lang={lang}><IconPickGrid options={genderOptions} value={gender} lang={lang} cols={3} onPick={setGender} /></Q>
          <Q text={T('w.family')} lang={lang}><TapCounter value={family} onChange={setFamily} min={1} max={20} /></Q>
          <Q text={T('w.member')} lang={lang}><IconPickGrid options={memberOptions} value={membership} lang={lang} cols={3} onPick={(v) => setMembership(v as EntityType)} /></Q>
          <Q text={T('w.mobile')} lang={lang}>
            <input value={mobile} onChange={(e) => setMobile(e.target.value.replace(/[^0-9]/g, ''))} inputMode="numeric" maxLength={10}
              placeholder="90000 00000" className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-lg outline-none focus:border-brand-400" />
          </Q>
        </div>
      )}

      {/* STEP 3 — business details */}
      {step === 3 && (
        <div className="space-y-5">
          <SpokenLabel text={T('w.aboutBusiness')} lang={lang} autoSpeak />
          <Q text={T('w.years')} lang={lang}><TapCounter value={years} onChange={setYears} min={0} max={40} /></Q>
          <Q text={T('w.assets')} lang={lang}>
            <IconPickGrid options={ASSETS.map((a) => ({ ...a, label: assetLabel(a.value) }))} lang={lang} cols={4} multi selected={assets}
              onPick={(v) => setAssets((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]))} />
          </Q>
          <Q text={T('w.dailyEarning')} lang={lang}><RupeeInput lang={lang} value={dailyEarning} onChange={setDailyEarning} max={20000} step={100} promptText={T('w.dailyEarning')} /></Q>
          <Q text={T('w.dailyExpense')} lang={lang}><RupeeInput lang={lang} value={dailyExpense} onChange={setDailyExpense} max={20000} step={100} promptText={T('w.dailyExpense')} /></Q>
          <Q text={T('w.hasLoan')} lang={lang}><YesNo value={hasLoan} onChange={setHasLoan} lang={lang} yesLabel={T('w.yes')} noLabel={T('w.no')} /></Q>
          {hasLoan && (
            <>
              <Q text={T('w.emi')} lang={lang}><RupeeInput lang={lang} value={emi} onChange={setEmi} max={50000} step={500} promptText={T('w.emi')} /></Q>
              <Q text={T('w.outstanding')} lang={lang}><RupeeInput lang={lang} value={outstanding} onChange={setOutstanding} max={500000} step={1000} promptText={T('w.outstanding')} /></Q>
            </>
          )}
          <Q text={T('w.savings')} lang={lang}><RupeeInput lang={lang} value={savings} onChange={setSavings} max={200000} step={1000} promptText={T('w.savings')} /></Q>
        </div>
      )}

      {/* STEP 4 — confirm */}
      {step === 4 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <SpokenLabel text={T('w.check')} lang={lang} autoSpeak />
          </div>
          <button type="button" onClick={() => speak(summaryText, lang)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 text-sm font-semibold text-brand-700">
            <SpeakButton text={summaryText} lang={lang} /> {T('w.readAloud')}
          </button>
          <div className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <Row k={T('w.chooseBusiness')} v={`${SECTOR_LIST.find((s) => s.key === sector)?.emoji ?? ''} ${sectorName(sector)}`} />
            <Row k={T('w.name')} v={name || '—'} />
            <Row k={T('w.village')} v={village || '—'} />
            <Row k={T('w.dailyEarning')} v={`${inr(dailyEarning)} ${T('w.perDay')}`} />
            <Row k={T('w.dailyExpense')} v={`${inr(dailyExpense)} ${T('w.perDay')}`} />
            <Row k={T('w.hasLoan')} v={hasLoan ? `${T('w.yes')} · ${inr(emi)} EMI` : T('w.no')} />
            <Row k={T('w.savings')} v={inr(savings)} />
            {assets.length > 0 && <Row k={T('w.assets')} v={assets.map(assetLabel).join(', ')} />}
          </div>
        </div>
      )}

      {/* fixed bottom nav */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center gap-3 px-4 py-3">
          {step > 0 && (
            <button type="button" onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1 rounded-xl border-2 border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600">
              <ArrowLeft size={18} /> {T('w.back')}
            </button>
          )}
          {step < STEPS - 1 ? (
            <button type="button" disabled={!canNext} onClick={() => setStep((s) => s + 1)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-base font-bold text-white ${canNext ? 'bg-brand-700 hover:bg-brand-800' : 'bg-slate-300'}`}>
              {T('w.next')} <ArrowRight size={18} />
            </button>
          ) : (
            <button type="button" onClick={finish}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-3 text-base font-bold text-white hover:bg-emerald-700">
              <Check size={18} /> {T('w.finish')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Q({ text, lang, children }: { text: string; lang: Lang; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-700">{text}</span>
        <SpeakButton text={text} lang={lang} className="h-7 w-7" />
      </div>
      {children}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-50 py-1.5 last:border-0">
      <span className="text-xs text-slate-400">{k}</span>
      <span className="text-right text-sm font-semibold text-slate-800">{v}</span>
    </div>
  );
}
