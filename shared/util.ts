export const eur = (n: number) => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0€`;
export const eurS = (n: number) => (n > 0 ? '+' : '') + eur(n);
/** Lietuviškas skaičių derinimas: kiek(5,'žaidėjas','žaidėjai','žaidėjų') */
export const kiek = (n: number, one: string, few: string, many: string) => {
  const a = Math.abs(n) % 100, b = a % 10;
  return `${n} ${b === 0 || (a > 10 && a < 20) ? many : b === 1 ? one : few}`;
};
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const r10 = (n: number) => Math.round(n / 10) * 10;
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
/** Padalija sveiką sumą pagal svorius taip, kad dalys tiksliai sudarytų visumą. */
export function split(total: number, w: number[]): number[] {
  const W = sum(w) || 1; const raw = w.map(x => (total * x) / W); const out = raw.map(Math.floor);
  let rest = Math.round(total - sum(out));
  raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (rest > 0) { out[i]++; rest--; } });
  return out;
}
