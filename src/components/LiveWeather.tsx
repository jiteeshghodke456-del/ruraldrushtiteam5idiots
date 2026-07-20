import { useEffect, useState } from 'react';
import { CloudRain, Sun, CloudDrizzle, Loader2 } from 'lucide-react';
import { SECTORS } from '../data/sectors';
import { getDistrictWeather, type WeatherSignal } from '../services/weather';
import type { Enterprise } from '../lib/types';
import { Card } from './ui';

export function LiveWeather({ e }: { e: Enterprise }) {
  const prof = SECTORS[e.sector];
  const [sig, setSig] = useState<WeatherSignal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getDistrictWeather(e.district).then((s) => { if (alive) { setSig(s); setLoading(false); } });
    return () => { alive = false; };
  }, [e.district]);

  const monthNow = new Date().getMonth();
  const seasonalRisk = prof.climateMonths.includes(monthNow);

  let advisory: string;
  let tone: 'red' | 'amber' | 'sky' = 'sky';
  if (sig) {
    const parts: string[] = [];
    if (sig.heatwave) parts.push(`Heat wave (${sig.tempMax}°C)`);
    if (sig.heavyRain) parts.push(`Heavy rain (${sig.rainMm}mm/7d)`);
    if (parts.length) {
      advisory = `${parts.join(' · ')} — ${prof.climateNote}`;
      tone = sig.stress > 0.5 ? 'red' : 'amber';
    } else {
      advisory = `Weather calm this week (max ${sig.tempMax}°C, ${sig.rainMm}mm rain). ${seasonalRisk ? prof.climateNote : 'Low climate risk right now.'}`;
    }
  } else {
    advisory = `${seasonalRisk ? 'Seasonal climate-risk window. ' : ''}${prof.climateNote}`;
    tone = seasonalRisk ? 'amber' : 'sky';
  }

  const toneCls = tone === 'red' ? 'bg-red-50 text-red-700' : tone === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-sky-50 text-sky-700';
  const Icon = sig?.heavyRain ? CloudRain : sig?.heatwave ? Sun : CloudDrizzle;

  return (
    <Card className="p-4">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><CloudRain size={15} className="text-sky-600" /> Live climate signal</div>
        {loading ? <Loader2 size={14} className="animate-spin text-slate-300" />
          : <span className="text-[10px] text-slate-400">{sig ? sig.source : 'seasonal outlook'}</span>}
      </div>
      <div className={`flex items-start gap-2 rounded-lg p-2.5 text-xs ${toneCls}`}>
        <Icon size={16} className="mt-0.5 shrink-0" />
        <span>{advisory}</span>
      </div>
      <div className="mt-1.5 text-[10px] text-slate-400">{e.district} · feeds the climate risk driver{sig ? ` · updated ${new Date(sig.asOf).toLocaleDateString()}` : ' · offline fallback'}</div>
    </Card>
  );
}
