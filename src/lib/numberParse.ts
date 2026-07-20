// Parse spoken/typed money amounts into an integer number of rupees.
// Handles digits ("40000", "40,000", "1.5 lakh"), English words
// ("forty thousand"), and common Hindi/Indian words ("chalis hazaar",
// "do lakh", "teen sau"). Always falls back to any digit run it can find,
// and returns null when nothing numeric is present (caller keeps prior value).

const WORD: Record<string, number> = {
  // English 0-19
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  // Hindi / transliterated 1-10
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, che: 6, chhah: 6,
  saat: 7, aath: 8, nau: 9, das: 10, dus: 10,
  // Hindi tens (common)
  bees: 20, tees: 30, chalis: 40, chaalis: 40, pachas: 50, pachaas: 50, saath: 60,
  sattar: 70, assi: 80, nabbe: 90,
};
const SCALE: Record<string, number> = {
  hundred: 100, sau: 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, hajar: 1000, k: 1000,
  lakh: 100000, lac: 100000, lakhs: 100000, lacs: 100000,
  crore: 10000000, cr: 10000000, crores: 10000000,
};

export function parseSpokenNumber(input: string): number | null {
  if (!input) return null;
  let s = input.toLowerCase().replace(/[,₹]/g, '').replace(/\brs\.?\b|\brupees?\b|\brupaye\b|\brupaya\b/g, ' ');
  s = s.replace(/(\d)\s*k\b/g, (_m, d) => String(Number(d) * 1000)); // "40k" already handled, keep robustness
  const tokens = s.split(/\s+/).filter(Boolean);
  let result = 0;
  let current = 0;
  let sawAny = false;

  for (const tok of tokens) {
    if (tok in WORD) { current += WORD[tok]; sawAny = true; continue; }
    if (tok in SCALE) {
      const mult = SCALE[tok];
      if (mult >= 1000) { result += (current || 1) * mult; current = 0; }
      else { current = (current || 1) * mult; } // hundred
      sawAny = true;
      continue;
    }
    const num = parseFloat(tok);
    if (!Number.isNaN(num)) { current += num; sawAny = true; }
  }
  if (!sawAny) return null;
  const total = Math.round(result + current);
  return total > 0 ? total : null;
}
