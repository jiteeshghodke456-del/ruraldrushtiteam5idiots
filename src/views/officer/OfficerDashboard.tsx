import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, AlertTriangle, Users, Banknote, ShieldCheck, ChevronRight, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { useStore } from '../../lib/store';
import { useI18n } from '../../i18n/i18n';
import { wt } from '../../i18n/wizard';
import { SECTOR_LIST, SECTORS } from '../../data/sectors';
import type { Assessment, RiskBand, Sector } from '../../lib/types';
import { Card, RiskPill, RISK, Stat } from '../../components/ui';
import { inrCompact, inr } from '../../lib/format';

const TrendIcon = ({ t }: { t: Assessment['forecast']['trend'] }) =>
  t === 'improving' ? <TrendingUp size={14} className="text-emerald-600" />
    : t === 'declining' ? <TrendingDown size={14} className="text-red-600" />
      : <Minus size={14} className="text-slate-400" />;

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

export function OfficerDashboard() {
  const { enterprises, assessments } = useStore();
  const { lang } = useI18n();
  const [sector, setSector] = useState<Sector | 'all'>('all');
  const [band, setBand] = useState<RiskBand | 'all'>('all');
  const [q, setQ] = useState('');

  const rows = useMemo(() => enterprises.map((e) => assessments[e.id]), [enterprises, assessments]);

  const kpi = useMemo(() => {
    const high = rows.filter((r) => r.risk.band === 'high');
    const ready = rows.filter((r) => r.credit.score >= 65);
    return {
      total: rows.length,
      high: high.length,
      medium: rows.filter((r) => r.risk.band === 'medium').length,
      low: rows.filter((r) => r.risk.band === 'low').length,
      atRisk: high.reduce((s, r) => s + r.enterprise.loanOutstanding, 0),
      ready: ready.length,
      eligible: ready.reduce((s, r) => s + r.credit.eligibleLoan, 0),
    };
  }, [rows]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows
      .filter((r) => (sector === 'all' || r.enterprise.sector === sector))
      .filter((r) => (band === 'all' || r.risk.band === band))
      .filter((r) => !s || r.enterprise.name.toLowerCase().includes(s) || r.enterprise.district.toLowerCase().includes(s))
      .sort((a, b) => b.risk.score - a.risk.score);
  }, [rows, sector, band, q]);

  const queue = useMemo(() => rows.filter((r) => r.risk.band === 'high').sort((a, b) => b.risk.score - a.risk.score).slice(0, 4), [rows]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{wt(lang, 'app.officerTitle')}</h1>
        <p className="text-sm text-slate-500">{kpi.total} rural micro-enterprises across {new Set(rows.map((r) => r.enterprise.district)).size} districts · early warning &amp; credit monitoring</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<Users size={18} />} label={wt(lang, 'app.monitored')} value={kpi.total} sub={`${kpi.low} stable · ${kpi.medium} watch · ${kpi.high} high`} tone="brand" />
        <Kpi icon={<AlertTriangle size={18} />} label={wt(lang, 'app.highRisk')} value={kpi.high} sub="need intervention this month" tone="red" />
        <Kpi icon={<Banknote size={18} />} label={wt(lang, 'app.exposure')} value={inrCompact(kpi.atRisk)} sub="outstanding in high-risk units" tone="amber" />
        <Kpi icon={<ShieldCheck size={18} />} label={wt(lang, 'app.creditReady')} value={kpi.ready} sub={`≈ ${inrCompact(kpi.eligible)} new credit supportable`} tone="emerald" />
      </div>

      {/* Risk distribution */}
      <Card className="p-4">
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Portfolio risk distribution</span>
          <span>{kpi.total} enterprises</span>
        </div>
        <div className="flex h-3 overflow-hidden rounded-full">
          <div className="bg-emerald-500" style={{ width: `${(kpi.low / kpi.total) * 100}%` }} />
          <div className="bg-amber-500" style={{ width: `${(kpi.medium / kpi.total) * 100}%` }} />
          <div className="bg-red-500" style={{ width: `${(kpi.high / kpi.total) * 100}%` }} />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" /> Low {kpi.low}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" /> Medium {kpi.medium}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /> High {kpi.high}</span>
        </div>
      </Card>

      {/* Early warning queue */}
      {queue.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-600" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">{wt(lang, 'app.queue')}</h2>
            <span className="text-xs text-slate-400">act this month</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {queue.map((r) => (
              <Link key={r.enterprise.id} to={`/officer/${r.enterprise.id}`}>
                <Card className="h-full border-l-4 border-red-400 p-4 transition hover:ring-red-200">
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{SECTORS[r.enterprise.sector].emoji}</span>
                    <RiskPill band="high">{r.risk.score}</RiskPill>
                  </div>
                  <div className="mt-2 line-clamp-1 text-sm font-semibold text-slate-800">{r.enterprise.name}</div>
                  <div className="text-xs text-slate-400">{r.enterprise.district}, {r.enterprise.state}</div>
                  <div className="mt-2 line-clamp-2 text-xs text-red-700">{r.risk.flags[0] ?? r.risk.summary}</div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative">
          <Search size={15} className="absolute left-2.5 top-2.5 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or district"
            className="w-56 rounded-lg border border-slate-200 py-2 pl-8 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
        </div>
        <select value={sector} onChange={(e) => setSector(e.target.value as any)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400">
          <option value="all">All sectors</option>
          {SECTOR_LIST.map((s) => <option key={s.key} value={s.key}>{s.emoji} {s.name}</option>)}
        </select>
        <div className="flex gap-1">
          {(['all', 'high', 'medium', 'low'] as const).map((b) => (
            <button key={b} onClick={() => setBand(b)}
              className={`rounded-lg px-3 py-2 text-xs font-medium capitalize transition ${band === b ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
              {b === 'all' ? 'All risk' : b}
            </button>
          ))}
        </div>
        <span className="ml-auto text-xs text-slate-400">{filtered.length} shown</span>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-[11px] uppercase tracking-wide text-slate-400">
                <th className="px-4 py-2.5 font-medium">Enterprise</th>
                <th className="px-3 py-2.5 font-medium">Type</th>
                <th className="px-3 py-2.5 font-medium">Risk</th>
                <th className="px-3 py-2.5 font-medium">DSCR</th>
                <th className="px-3 py-2.5 font-medium">Trend</th>
                <th className="px-3 py-2.5 text-right font-medium">Next-mo net</th>
                <th className="px-3 py-2.5 font-medium">Credit</th>
                <th className="px-3 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.enterprise.id} className="border-b border-slate-50 hover:bg-brand-50/30">
                  <td className="px-4 py-2.5">
                    <Link to={`/officer/${r.enterprise.id}`} className="flex items-center gap-2">
                      <span>{SECTORS[r.enterprise.sector].emoji}</span>
                      <span>
                        <span className="block font-medium text-slate-800">{r.enterprise.name}</span>
                        <span className="text-xs text-slate-400">{r.enterprise.district} · {SECTORS[r.enterprise.sector].name}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-slate-500">{r.enterprise.type}</td>
                  <td className="px-3 py-2.5"><RiskPill band={r.risk.band}>{r.risk.score} · {RISK[r.risk.band].label}</RiskPill></td>
                  <td className="px-3 py-2.5 tabular text-slate-700">{r.risk.dscr.toFixed(2)}×</td>
                  <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1 text-xs text-slate-600"><TrendIcon t={r.forecast.trend} /> {r.forecast.trend}</span></td>
                  <td className={`px-3 py-2.5 text-right tabular font-medium ${r.forecast.expectedNetMonthly < 0 ? 'text-red-600' : 'text-slate-700'}`}>{inr(r.forecast.expectedNetMonthly)}</td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full" style={{ width: `${r.credit.score}%`, background: r.credit.score >= 65 ? '#059669' : r.credit.score >= 40 ? '#d97706' : '#dc2626' }} />
                      </div>
                      <span className="text-xs tabular text-slate-500">{r.credit.score}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-right"><Link to={`/officer/${r.enterprise.id}`}><ChevronRight size={16} className="text-slate-300" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
