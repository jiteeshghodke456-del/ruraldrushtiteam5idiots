// Keyless live weather via Open-Meteo (no API key, no sign-up). Resolves the
// enterprise district to coordinates, pulls a 7-day outlook, and derives a
// climate-stress signal. Everything is cached in localStorage so the app keeps
// working offline; on any failure we fall back to the last cached value.

export interface WeatherSignal {
  district: string;
  tempMax: number;   // hottest daily max over the next 7 days (°C)
  rainMm: number;    // total precipitation over the next 7 days (mm)
  heatwave: boolean; // tempMax >= 38°C
  heavyRain: boolean; // rainMm >= 80mm
  stress: number;    // 0-1 composite climate stress
  source: string;    // 'Open-Meteo' | 'Open-Meteo (cached)'
  asOf: string;      // ISO timestamp of the reading
}

const TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const wxKey = (d: string) => 'drishti.weather.' + d;
const geoKey = (d: string) => 'drishti.geo.' + d;

function readCache<T>(key: string): { at: number; v: T } | null {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
function writeCache(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), v })); } catch { /* ignore quota */ }
}

async function fetchJson(url: string, ms = 6000): Promise<any> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error('http ' + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}

async function resolveCoords(district: string): Promise<{ lat: number; lon: number } | null> {
  const cached = readCache<{ lat: number; lon: number }>(geoKey(district));
  if (cached?.v) return cached.v;
  try {
    const j = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(district)}&count=1&country=IN&language=en&format=json`);
    const r = j?.results?.[0];
    if (!r) return null;
    const coords = { lat: r.latitude, lon: r.longitude };
    writeCache(geoKey(district), coords);
    return coords;
  } catch { return null; }
}

function toSignal(district: string, tempMax: number, rainMm: number, source: string, asOf: string): WeatherSignal {
  const heatwave = tempMax >= 38;
  const heavyRain = rainMm >= 80;
  const stress = Math.max(0, Math.min(1,
    (tempMax >= 34 ? (tempMax - 34) / 12 : 0) * 0.6 + (rainMm >= 40 ? Math.min(1, (rainMm - 40) / 120) : 0) * 0.5));
  return { district, tempMax: Math.round(tempMax), rainMm: Math.round(rainMm), heatwave, heavyRain, stress, source, asOf };
}

/** Get the district climate signal — live when online, cached otherwise, null if never seen. */
export async function getDistrictWeather(district: string): Promise<WeatherSignal | null> {
  const cache = readCache<WeatherSignal>(wxKey(district));
  const fresh = cache && Date.now() - cache.at < TTL_MS;
  if (fresh && cache) return cache.v;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return cache ? { ...cache.v, source: 'Open-Meteo (cached)' } : null;
  }
  try {
    const coords = await resolveCoords(district);
    if (!coords) return cache ? { ...cache.v, source: 'Open-Meteo (cached)' } : null;
    const j = await fetchJson(`https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,precipitation_sum&forecast_days=7&timezone=auto`);
    const temps: number[] = j?.daily?.temperature_2m_max ?? [];
    const rains: number[] = j?.daily?.precipitation_sum ?? [];
    if (!temps.length) return cache ? { ...cache.v, source: 'Open-Meteo (cached)' } : null;
    const tempMax = Math.max(...temps);
    const rainMm = rains.reduce((s, x) => s + (x || 0), 0);
    const sig = toSignal(district, tempMax, rainMm, 'Open-Meteo', new Date().toISOString());
    writeCache(wxKey(district), sig);
    return sig;
  } catch {
    return cache ? { ...cache.v, source: 'Open-Meteo (cached)' } : null;
  }
}
