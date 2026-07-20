// Indian-format helpers: rupee amounts in lakh/crore, compact numbers, dates.

/** ₹ with Indian digit grouping, e.g. 125000 -> "₹1,25,000". */
export function inr(n: number): string {
  const rounded = Math.round(n);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded).toString();
  let last3 = abs.slice(-3);
  const rest = abs.slice(0, -3);
  if (rest) last3 = ',' + last3;
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + last3;
  return sign + '₹' + grouped;
}

/** Compact rupee: ₹1.2L, ₹3.4Cr, ₹45k. */
export function inrCompact(n: number): string {
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a >= 1e7) return sign + '₹' + (a / 1e7).toFixed(a % 1e7 === 0 ? 0 : 1) + 'Cr';
  if (a >= 1e5) return sign + '₹' + (a / 1e5).toFixed(a % 1e5 === 0 ? 0 : 1) + 'L';
  if (a >= 1e3) return sign + '₹' + Math.round(a / 1e3) + 'k';
  return sign + '₹' + Math.round(a);
}

export function pct(n: number, digits = 0): string {
  return (n >= 0 ? '+' : '') + n.toFixed(digits) + '%';
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2025-08' -> 'Aug 25'. */
export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[m - 1]} ${String(y).slice(2)}`;
}

export function monthName(monthIndex0: number): string {
  return MONTHS[((monthIndex0 % 12) + 12) % 12];
}

/** Add `k` months to a 'YYYY-MM' string. */
export function addMonths(ym: string, k: number): string {
  const [y, m] = ym.split('-').map(Number);
  const total = (y * 12 + (m - 1)) + k;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}
