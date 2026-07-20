import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus, ShoppingCart } from 'lucide-react';
import { getMarketSignal, getLiveMarketSignal, type MarketSignal } from '../services/market';
import { inr } from '../lib/format';
import type { Sector } from '../lib/types';
import { Card } from './ui';

export function LiveMarket({ sector }: { sector: Sector }) {
  const [m, setM] = useState<MarketSignal | null>(() => getMarketSignal(sector));

  useEffect(() => {
    let alive = true;
    setM(getMarketSignal(sector));
    getLiveMarketSignal(sector).then((s) => { if (alive && s) setM(s); });
    return () => { alive = false; };
  }, [sector]);

  if (!m) return null;
  const toneCls = m.impact === 'bad' ? 'bg-red-50 text-red-700' : m.impact === 'good' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-50 text-slate-600';
  const Arrow = m.direction === 'up' ? TrendingUp : m.direction === 'down' ? TrendingDown : Minus;
  const changeStr = `${m.changePct > 0 ? '+' : ''}${m.changePct}%`;
  const effect = m.impact === 'bad' ? 'margins under pressure' : m.impact === 'good' ? 'better margins likely' : 'stable margins';
  return (
    <Card className="p-4">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><ShoppingCart size={15} className="text-brand-600" /> Market signal</div>
        <span className={`text-[10px] ${m.live ? 'text-emerald-600' : 'text-slate-400'}`}>{m.source}</span>
      </div>
      <div className={`flex items-center justify-between rounded-lg p-2.5 text-xs ${toneCls}`}>
        <span className="font-medium">{m.item} · {inr(m.price)} {m.unit}</span>
        <span className="inline-flex items-center gap-1 font-bold"><Arrow size={14} /> {changeStr}</span>
      </div>
      <div className="mt-1.5 text-[10px] text-slate-400">{effect} · feeds the market risk driver</div>
    </Card>
  );
}
