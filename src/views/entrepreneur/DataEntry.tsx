import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { useStore } from '../../lib/store';
import { useI18n, isRtl } from '../../i18n/i18n';
import { SECTOR_LIST } from '../../data/sectors';
import { enterpriseFromEntry, EntryInput } from '../../data/entry';
import { Card } from '../../components/ui';
import type { EntityType, Sector } from '../../lib/types';

const num = (v: string) => Math.max(0, Number(v.replace(/[^0-9]/g, '')) || 0);

export function DataEntry() {
  const { addEnterprise } = useStore();
  const { t, lang } = useI18n();
  const nav = useNavigate();
  const [f, setF] = useState<EntryInput>({
    name: '', owner: '', type: 'SHG', sector: 'dairy', district: '', state: '',
    monthlyIncome: 60000, monthlyExpense: 42000, savings: 40000, loanOutstanding: 150000, monthlyEmi: 9000,
  });
  const set = (k: keyof EntryInput, v: any) => setF((p) => ({ ...p, [k]: v }));

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const id = 'USR-' + Date.now().toString(36).toUpperCase();
    const ent = enterpriseFromEntry({ ...f, name: f.name || 'My Enterprise', owner: f.owner || 'Owner', district: f.district || 'My District', state: f.state || 'My State' }, id);
    addEnterprise(ent);
    nav('/me');
  };

  const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  );
  const inputCls = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100';

  return (
    <div dir={isRtl(lang) ? 'rtl' : 'ltr'} lang={lang} className="mx-auto max-w-md space-y-4">
      <Link to="/me" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-700"><ArrowLeft size={15} /> Back</Link>
      <div>
        <h1 className="text-xl font-bold text-slate-900">{t('entry.title', 'Enter my numbers')}</h1>
        <p className="text-sm text-slate-500">Works offline. Uses only business-level figures — no personal transaction data.</p>
      </div>

      <form onSubmit={submit} className="space-y-4">
        <Card className="space-y-3 p-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Enterprise name"><input className={inputCls} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Rampur Dairy SHG" /></Field>
            <Field label="Owner / leader"><input className={inputCls} value={f.owner} onChange={(e) => set('owner', e.target.value)} placeholder="e.g. Sunita Devi" /></Field>
            <Field label="Type">
              <select className={inputCls} value={f.type} onChange={(e) => set('type', e.target.value as EntityType)}>
                <option value="SHG">SHG</option><option value="FPO">FPO</option><option value="Individual">Individual</option>
              </select>
            </Field>
            <Field label="Sector">
              <select className={inputCls} value={f.sector} onChange={(e) => set('sector', e.target.value as Sector)}>
                {SECTOR_LIST.map((s) => <option key={s.key} value={s.key}>{s.emoji} {s.name}</option>)}
              </select>
            </Field>
            <Field label="District"><input className={inputCls} value={f.district} onChange={(e) => set('district', e.target.value)} placeholder="District" /></Field>
            <Field label="State"><input className={inputCls} value={f.state} onChange={(e) => set('state', e.target.value)} placeholder="State" /></Field>
          </div>
        </Card>

        <Card className="space-y-3 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Monthly cash flow</div>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('entry.income', 'Average monthly income (₹)')}><input className={inputCls} inputMode="numeric" value={f.monthlyIncome} onChange={(e) => set('monthlyIncome', num(e.target.value))} /></Field>
            <Field label={t('entry.expense', 'Average monthly costs (₹)')}><input className={inputCls} inputMode="numeric" value={f.monthlyExpense} onChange={(e) => set('monthlyExpense', num(e.target.value))} /></Field>
            <Field label={t('common.savings', 'Current savings (₹)')}><input className={inputCls} inputMode="numeric" value={f.savings} onChange={(e) => set('savings', num(e.target.value))} /></Field>
            <Field label={t('common.loan', 'Loan outstanding (₹)')}><input className={inputCls} inputMode="numeric" value={f.loanOutstanding} onChange={(e) => set('loanOutstanding', num(e.target.value))} /></Field>
            <Field label={t('common.emi', 'Monthly EMI (₹)')}><input className={inputCls} inputMode="numeric" value={f.monthlyEmi} onChange={(e) => set('monthlyEmi', num(e.target.value))} /></Field>
          </div>
        </Card>

        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-800">
          <Save size={16} /> {t('entry.save', 'Save & analyse')}
        </button>
      </form>
    </div>
  );
}
