import { Link } from 'react-router-dom';
import {
  TrendingUp, ShieldAlert, Banknote, LayoutDashboard, Smartphone, ArrowRight,
  WifiOff, Languages, Lock, Boxes,
} from 'lucide-react';
import { Card } from '../components/ui';

function Stat({ big, label }: { big: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-2xl font-bold text-brand-700 sm:text-3xl">{big}</div>
      <div className="mx-auto mt-1 max-w-[15rem] text-xs text-slate-500">{label}</div>
    </div>
  );
}

function What({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <Card className="p-5">
      <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">{icon}</div>
      <div className="font-semibold text-slate-800">{title}</div>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
    </Card>
  );
}

export function Landing() {
  return (
    <div className="space-y-10">
      <section className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
            NABARD Hackathon · Global Fintech Fest 2026
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            See financial stress <span className="text-brand-700">before</span> it happens.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Drishti predicts the next <strong>3–6 months</strong> of cash flow for rural micro-enterprises —
            SHGs, FPOs and individual entrepreneurs — flags early warning risks, and turns each unit's
            cash flow into a <strong>bank-ready credit signal</strong>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/officer" className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800">
              <LayoutDashboard size={18} /> Field officer dashboard <ArrowRight size={16} />
            </Link>
            <Link to="/me" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 ring-1 ring-brand-200 transition hover:bg-brand-50">
              <Smartphone size={18} /> Micro-entrepreneur app
            </Link>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><WifiOff size={13} /> Works offline</span>
            <span className="inline-flex items-center gap-1"><Languages size={13} /> Multilingual</span>
            <span className="inline-flex items-center gap-1"><Lock size={13} /> No personal data</span>
            <span className="inline-flex items-center gap-1"><Boxes size={13} /> Open Digital Public Good</span>
          </div>
        </div>

        <Card className="p-6">
          <div className="grid grid-cols-3 gap-4">
            <Stat big="₹20–25L cr" label="India's MSME credit gap — banks can't assess risk without cash flow data (RBI U.K. Sinha Committee)" />
            <Stat big="46%" label="of savings-linked SHGs are still not credit-linked (NABARD SOMFI 2023-24)" />
            <Stat big="3–6 mo" label="forward cash flow forecast per enterprise, with early warning flags" />
          </div>
          <div className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            Drishti is the predictive-intelligence layer that sits on top of NABARD's own
            <strong> Account Aggregator</strong> platform and <strong>e-Shakti</strong> SHG digitisation —
            closing the gap between grant support and formal credit.
          </div>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <What icon={<TrendingUp size={18} />} title="1 · Predict" body="An explainable model forecasts each enterprise's cash flow 3–6 months out from savings, sales, UPI-proxy activity, market prices and climate." />
        <What icon={<ShieldAlert size={18} />} title="2 · Flag early" body="A composite early warning score surfaces liquidity, repayment, market and climate stress weeks before it becomes a default." />
        <What icon={<Banknote size={18} />} title="3 · Enable credit" body="Cash flow strength becomes a credit readiness signal — 'can service ₹X more' — feeding banks' appraisal to expand rural credit." />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Link to="/officer" className="group">
          <Card className="h-full p-6 transition group-hover:ring-brand-300">
            <div className="flex items-start justify-between">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-700 text-white"><LayoutDashboard size={20} /></div>
              <ArrowRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-800">For field officers &amp; banks</h3>
            <p className="mt-1 text-sm text-slate-500">Monitor a whole portfolio of enterprises, an early warning queue of who needs help this month, risk panels, cash flow forecasts and credit readiness — at a glance.</p>
          </Card>
        </Link>
        <Link to="/me" className="group">
          <Card className="h-full p-6 transition group-hover:ring-brand-300">
            <div className="flex items-start justify-between">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white"><Smartphone size={20} /></div>
              <ArrowRight className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-800">For micro-entrepreneurs</h3>
            <p className="mt-1 text-sm text-slate-500">A simple, multilingual view of your cash flow health, upcoming risky months, plain-language alerts, and clear actions — plus how much credit you could qualify for.</p>
          </Card>
        </Link>
      </section>

      <section className="rounded-2xl bg-slate-900 p-6 text-slate-200">
        <div className="text-sm font-semibold uppercase tracking-wide text-brand-300">Designed as a Digital Public Good</div>
        <p className="mt-2 max-w-4xl text-sm text-slate-300">
          Built to plug into India's public rails — the <strong>Account Aggregator</strong> framework &amp; GSTN for
          consent-based cash flow data, <strong>OCEN</strong> for in-context credit, <strong>Agmarknet</strong> for mandi
          prices and <strong>IMD</strong> for climate — with an open enterprise-profiling schema any RRB, cooperative
          bank or SHG federation can reuse. Runs offline on a field officer's phone; uses only enterprise-level
          aggregate signals, never sensitive personal transaction data.
        </p>
      </section>
    </div>
  );
}
