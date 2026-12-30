import { Game } from '../shared/engine.ts';
import { stepBots, type Strategy } from '../shared/bots.ts';
import type { Settings } from '../shared/types.ts';
export function runGame(o: { seed: number; mode: 'short' | 'long'; bots: Strategy[]; settings?: Partial<Settings>; step?: number; onTick?: (g: Game, now: number) => void }) {
  let now = 1_800_000_000_000; const g = Game.create({ id: 'sim', pin: '000000', seed: o.seed, now, settings: { mode: o.mode, tutorialSec: 0, ...o.settings } }, false);
  o.bots.forEach((b, i) => g.addPlayer({ alias: 'B' + (i + 1), bot: b }, now)); g.act({ kind: 'teacher' }, 'start', {}, '', now); const step = (o.step ?? 4) * 1000; let guard = 0;
  while (g.s.phase !== 'reflection' && guard++ < 5000) { now += step; stepBots(g, now, 1.6); g.tick(now); o.onTick?.(g, now); }
  if (guard >= 5000) throw new Error('Žaidimas nesibaigė'); return g;
}
export function audit(g: Game) {
  const bal: Record<string, number> = {}; for (const t of g.s.ledger) { let z = 0; for (const p of t.p) { bal[p.a] = (bal[p.a] ?? 0) + p.d; z += p.d; } if (z) throw new Error('Nesubalansuota: ' + t.memo); }
  for (const k in g.s.bal) if ((bal[k] ?? 0) !== g.s.bal[k]) throw new Error('Likutis nesutampa: ' + k); for (const k in bal) if (k[0] !== 'w' && bal[k] < 0) throw new Error('Neigiamas likutis: ' + k);
}
