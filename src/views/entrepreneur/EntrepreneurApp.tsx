import { Link } from 'react-router-dom';
import { mean } from '../../lib/stats';
import { CheckCircle2, AlertTriangle, AlertOctagon, Pencil, Banknote, Lightbulb, ChevronDown, Mic } from 'lucide-react';
import { useStore } from '../../lib/store';
import { useI18n, isRtl } from '../../i18n/i18n';
import { wt } from '../../i18n/wizard';
import { SECTORS } from '../../data/sectors';
import { Card } from '../../components/ui';
import { LiveWeather } from '../../components/LiveWeather';
import { LiveMarket } from '../../components/LiveMarket';
import { CashFlowChart } from '../../components/charts';
import { inr, inrCompact } from '../../lib/format';
import type { RiskBand } from '../../lib/types';

const STATUS: Record<RiskBand, { en: string; icon: React.ReactNode; grad: string; text: string }> = {
  low: { en: 'Healthy', icon: <CheckCircle2 />, grad: 'from-emerald-500 to-emerald-600', text: 'Your cash flow looks stable for the coming months.' },
  medium: { en: 'Watch closely', icon: <AlertTriangle />, grad: 'from-amber-500 to-amber-600', text: 'Some early warning signs — act on the tips below.' },
  high: { en: 'Needs attention', icon: <AlertOctagon />, grad: 'from-red-500 to-red-600', text: 'Cash flow stress ahead. Please act on these actions soon.' },
};

export function EntrepreneurApp() {
  const { enterprises, get, myId, setMyId } = useStore();
  const { t, lang } = useI18n();
  const a = get(myId) ?? get(enterprises[0].id)!;
  const { enterprise: e, forecast, risk, credit, suggestions } = a;
  const prof = SECTORS[e.sector];
  const st = STATUS[risk.band];
  const riskLabel = t(`risk.${risk.band}`, st.en);
  const avgIncome = Math.round(mean(forecast.points.map((p) => p.inflow)));
  const avgExpense = Math.round(mean(forecast.points.map((p) => p.outflow + p.emi)));
  const dir = isRtl(lang) ? 'rtl' : 'ltr';

  return (
    <div dir={dir} lang={lang} className="mx-auto max-w-md space-y-4">
      {/* Enterprise switcher (demo convenience) */}
      <div className="relative">
        <select value={myId} onChange={(ev) => setMyId(ev.target.value)}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-400">
          {enterprises.map((x) => <option key={x.id} value={x.id}>{SECTORS[x.sector].emoji} {x.name}</option>)}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-3 text-slate-400 rtl:left-3 rtl:right-auto" />
      </div>

      {/* Status hero */}
      <div className={`rounded-2xl bg-gradient-to-br ${st.grad} p-5 text-white shadow-sm`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide opacity-80">{t('me.health', 'Cash flow health')}</div>
            <div className="mt-0.5 text-2xl font-bold">{riskLabel}</div>
          </div>
          <div className="opacity-90">{st.icon}</div>
        </div>
        <p className="mt-2 text-sm opacity-90">{t('status.' + risk.band, st.text)}</p>
        <div className="mt-3 flex items-center gap-2 text-xs opacity-90">
          <span>{prof.emoji} {prof.name}</span><span>·</span><span>{e.district}</span>
        </div>
      </div>

      {/* Forecast */}
      <Card className="p-4">
        <div className="mb-1 text-sm font-semibold text-slate-700">{t('me.forecast', 'Next 6 months')}</div>
        <div dir="ltr"><CashFlowChart a={a} height={200} /></div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-slate-50 p-2">
            <div className="text-[10px] uppercase text-slate-400">{t('me.expectedIncome', 'Income / mo')}</div>
            <div className="text-sm font-bold text-emerald-600">{inrCompact(avgIncome)}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-2">
            <div className="text-[10px] uppercase text-slate-400">{t('me.expectedExpense', 'Costs / mo')}</div>
            <div className="text-sm font-bold text-amber-600">{inrCompact(avgExpense)}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-2">
            <div className="text-[10px] uppercase text-slate-400">{t('me.lowMonth', 'Low point')}</div>
            <div className={`text-sm font-bold ${forecast.minBalance < 0 ? 'text-red-600' : 'text-slate-700'}`}>{inrCompact(forecast.minBalance)}</div>
          </div>
        </div>
      </Card>

      {/* Alerts */}
      {risk.flags.length > 0 && (
        <Card className="p-4">
          <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"><AlertTriangle size={15} className="text-amber-500" /> {t('me.alerts', 'Alerts')}</div>
          <ul className="space-y-1.5">
            {risk.flags.map((f, i) => <li key={i} dir="ltr" className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{f}</li>)}
          </ul>
        </Card>
      )}

      {/* Live climate + market signals */}
      <div className="grid gap-4 sm:grid-cols-2">
        <LiveWeather e={e} />
        <LiveMarket sector={e.sector} />
      </div>

      {/* Suggestions */}
      <Card className="p-4">
        <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"><Lightbulb size={15} className="text-brand-600" /> {t('me.suggestions', 'What you can do')}</div>
        <div className="space-y-2">
          {suggestions.map((s) => (
            <div key={s.id} dir="ltr" className="rounded-lg border border-slate-100 p-3">
              <div className="text-sm font-semibold text-slate-800">{s.title}</div>
              <div className="mt-0.5 text-xs text-slate-500">{s.detail}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Credit readiness */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><Banknote size={15} className="text-emerald-600" /> {t('me.creditReady', 'Credit readiness')}</div>
          <span className="text-lg font-bold text-emerald-600">{credit.score}/100</span>
        </div>
        {credit.eligibleLoan > 0 ? (
          <p className="mt-1 text-xs text-slate-600">
            {t('me.eligibleLoanLabel', 'Possible additional credit')}: <strong className="text-emerald-700">{inr(credit.eligibleLoan)}</strong>
            <span dir="ltr"> — {credit.rationale}</span>
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-600" dir="ltr">{credit.rationale}</p>
        )}
      </Card>

      <Link to="/onboard" className="flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-base font-bold text-white shadow-sm hover:bg-brand-800">
        <Mic size={18} /> {wt(lang, 'w.addBusiness')}
      </Link>
      <Link to="/me/entry" className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
        <Pencil size={15} /> {t('me.update', 'Update my numbers')}
      </Link>
    </div>
  );
}
