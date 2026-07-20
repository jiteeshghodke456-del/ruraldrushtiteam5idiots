import { ReactNode } from 'react';
import type { RiskBand } from '../lib/types';

export const RISK: Record<RiskBand, { label: string; hex: string; bg: string; text: string; ring: string; dot: string; bar: string }> = {
  low: { label: 'Low', hex: '#059669', bg: 'bg-emerald-50', text: 'text-emerald-700', ring: 'ring-emerald-200', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  medium: { label: 'Medium', hex: '#d97706', bg: 'bg-amber-50', text: 'text-amber-700', ring: 'ring-amber-200', dot: 'bg-amber-500', bar: 'bg-amber-500' },
  high: { label: 'High', hex: '#dc2626', bg: 'bg-red-50', text: 'text-red-700', ring: 'ring-red-200', dot: 'bg-red-500', bar: 'bg-red-500' },
};

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white ring-1 ring-slate-200/70 shadow-sm ${className}`}>{children}</div>;
}

export function Stat({ label, value, sub, tone = 'slate' }: { label: string; value: ReactNode; sub?: ReactNode; tone?: string }) {
  return (
    <div>
      <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</div>
      <div className={`mt-0.5 text-xl font-semibold tabular text-${tone}-800`}>{value}</div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

export function RiskPill({ band, children, className = '' }: { band: RiskBand; children?: ReactNode; className?: string }) {
  const c = RISK[band];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${c.bg} ${c.text} ${c.ring} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {children ?? `${c.label} risk`}
    </span>
  );
}

export function Bar({ value, band = 'low', className = '' }: { value: number; band?: RiskBand; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-slate-100 ${className}`}>
      <div className={`h-full rounded-full ${RISK[band].bar}`} style={{ width: `${Math.max(2, Math.min(100, value))}%` }} />
    </div>
  );
}

/** Semicircular risk-score gauge, colored by band. */
export function ScoreGauge({ score, band, caption }: { score: number; band: RiskBand; caption?: string }) {
  const len = Math.PI * 80;
  const offset = len * (1 - Math.min(100, Math.max(0, score)) / 100);
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 116" className="w-44">
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#e2e8f0" strokeWidth="16" strokeLinecap="round" />
        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={RISK[band].hex} strokeWidth="16"
          strokeLinecap="round" strokeDasharray={len} strokeDashoffset={offset} />
        <text x="100" y="92" textAnchor="middle" className="tabular" fontSize="38" fontWeight="700" fill={RISK[band].hex}>{score}</text>
        <text x="100" y="110" textAnchor="middle" fontSize="12" fill="#94a3b8">/ 100</text>
      </svg>
      <div className="-mt-1 text-sm font-semibold" style={{ color: RISK[band].hex }}>{RISK[band].label} risk</div>
      {caption && <div className="text-center text-xs text-slate-500">{caption}</div>}
    </div>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{children}</h3>
      {right}
    </div>
  );
}
