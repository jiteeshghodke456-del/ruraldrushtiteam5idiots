import {
  ComposedChart, Area, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer,
} from 'recharts';
import type { Assessment } from '../lib/types';
import { inrCompact, inr } from '../lib/format';

function TooltipBox({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg bg-slate-900/90 px-3 py-2 text-xs text-white shadow-lg">
      <div className="mb-1 font-semibold">{label}</div>
      {payload.filter((p: any) => p.value != null && p.name !== 'range').map((p: any) => (
        <div key={p.name} className="flex items-center justify-between gap-3">
          <span style={{ color: p.color }}>{p.name}</span>
          <span className="tabular">{inr(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

/** Cash-on-hand: solid actual line, dashed forecast line, shaded confidence band. */
export function CashFlowChart({ a, height = 260 }: { a: Assessment; height?: number }) {
  const hist = a.enterprise.history.slice(-9);
  const fc = a.forecast.points;
  const boundary = hist[hist.length - 1];

  const data = [
    ...hist.map((h) => ({ label: h.label, balance: h.balance, fc: null as number | null, range: null as any })),
    ...fc.map((p, i) => ({
      label: p.label,
      balance: i === 0 ? boundary.balance : null,
      fc: p.balance,
      range: [p.lower, p.upper],
    })),
  ];
  // connect the solid line into the boundary of the dashed forecast line
  data[hist.length - 1].fc = boundary.balance;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
        <YAxis tickFormatter={(v) => inrCompact(v)} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={52} />
        <Tooltip content={<TooltipBox />} />
        <ReferenceLine x={boundary.label} stroke="#cbd5e1" strokeDasharray="4 4" label={{ value: 'Now', fontSize: 10, fill: '#94a3b8', position: 'insideTopRight' }} />
        <ReferenceLine y={0} stroke="#fca5a5" strokeWidth={1} />
        <Area dataKey="range" stroke="none" fill="#0f766e" fillOpacity={0.10} name="range" isAnimationActive={false} />
        <Line dataKey="balance" name="Cash on hand" stroke="#0f766e" strokeWidth={2.5} dot={false} connectNulls={false} isAnimationActive={false} />
        <Line dataKey="fc" name="Forecast" stroke="#0f766e" strokeWidth={2.5} strokeDasharray="5 4" dot={{ r: 2.5, fill: '#0f766e' }} connectNulls={false} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

/** Income vs expense (incl. EMI) over recent + forecast months. */
export function IncomeExpenseChart({ a, height = 200 }: { a: Assessment; height?: number }) {
  const hist = a.enterprise.history.slice(-6).map((h) => ({ label: h.label, income: h.inflow, cost: h.outflow + h.emi }));
  const fc = a.forecast.points.map((p) => ({ label: p.label, income: p.inflow, cost: p.outflow + p.emi, forecast: true }));
  const data = [...hist, ...fc];
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f6" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
        <YAxis tickFormatter={(v) => inrCompact(v)} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={52} />
        <Tooltip content={<TooltipBox />} />
        <Bar dataKey="income" name="Income" fill="#14b8a6" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        <Bar dataKey="cost" name="Costs + EMI" fill="#f59e0b" radius={[3, 3, 0, 0]} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
