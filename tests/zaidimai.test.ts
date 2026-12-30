import { describe, expect, it } from 'vitest';
import { audit, runGame } from '../sim/lib.ts';
import { DEMO_MIX, type Strategy } from '../shared/bots.ts';
import { Game, isSettled } from '../shared/engine.ts';
import { playerView, projectorView, teacherView } from '../shared/view.ts';
const mix = (n: number, x: Strategy[] = DEMO_MIX) => Array.from({ length: n }, (_, i) => x[i % x.length]);
describe('Pilni žaidimai', () => {
  for (const mode of ['short', 'long'] as const) for (const n of [6, 7, 15, 24, 25, 32]) it(`${mode}, ${n} žaidėjai (-ų)`, () => {
    let k = 0; const g = runGame({ seed: n * 31, mode, bots: mix(n), onTick: (g, now) => { if (k++ % 25 === 0) { playerView(g, g.active[0].id, now); teacherView(g, now); projectorView(g, now); for (const p of g.active) { expect(g.cash(p.id)).toBeGreaterThanOrEqual(0); expect(g.reserved(p.id)).toBeGreaterThanOrEqual(0); } } } }); audit(g); expect(g.s.round).toBe(g.s.settings.rounds);
    for (const p of g.active) { expect(g.reserved(p.id)).toBe(0); const f = g.s.finalNw![p.id]; expect(f.cash + f.business + f.receivable + f.mission - f.debt).toBe(f.total); expect(f.total).toBe(g.nw(p.id)); expect(f.total).toBeGreaterThan(0); }
    const taken = g.active.map(p => p.stats.altTaken + p.stats.dealsDone + p.stats.tradesDone); expect(taken.every(x => x >= g.s.round)).toBe(true); // „≥“, nes padėjęs likusiam be partnerio sudaro antrą sandorį
  }, 30000);
  it('neveiklūs žaidėjai nesustabdo žaidimo ir turi iš ko atsitiesti', () => { const g = runGame({ seed: 5, mode: 'short', bots: mix(9, ['pasyvus', 'bendradarbis', 'visadaB']) }); audit(g); expect(g.active.filter(p => p.bot === 'pasyvus').every(p => g.nw(p.id) > 2000)).toBe(true); });
  it('visi mokytojo įjungti mechanizmai trumpame žaidime', () => { const g = runGame({ seed: 9, mode: 'short', bots: mix(12), settings: { mech: { auctions: true, loans: true, equity: true, broker: true, price: true, salary: true, styles: true } as never, pairing: 'mixed', ending: 'uncertain' } }); audit(g); expect(g.s.round).toBeGreaterThanOrEqual(4); });
  it('paskirti partneriai', () => { const g = runGame({ seed: 3, mode: 'short', bots: mix(11), settings: { pairing: 'assigned' } }); audit(g); expect(Object.keys(g.s.deals).length).toBeGreaterThan(5); });
  // Atšaukimo kopija (snapshot) neklonuoja žurnalo ir praėjusių raundų objektų, todėl jie tikrai negali keistis.
  const freeze = (x: any) => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze); } };
  for (const mode of ['short', 'long'] as const) it(`praėjusių raundų įrašai nekeičiami (${mode})`, () => {
    const g = runGame({ seed: 77, mode, bots: mix(24), onTick: g => { for (const t of g.s.ledger) freeze(t); for (const t of g.s.repLog) freeze(t); for (const k of ['offers', 'sides', 'projects', 'listings', 'auctions', 'docs'] as const) for (const x of Object.values(g.s[k])) if (isSettled(k, x, g.s.round)) freeze(x); } }); audit(g); expect(g.s.ledger.length).toBeGreaterThan(100);
  }, 60000);
  it('nepavykęs veiksmas grąžina visą būseną', () => {
    let n = 0; runGame({ seed: 8, mode: 'short', bots: mix(12), onTick: (g, now) => { if (n++ % 15) return; const was = JSON.stringify(g.s), q = new Game(g.s, true), T = (q as any).teacher; (q as any).teacher = (...a: unknown[]) => { T.apply(q, a); q.s.news.push({ round: 0, text: 'x', at: 0 }); Object.values(q.s.offers).forEach(o => { if (o.round === q.s.round) o.counters = 99; }); throw new Error('dirbtinė klaida'); };
      const ref = structuredClone(g.s); expect(() => q.act({ kind: 'teacher' }, 'next', {}, '', now)).toThrow(); ref.done['T'] ??= []; expect(JSON.parse(JSON.stringify(q.s))).toEqual(JSON.parse(JSON.stringify(ref))); expect(was.length).toBeGreaterThan(10); g.s = ref; } });
  }, 60000);
  it('vienas likęs žaidėjas gali sudaryti antrą sandorį tik su oficialia sutartimi', () => {
    let now = 1e12; const g = Game.create({ id: 'x', pin: '1', seed: 4, now, settings: { mode: 'short', tutorialSec: 0 } }); const ids = ['A', 'B', 'C', 'D', 'E'].map(a => g.addPlayer({ alias: a }, now).id); const act = (id: string, t: string, x: unknown = {}) => g.act({ kind: 'player', id }, t, x, '', ++now); g.act({ kind: 'teacher' }, 'start', {}, '', now);
    const pair = (a: string, b: string) => { const pr = g.makeProject(a, { risk: 'low', n: 2 }); const { offerId } = act(a, 'offerCreate', { projectId: pr.id, to: [b] }); return act(b, 'offerAccept', { offerId, version: 1 }); };
    const [A, B, C, D, E] = ids; expect(g.lone()).toBe(null); expect(pair(A, B).signed).toBe(true); expect(() => pair(C, A)).toThrow(/jau turi sandorį/); pair(C, D); expect(g.lone()).toBe(E); expect(playerView(g, E, now).me.lone).toBe(true); expect(playerView(g, A, now).me.lone).toBe(false);
    expect(pair(E, A).signed).toBe(true); const d2 = Object.values(g.s.deals).at(-1)!; expect(d2.terms.contract).toBe(true); expect(d2.alts[A]).toBe(0); expect(g.lone()).toBe(null); expect(() => pair(B, C)).toThrow(/jau turi sandorį/); expect(() => pair(E, B)).toThrow(/jau turi sandorį/);
    g.act({ kind: 'teacher' }, 'next', {}, '', ++now); for (const p of [A, B, C, D]) act(p, 'decide', { choice: p === A ? 'b' : 'c' }); expect(g.s.phase).toBe('reveal'); expect(g.s.deals[d2.id].result!.betrayers).toEqual([]); audit(g);
  });
  it('mokytojo mygtukas suranda partnerį vienam likusiam', () => {
    let now = 1e12; const g = Game.create({ id: 'x', pin: '1', seed: 6, now, settings: { mode: 'short', tutorialSec: 0 } }); const [A, B, C] = ['A', 'B', 'C'].map(a => g.addPlayer({ alias: a }, now).id); g.act({ kind: 'teacher' }, 'start', {}, '', now); const pr = g.makeProject(A, { risk: 'low', n: 2 }); const { offerId } = g.act({ kind: 'player', id: A }, 'offerCreate', { projectId: pr.id, to: [B] }, '', ++now); g.act({ kind: 'player', id: B }, 'offerAccept', { offerId, version: 1 }, '', ++now);
    expect(g.act({ kind: 'teacher' }, 'autoGroup', {}, '', ++now).groups).toBe(1); const o = Object.values(g.s.offers).at(-1)!; expect(o.parties).toContain(C); expect(o.terms.contract).toBe(true); for (const p of o.parties) g.act({ kind: 'player', id: p }, 'offerAccept', { offerId: o.id, version: 1 }, '', ++now); expect(o.status).toBe('signed'); audit(g);
  });
  it('žaidėjai ir projektorius nemato, kada baigsis žaidimas', () => {
    runGame({ seed: 12, mode: 'short', bots: mix(8), onTick: (g, now) => { if (g.s.phase === 'final' || g.s.phase === 'reflection') return; for (const v of [playerView(g, g.active[0].id, now), projectorView(g, now)]) expect(JSON.stringify(v)).not.toMatch(/"(rounds|realEnd|uncertain|roundSec|schedule)"/); } });
  }, 30000);
});
