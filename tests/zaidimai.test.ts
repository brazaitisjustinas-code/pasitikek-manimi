import { describe, expect, it } from 'vitest';
import { audit, runGame } from '../sim/lib.ts';
import { DEMO_MIX, type Strategy } from '../shared/bots.ts';
import { playerView, projectorView, teacherView } from '../shared/view.ts';
const mix = (n: number, x: Strategy[] = DEMO_MIX) => Array.from({ length: n }, (_, i) => x[i % x.length]);
describe('Pilni žaidimai', () => {
  for (const mode of ['short', 'long'] as const) for (const n of [6, 7, 15, 24, 25, 32]) it(`${mode}, ${n} žaidėjai (-ų)`, () => {
    let k = 0; const g = runGame({ seed: n * 31, mode, bots: mix(n), onTick: (g, now) => { if (k++ % 25 === 0) { playerView(g, g.active[0].id, now); teacherView(g, now); projectorView(g, now); for (const p of g.active) { expect(g.cash(p.id)).toBeGreaterThanOrEqual(0); expect(g.reserved(p.id)).toBeGreaterThanOrEqual(0); } } } }); audit(g); expect(g.s.round).toBe(g.s.settings.rounds);
    for (const p of g.active) { expect(g.reserved(p.id)).toBe(0); const f = g.s.finalNw![p.id]; expect(f.cash + f.business + f.receivable + f.mission - f.debt).toBe(f.total); expect(f.total).toBe(g.nw(p.id)); expect(f.total).toBeGreaterThan(0); }
    const taken = g.active.map(p => p.stats.altTaken + p.stats.dealsDone + p.stats.tradesDone); expect(taken.every(x => x === g.s.round)).toBe(true);
  }, 30000);
  it('neveiklūs žaidėjai nesustabdo žaidimo ir turi iš ko atsitiesti', () => { const g = runGame({ seed: 5, mode: 'short', bots: mix(9, ['pasyvus', 'bendradarbis', 'visadaB']) }); audit(g); expect(g.active.filter(p => p.bot === 'pasyvus').every(p => g.nw(p.id) > 2000)).toBe(true); });
  it('visi mokytojo įjungti mechanizmai trumpame žaidime', () => { const g = runGame({ seed: 9, mode: 'short', bots: mix(12), settings: { mech: { auctions: true, loans: true, equity: true, broker: true, price: true, salary: true, styles: true } as never, pairing: 'mixed', ending: 'uncertain' } }); audit(g); expect(g.s.round).toBeGreaterThanOrEqual(4); });
  it('paskirti partneriai', () => { const g = runGame({ seed: 3, mode: 'short', bots: mix(11), settings: { pairing: 'assigned' } }); audit(g); expect(Object.keys(g.s.deals).length).toBeGreaterThan(5); });
});
