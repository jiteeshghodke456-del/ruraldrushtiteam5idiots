import { useEffect, useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Building2, Smartphone, Wifi, WifiOff, Languages, Cloud, Loader2 } from 'lucide-react';
import { useI18n, LANGUAGES, Lang } from '../i18n/i18n';
import { useStore } from '../lib/store';

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}

export function Layout() {
  const online = useOnline();
  const { lang, setLang, t } = useI18n();
  const { backend, syncing } = useStore();
  const navCls = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      isActive ? 'bg-brand-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2">
            <img src="./icon.svg" alt="Drishti" className="h-8 w-8 rounded-lg" />
            <div className="leading-tight">
              <div className="text-[15px] font-bold text-slate-800">Drishti</div>
              <div className="hidden text-[10px] text-slate-400 sm:block">Rural Cash Flow Foresight</div>
            </div>
          </Link>
          <nav className="ml-2 flex items-center gap-1">
            <NavLink to="/officer" className={navCls}><LayoutDashboard size={15} /> <span className="hidden sm:inline">{t('nav.officer', 'Field Officer')}</span></NavLink>
            <NavLink to="/hq" className={navCls}><Building2 size={15} /> <span className="hidden sm:inline">{t('nav.hq', 'NABARD HQ')}</span></NavLink>
            <NavLink to="/me" className={navCls}><Smartphone size={15} /> <span className="hidden sm:inline">{t('nav.me', 'My Enterprise')}</span></NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <label className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white pl-2 pr-1 text-slate-500 focus-within:border-brand-400" title="Choose language">
              <Languages size={14} className="shrink-0" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as Lang)}
                aria-label="Language"
                className="max-w-[8.5rem] cursor-pointer bg-transparent py-1.5 pr-1 text-xs font-medium text-slate-700 outline-none">
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.native}{l.code !== 'en' ? ` · ${l.en}` : ''}</option>
                ))}
              </select>
            </label>
            {backend && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700" title="Connected to Supabase backend">
                {syncing ? <Loader2 size={12} className="animate-spin" /> : <Cloud size={12} />} {syncing ? 'Syncing' : 'Cloud'}
              </span>
            )}
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold ${online ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'}`}
              title="Works fully offline — no data leaves the device">
              {online ? <Wifi size={12} /> : <WifiOff size={12} />}
              {online ? 'Online' : t('nav.offline', 'Offline-ready')}
            </span>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6"><Outlet /></main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-slate-400">
        Drishti · AI cash flow foresight &amp; early warning for rural micro-enterprises · Prototype for NABARD Hackathon @ GFF 2026
      </footer>
    </div>
  );
}
