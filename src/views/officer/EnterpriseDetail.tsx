import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Users, Calendar, AlertTriangle, Banknote, Droplets,
  ShoppingCart, CloudRain, TrendingUp, Settings, Lightbulb,
} from 'lucide-react';
import { useStore } from '../../lib/store';
import { SECTORS } from '../../data/sectors';
import { Card, RiskPill, RISK, ScoreGauge, SectionTitle } from '../../components/ui';
import { CashFlowChart, IncomeExpenseChart } from '../../components/charts';
import { LiveWeather } from '../../components/LiveWeather';
import { LiveMarket } from '../../components/LiveMarket';
import { inr, inrCompact } from '../../lib/format';
import type { RiskBand, Suggestion } from '../../lib/types';

const TAG_ICON: Record<Suggestion['tag'], React.ReactNode> = {
  liquidity: <Droplets size={16} />, credit: <Banknote size={16} />, market: <ShoppingCart size={16} />,
  climate: <CloudRain size={16} />, growth: <TrendingUp size={16} />, operations: <Settings size={16} />,
};

function Kv({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-3">
      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</div>
      <div className={`mt-0.5 text-base font-semibold tabular ${tone ?? 'text-slate-800'}`}>{value}</div>
    </div>
  );
}

export function EnterpriseDetail() {
  const { id } = useParams();
  const { get } = useStore();
  const a = id ? get(id) : undefined;

  if (!a) return (
    <div className="py-16 text-center text-slate-500">
      Enterprise not found. <Link to="/officer" className="text-brand-700 underline">Back to dashboard</Link>
    </div>
  );
  const { enterprise: e, forecast, risk, credit, suggestions } = a;
  const prof = SECTORS[e.sector];
  const creditColor = credit.score >= 65 ? 'emerald' : credit.score >= 40 ? 'amber' : 'red';

  return (
    <div className="space-y-5">
      <Link to="/officer" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-700"><ArrowLeft size={15} /> Portfolio</Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl">{prof.emoji}</div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{e.name}</h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">{e.type}</span>
              <span className="inline-flex items-center gap-1"><MapPin size={12} /> {e.district}, {e.state}</span>
              <span className="inline-flex items-center gap-1"><Users size={12} /> {e.members} {e.members > 1 ? 'members' : 'owner'}</span>
              <span className="inline-flex items-center gap-1"><Calendar size={12} /> est. {e.establishedYear}</span>
              <span>{prof.name} · {prof.commodity}</span>
            </div>
          </div>
        </div>
        <RiskPill band={risk.band} className="text-sm">{risk.score} · {RISK[risk.band].label} risk</RiskPill>
      </div>

      {/* Key numbers */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kv label="Savings / cash" value={inrCompact(e.savings)} />
        <Kv label="Loan outstanding" value={inrCompact(e.loanOutstanding)} />
        <Kv label="Monthly EMI" value={inrCompact(e.monthlyEmi)} />
        <Kv label="DSCR" value={`${risk.dscr.toFixed(2)}×`} tone={risk.dscr < 1 ? 'text-red-600' : risk.dscr < 1.5 ? 'text-amber-600' : 'text-emerald-600'} />
        <Kv label="Exp. net / mo" value={inr(forecast.expectedNetMonthly)} tone={forecast.expectedNetMonthly < 0 ? 'text-red-600' : 'text-slate-800'} />
        <Kv label={`Low point (${forecast.minBalanceMonth})`} value={inrCompact(forecast.minBalance)} tone={forecast.minBalance < 0 ? 'text-red-600' : 'text-slate-800'} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
        {/* Main column */}
        <div className="space-y-5">
          <Card className="p-5">
            <SectionTitle right={<span className="text-xs font-normal capitalize text-slate-400">trend: {forecast.trend} ({forecast.trendPct > 0 ? '+' : ''}{forecast.trendPct}%/mo)</span>}>
              Cash-on-hand forecast · next {forecast.horizon} months
            </SectionTitle>
            <CashFlowChart a={a} />
            <p className="mt-2 text-xs text-slate-500">
              Solid = actual, dashed = forecast, shaded = 90% confidence band. Projected low of{' '}
              <strong className={forecast.minBalance < 0 ? 'text-red-600' : ''}>{inr(forecast.minBalance)}</strong> in {forecast.minBalanceMonth}.
            </p>
          </Card>
          <Card className="p-5">
            <SectionTitle>Income vs. costs (incl. EMI)</SectionTitle>
            <IncomeExpenseChart a={a} />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex flex-col items-center">
              <ScoreGauge score={risk.score} band={risk.band} />
              <p className="mt-2 text-center text-xs text-slate-500">{risk.summary}</p>
            </div>
            <div className="mt-4 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Risk drivers</div>
              {risk.drivers.map((d) => (
                <div key={d.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">{d.label}</span>
                    <span className="tabular text-slate-400">{d.contribution}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full" style={{ width: `${d.contribution}%`, background: RISK[d.severity].hex }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {risk.flags.length > 0 && (
            <Card className="p-5">
              <SectionTitle>Early warning flags</SectionTitle>
              <ul className="space-y-2">
                {risk.flags.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-800">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" /> {f}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <LiveWeather e={e} />
          <LiveMarket sector={e.sector} />

          <Card className={`p-5 ring-1 ring-${creditColor}-200`}>
            <SectionTitle>Credit readiness</SectionTitle>
            <div className="flex items-end gap-3">
              <div className={`text-3xl font-bold text-${creditColor}-600`}>{credit.score}</div>
              <div className="pb-1 text-xs text-slate-500">/ 100</div>
              <div className="ml-auto text-right">
                <div className="text-[11px] uppercase tracking-wide text-slate-400">Supportable new credit</div>
                <div className={`text-lg font-bold text-${creditColor}-600`}>{inrCompact(credit.eligibleLoan)}</div>
              </div>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full bg-${creditColor}-500`} style={{ width: `${credit.score}%` }} />
            </div>
            <p className="mt-2 text-xs text-slate-500">{credit.rationale}</p>
          </Card>
        </div>
      </div>

      {/* Suggestions full width */}
      <Card className="p-5">
        <SectionTitle right={<span className="inline-flex items-center gap-1 text-xs font-normal text-slate-400"><Lightbulb size={13} /> auto-generated</span>}>Recommended actions</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          {suggestions.map((s) => {
            const tone = (s.urgency === 'high' ? 'red' : s.urgency === 'medium' ? 'amber' : 'emerald') as string;
            return (
              <div key={s.id} className={`flex gap-3 rounded-xl bg-${tone}-50 p-3.5 ring-1 ring-${tone}-100`}>
                <div className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-${tone}-100 text-${tone}-700`}>{TAG_ICON[s.tag]}</div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">{s.title}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{s.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
