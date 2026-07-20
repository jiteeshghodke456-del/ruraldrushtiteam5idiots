import { useMemo } from 'react';
import { Building2, MapPin, AlertTriangle, Banknote, Activity, TrendingUp, TrendingDown, Minus, ShieldCheck } from 'lucide-react';
import { useStore } from '../lib/store';
import { useI18n } from '../i18n/i18n';
import { wt } from '../i18n/wizard';
import { SECTORS } from '../data/sectors';
import type { Assessment, RiskBand } from '../lib/types';
import { Card, RiskPill, RISK } from '../components/ui';
import { inrCompact } from '../lib/format';

const bandOf = (score: number): RiskBand => (score > 65 ? 'high' : score >= 35 ? 'medium' : 'low');

interface Agg {
  key: string; label: string; sub?: string; emoji?: string;
  n: number; avgRisk: number; low: number; medium: number; high: number;
  ready: number; demand: number; avgDscr: number;
  trend: 'improving' | 'stable' | 'declining';
}

function aggregate(rows: Assessment[], keyOf: (r: Assessment) => string, meta: (r: Assessment) => { label: string; sub?: string; emoji?: string }): Agg[] {
  const groups = new Map<string, Assessment[]>();
  for (const r of rows) {
    const k = keyOf(r);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(r);
  }
  const out: Agg[] = [];
  for (const [key, g] of groups) {
    const n = g.length;
    const avgRisk = Math.round(g.reduce((s, r) => s + r.risk.score, 0) / n);
    const trends = { improving: 0, stable: 0, declining: 0 };
    for (const r of g) trends[r.forecast.trend]++;
    const trend = (Object.entries(trends).sort((a, b) => b[1] - a[1])[0][0]) as Agg['trend'];
    const m = meta(g[0]);
    out.push({
      key, label: m.label, sub: m.sub, emoji: m.emoji, n, avgRisk,
      low: g.filter((r) => r.risk.band === 'low').length,
      medium: g.filter((r) => r.risk.band === 'medium').length,
      high: g.filter((r) => r.risk.band === 'high').length,
      ready: g.filter((r) => r.credit.score >= 65).length,
      demand: g.filter((r) => r.credit.score >= 65).reduce((s, r) => s + r.credit.eligibleLoan, 0),
      avgDscr: g.reduce((s, r) => s + r.risk.dscr, 0) / n,
      trend,
    });
  }
  return out;
}

const TrendIcon = ({ t }: { t: Agg['trend'] }) =>
  t === 'improving' ? <TrendingUp size={14} className="text-emerald-600" />
    : t === 'declining' ? <TrendingDown size={14} className="text-red-600" />
      : <Minus size={14} className="text-slate-400" />;

function DistBar({ a }: { a: Agg }) {
  return (
    <div className="flex h-2 w-28 overflow-hidden rounded-full bg-slate-100">
      <div className="bg-emerald-500" style={{ width: `${(a.low / a.n) * 100}%` }} />
      <div className="bg-amber-500" style={{ width: `${(a.medium / a.n) * 100}%` }} />
      <div className="bg-red-500" style={{ width: `${(a.high / a.n) * 100}%` }} />
    </div>
  );
}

function Kpi({ icon, label, value, sub, tone = 'slate' }: any) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-3">
        <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-${tone}-50 text-${tone}-600`}>{icon}</div>
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</div>
          <div className="text-xl font-bold tabular text-slate-800">{value}</div>
          {sub && <div className="text-xs text-slate-500">{sub}</div>}
        </div>
      </div>
    </Card>
  );
}

export function HQView() {
  const { enterprises, assessments } = useStore();
  const { lang } = useI18n();
  const rows = useMemo(() => enterprises.map((e) => assessments[e.id]), [enterprises, assessments]);

  const districts = useMemo(
    () => aggregate(rows, (r) => r.enterprise.district, (r) => ({ label: r.enterprise.district, sub: r.enterprise.state }))
      .sort((a, b) => b.avgRisk - a.avgRisk),
    [rows]);
  const sectors = useMemo(
    () => aggregate(rows, (r) => r.enterprise.sector, (r) => ({ label: SECTORS[r.enterprise.sector].name, emoji: SECTORS[r.enterprise.sector].emoji }))
      .sort((a, b) => b.avgRisk - a.avgRisk),
    [rows]);

  // Early-warning clusters: sector × district pockets with concentrated high risk.
  const clusters = useMemo(() => {
    const g = new Map<string, Assessment[]>();
    for (const r of rows) {
      const k = r.enterprise.sector + '|' + r.enterprise.district;
      if (!g.has(k)) g.set(k, []);
      g.get(k)!.push(r);
    }
    return [...g.values()]
      .map((arr) => ({ arr, high: arr.filter((r) => r.risk.band === 'high').length }))
      .filter((x) => x.high >= 2)
      .sort((a, b) => b.high - a.high || b.arr.length - a.arr.length)
      .slice(0, 5);
  }, [rows]);

  const totals = useMemo(() => {
    const n = rows.length;
    const high = rows.filter((r) => r.risk.band === 'high').length;
    const ready = rows.filter((r) => r.credit.score >= 65);
    return {
      n, high,
      states: new Set(rows.map((r) => r.enterprise.state)).size,
      districts: new Set(rows.map((r) => r.enterprise.district)).size,
      avgRisk: Math.round(rows.reduce((s, r) => s + r.risk.score, 0) / n),
      atRisk: rows.filter((r) => r.risk.band === 'high').reduce((s, r) => s + r.enterprise.loanOutstanding, 0),
      demand: ready.reduce((s, r) => s + r.credit.eligibleLoan, 0),
    };
  }, [rows]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{wt(lang, 'app.hqTitle')}</h1>
        <p className="text-sm text-slate-500">
          Portfolio-wide foresight across {totals.n} enterprises · {totals.districts} districts · {totals.states} states —
          the same explainable engine, aggregated for policy and refinance decisions.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<Building2 size={18} />} label={wt(lang, 'app.monitored')} value={totals.n} sub={`${totals.districts} districts · ${totals.states} states`} tone="brand" />
        <Kpi icon={<Activity size={18} />} label={wt(lang, 'app.riskIndex')} value={`${totals.avgRisk}/100`} sub={<RiskPill band={bandOf(totals.avgRisk)} />} tone="amber" />
        <Kpi icon={<AlertTriangle size={18} />} label={wt(lang, 'app.predictedStress')} value={totals.high} sub={`${inrCompact(totals.atRisk)} exposure at risk`} tone="red" />
        <Kpi icon={<ShieldCheck size={18} />} label={wt(lang, 'app.creditDemand')} value={inrCompact(totals.demand)} sub="new lending headroom" tone="emerald" />
      </div>

      {/* District risk heatmap */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <MapPin size={16} className="text-brand-600" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{wt(lang, 'app.heatmap')}</h2>
        </div>
        <Card className="overflow-hidden">
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] uppercase tracking-wide text-slate-400">
                  <th className="px-4 py-2.5 font-medium">District</th>
                  <th className="px-3 py-2.5 font-medium">Units</th>
                  <th className="px-3 py-2.5 font-medium">Risk mix</th>
                  <th className="px-3 py-2.5 font-medium">Avg risk</th>
                  <th className="px-3 py-2.5 font-medium">Trend</th>
                  <th className="px-3 py-2.5 font-medium">Credit-ready</th>
                  <th className="px-3 py-2.5 text-right font-medium">Credit demand</th>
                </tr>
              </thead>
              <tbody>
                {districts.map((d) => (
                  <tr key={d.key} className="border-b border-slate-50">
                    <td className="px-4 py-2.5"><span className="font-medium text-slate-800">{d.label}</span><span className="block text-xs text-slate-400">{d.sub}</span></td>
                    <td className="px-3 py-2.5 tabular text-slate-600">{d.n}</td>
                    <td className="px-3 py-2.5"><DistBar a={d} /></td>
                    <td className="px-3 py-2.5"><RiskPill band={bandOf(d.avgRisk)}>{d.avgRisk}</RiskPill></td>
                    <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1 text-xs text-slate-600"><TrendIcon t={d.trend} /> {d.trend}</span></td>
                    <td className="px-3 py-2.5 tabular text-slate-600">{d.ready}/{d.n}</td>
                    <td className="px-3 py-2.5 text-right tabular font-medium text-emerald-700">{inrCompact(d.demand)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Sector trends */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Activity size={16} className="text-brand-600" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{wt(lang, 'app.sectorTrends')}</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((s) => {
            const c = RISK[bandOf(s.avgRisk)];
            return (
              <Card key={s.key} className={`p-4 ${c.bg}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><span className="text-lg">{s.emoji}</span> {s.label}</div>
                  <RiskPill band={bandOf(s.avgRisk)}>{s.avgRisk}</RiskPill>
                </div>
                <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                  <span>{s.n} units</span>
                  <span className="inline-flex items-center gap-1"><TrendIcon t={s.trend} /> {s.trend}</span>
                  <span>DSCR {s.avgDscr.toFixed(2)}×</span>
                </div>
                <div className="mt-2"><DistBar a={s} /></div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Early-warning clusters */}
      {clusters.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-600" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{wt(lang, 'app.clusters')}</h2>
            <span className="text-xs text-slate-400">concentrated stress — target interventions here</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {clusters.map(({ arr, high }, i) => {
              const e = arr[0].enterprise;
              return (
                <Card key={i} className="border-l-4 border-red-400 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <span className="text-lg">{SECTORS[e.sector].emoji}</span> {SECTORS[e.sector].name} · {e.district}
                  </div>
                  <div className="mt-1 text-xs text-red-700">{high} of {arr.length} units at high risk</div>
                  <div className="mt-1 text-xs text-slate-500">{SECTORS[e.sector].climateNote}</div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
