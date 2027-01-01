import { describe, expect, it } from 'vitest';
import { Game } from '../shared/engine.ts';
import { dealTotal, playerView, projectorView, publicStats, teacherView } from '../shared/view.ts';
import type { Settings } from '../shared/types.ts';
import { SCENARIOS, type ScId } from '../shared/content/scenarios.ts';
import { LIVEQ, MINIQ, MINI_PAY } from '../shared/content/live.ts';
import { DEMO_MIX } from '../shared/bots.ts';
import { audit, runGame } from '../sim/lib.ts';

const T0 = 1_800_000_000_000; const TE = { kind: 'teacher' } as const; const pl = (id: string) => ({ kind: 'player', id }) as const;
function mk(n = 4, round = 1, st: Partial<Settings> & { mode?: 'short' | 'long' } = {}) {
  const g = Game.create({ id: 'x', pin: '123456', seed: 7, now: T0, settings: { mode: 'short', tutorialSec: 0, ...st } as never }); const ids = Array.from({ length: n }, (_, i) => g.addPlayer({ alias: 'Z' + i }, T0).id); g.act(TE, 'start', {}, '', T0); g.s.schedule = g.s.schedule.map(() => null); let now = T0;
  while (g.s.round < round) { now += 1000; g.act(TE, 'next', {}, '', now); } g.s.events = []; return { g, ids, now };
}
const sc = (g: Game, owner: string, type: ScId) => { const p = g.makeProject(owner, { risk: type === 'pirkimas' ? undefined : 'medium', sc: type }); p.truth.fail = false; return p; };
const offer = (g: Game, by: string, to: string[], projectId: string, now: number, terms: Record<string, unknown> = {}) => g.act(pl(by), 'offerCreate', { projectId, to, terms }, '', now).offerId as string;
const sign = (g: Game, id: string, who: string[], now: number) => { let r: any; for (const w of who) r = g.act(pl(w), 'offerAccept', { offerId: id, version: g.s.offers[id].version }, '', now); return g.s.deals[r.dealId]; };
const finish = (g: Game, now: number, ch: Record<string, 'b' | 'c'> = {}) => { g.act(TE, 'next', {}, '', now); for (const k in ch) g.act(pl(k), 'decide', { choice: ch[k] }, '', now); if (g.s.phase === 'decide') g.act(TE, 'next', {}, '', now); expect(g.s.phase).toBe('reveal'); };

describe('Derybų situacijos', () => {
  for (const s of SCENARIOS) it(`${s.id}: siūlomas sąlygas galima pasirašyti, o rezultatas sutampa su žurnalu`, () => {
    for (let seed = 0; seed < 4; seed++) {
      const { g, ids, now } = mk(6, 3, { mode: 'long', seed } as never); const p = sc(g, ids[0], s.id); const party = ids.slice(0, p.n); expect(p.sc!.shares.reduce((a, b) => a + b, 0)).toBe(100); expect(p.sc!.stakes.reduce((a, b) => a + b, 0)).toBe(p.invest * p.n);
      const d = sign(g, offer(g, ids[0], party.slice(1), p.id, now), party.slice(1), now); finish(g, now); audit(g);
      for (const id of party) { const v = playerView(g, id, now).deals.find(x => x.id === d.id)!; if (p.kind !== 'once') continue; const led = g.s.ledger.filter(t => t.ref === d.id).flatMap(t => t.p).filter(e => e.a === 'c:' + id || e.a === 'r:' + id).reduce((a, e) => a + e.d, 0); expect(dealTotal(v, id)).toBe(led); }
    }
  });
  it('tekstuose nelieka neužpildytų vietų', () => { const { g, ids, now } = mk(6, 3, { mode: 'long' }); for (const s of SCENARIOS) { const p = sc(g, ids[0], s.id); const id = offer(g, ids[0], ids.slice(1, p.n), p.id, now); for (const who of [ids[0], ids[1]]) { const o = playerView(g, who, now).offers.find(x => x.project.id === p.id)!; expect(o.project.sc!.brief + o.project.sc!.rule).not.toMatch(/[{}]|undefined|NaN/); } delete g.s.offers[id]; } });
  it('pinigai iš karto duoda premiją tik tada, kai jų užtenka', () => { for (const enough of [true, false]) { const { g, ids: [a, b], now } = mk(4, 3); const p = sc(g, a, 'poreikiai'); const n = p.sc!.need!; const d = sign(g, offer(g, a, [b], p.id, now, { pay: { from: b, to: a, amount: enough ? n.amount : n.amount - 10 } }), [b], now); expect(d.needBonus).toBe(enough ? n.bonus : 0); audit(g); } });
  it('tinkamas vaidmuo padidina pelną 20 %', () => { const { g, ids: [a, b], now } = mk(4, 3); const p = sc(g, a, 'geba'); g.s.players[a].role = g.s.players[b].role = p.sc!.roles![0]; expect(sign(g, offer(g, a, [b], p.id, now), [b], now).styleMult).toBeCloseTo(1.2); });
  it('skubus užsakymas: greitai +15 %, vėliau −10 %', () => { for (const [part, m] of [[.1, 1.15], [.8, .9]]) { const { g, ids: [a, b] } = mk(4, 3); const p = sc(g, a, 'skubu'); const at = Math.round(g.s.phaseStart + (g.s.endsAt! - g.s.phaseStart) * part); expect(sign(g, offer(g, a, [b], p.id, at), [b], at).styleMult).toBeCloseTo(m); } });
  it('atvirą projektą mato visi ir gali siūlyti savininkui, bet savo projekto vis tiek negalima duoti kitam', () => { const { g, ids: [a, b, c], now } = mk(4, 3); const p = sc(g, a, 'pardavejas'); expect(JSON.stringify(playerView(g, c, now))).toContain(p.id); const id = offer(g, b, [a], p.id, now); expect(sign(g, id, [a], now).parties).toContain(b); const q = sc(g, b, 'ideja'); expect(() => offer(g, c, [b], q.id, now)).toThrow(); });
  it('laikytas žodis ilgalaikiame projekte duoda tęsinį tiems patiems žmonėms', () => { const { g, ids: [a, b], now } = mk(4, 3); const p = sc(g, a, 'ilgalaikis'); sign(g, offer(g, a, [b], p.id, now), [b], now); finish(g, now, { [a]: 'c', [b]: 'c' }); g.act(TE, 'next', {}, '', now); const f = Object.values(g.s.projects).find(x => x.round === g.s.round && x.only)!; expect([...f.only!].sort()).toEqual([a, b].sort()); });
});

it('daugumai klasės užtenka pinigų kiekvienam situacijos projektui', () => {
  const g = runGame({ seed: 51, mode: 'long', bots: Array.from({ length: 24 }, (_, i) => DEMO_MIX[i % DEMO_MIX.length]), onTick: (() => { const seen = new Set<string>(); return (g: Game) => { if (g.s.phase !== 'negotiate') return; for (const p of Object.values(g.s.projects)) { if (!p.sc || p.round !== g.s.round || seen.has(p.id)) continue; seen.add(p.id); const c = p.sc; expect(c.stakes.reduce((a, b) => a + b, 0)).toBe(p.invest * p.n); const need = Math.max(...c.stakes.map((x, i) => x + (c.pay && i === (c.pay.dir === 'toOwner' ? 1 : 0) ? c.pay.amount : 0))); expect(g.active.filter(q => g.cash(q.id) >= need).length, `${c.type} ${need}`).toBeGreaterThanOrEqual(8); } }; })() }); audit(g);
}, 30000);

describe('Paaiškinimas sutampa su skaičiais', () => {
  it('eilutės „Kodėl tiek“ visada sudaro skirtumą tarp plano ir rezultato', () => {
    let n = 0; for (const seed of [11, 12, 13]) { const g = runGame({ seed, mode: 'short', bots: Array.from({ length: 24 }, (_, i) => DEMO_MIX[i % DEMO_MIX.length]) });
      for (const d of Object.values(g.s.deals)) { const w = d.result?.why; if (!w) continue; n++; expect(w.reduce((a, x) => a + x.d, 0)).toBe(d.result!.actual - g.s.projects[d.projectId].profit); expect(w.every(x => x.t && Number.isInteger(x.d))).toBe(true); }
      for (const p of g.active) for (const d of playerView(g, p.id, g.s.phaseStart).deals) { if (!d.result || d.project.kind !== 'once' || d.result.betrayers.length && d.compensated.length) continue; const led = g.s.ledger.filter(t => t.ref === d.id && t.kind !== 'alt' && !/tarpininkavim/.test(t.memo)).flatMap(t => t.p).filter(e => e.a === 'c:' + p.id || e.a === 'r:' + p.id).reduce((a, e) => a + e.d, 0); expect(dealTotal(d, p.id), `${d.project.title} ${p.id}`).toBe(led); }
    } expect(n).toBeGreaterThan(100);
  }, 30000);
});

describe('Privatumas', () => {
  it('kiekvienas mato tik savo slaptą žinią', () => {
    const { g, ids: [a, b, c], now } = mk(4, 3); g.s.projects = {}; const p = sc(g, a, 'zinios'); const [own, other] = p.sc!.secret!; offer(g, a, [b], p.id, now); const J = (x: unknown) => JSON.stringify(x);
    const va = J(playerView(g, a, now)), vb = J(playerView(g, b, now)); expect(va).toContain(own); expect(va).not.toContain(other); expect(vb).toContain(other); expect(vb).not.toContain(own); for (const v of [J(playerView(g, c, now)), J(projectorView(g, now))]) { expect(v).not.toContain(own); expect(v).not.toContain(other); }
  });
  it('partneris nemato, kad savininkui reikia pinigų', () => { const { g, ids: [a, b], now } = mk(4, 3); const p = sc(g, a, 'poreikiai'); offer(g, a, [b], p.id, now); const f = (id: string) => playerView(g, id, now).offers[0].project.sc!; expect(f(a).need).toEqual(p.sc!.need); expect(f(b).need).toBeNull(); expect(f(b).brief).not.toMatch(/bent \d/); });
  it('kai žodinių sandorių vos vienas ar du, klasei nerodoma, kad kažkas sulaužė pažadą', () => {
    const { g, ids: [a, b], now } = mk(4, 3); const p = sc(g, a, 'geba'); sign(g, offer(g, a, [b], p.id, now), [b], now); finish(g, now, { [a]: 'b', [b]: 'c' }); const s = publicStats(g); expect(s.few).toBe(true); expect([s.kept, s.one, s.both, s.broken, s.moved, s.coop]).toEqual([0, 0, 0, 0, 0, null]); expect(projectorView(g, now).results).toEqual(s);
  });
  it('klasei rodoma daugiausia dešimt pirmųjų, savo vietą mato kiekvienas', () => { const g = runGame({ seed: 4, mode: 'short', bots: Array.from({ length: 25 }, (_, i) => DEMO_MIX[i % DEMO_MIX.length]) }); const last = g.ranking().at(-1)!; const v = playerView(g, last, g.s.phaseStart); expect(v.board.rows).toHaveLength(10); expect(v.board.rank).toBe(25); expect(projectorView(g, g.s.phaseStart).board.rows).toHaveLength(10); });
  it('miesto apšvietimas neišduoda, kada baigsis žaidimas', () => { const l = (rounds: number) => { const { g, now } = mk(4, 4, { rounds } as never); return projectorView(g, now).city.light; }; expect(l(4)).toBe(l(6)); });
});

describe('Klausimai klasei, uždaviniai ir tempas', () => {
  it('projektorius rodo tik balsų sumas', () => {
    const { g, ids, now } = mk(6, 2); g.act(TE, 'live', { op: 'start', id: 'saugu' }, '', now); ids.forEach((id, i) => g.act(pl(id), 'vote', { v: i % 2 }, '', now)); g.act(TE, 'live', { op: 'close' }, '', now); const v = projectorView(g, now).ask!; expect(v.tally).toEqual([3, 3]); expect(JSON.stringify(v)).not.toContain(ids[0]); expect(() => g.act(pl(ids[0]), 'vote', { v: 0 }, '', now)).toThrow(/baigėsi/);
  });
  it('mokinys klausimo paleisti negali', () => { const { g, ids: [a], now } = mk(4, 2); expect(() => g.act(pl(a), 'live', { op: 'start', id: 'saugu' }, '', now)).toThrow(); expect(g.s.live ?? null).toBeNull(); });
  it('klasės užduotis apmokama vieną kartą kiekvienam po lygiai', () => { const { g, ids, now } = mk(6, 3); const c = ids.map(i => g.cash(i)); g.act(TE, 'live', { op: 'start', id: 'nelygiai' }, '', now); const need = LIVEQ.nelygiai.target!(6); for (let k = 0; k < need; k++) { const [a, b] = ids.slice(k * 2, k * 2 + 2); const p = sc(g, a, 'geba'); sign(g, offer(g, a, [b], p.id, now, { shares: { [a]: 60, [b]: 40 } }), [b], now); } g.tick(now + 1000); g.tick(now + 2000); expect(g.s.live!.done).toBe(true); expect(g.s.ledger.filter(t => t.memo === 'Klasės užduotis įvykdyta')).toHaveLength(6); if (need * 2 < 6) expect(g.cash(ids[5]) - c[5]).toBe(20); audit(g); });
  it('uždavinys atsidaro tik sudarius sandorį ir apmokamas tik kartą', () => {
    const { g, ids: [a, b], now } = mk(4, 3); expect(() => g.act(pl(a), 'mini', {}, '', now)).toThrow(/kai turėsi sandorį/); const p = sc(g, a, 'geba'); sign(g, offer(g, a, [b], p.id, now), [b], now); g.act(pl(a), 'mini', {}, '', now); const m = g.s.players[a].mini!, q = MINIQ[m.id], n = q.opts.length; const c = g.cash(a); expect(JSON.stringify(playerView(g, a, now).mini)).not.toContain('"ok"');
    g.act(pl(a), 'mini', { answer: ((q.ok - m.rot) % n + n) % n }, '', now); expect(g.cash(a) - c).toBe(MINI_PAY); expect(() => g.act(pl(a), 'mini', { answer: 0 }, '', now)).toThrow(/jau atsakei/); g.act(pl(a), 'mini', {}, '', now); expect(g.s.players[a].mini!.answer).toBeDefined(); audit(g);
  });
  it('vėluojant raundai trumpėja po truputį, bet niekada nebūna trumpesni nei 100 s', () => { const { g } = mk(6, 2); const base = g.negotiateSec(); const plan = g.s.startedAt! + g.planAt('negotiate', 2) * 1000; expect(g.negotiateSec(plan)).toBe(base); const a = g.negotiateSec(plan + 240_000), b = g.negotiateSec(plan + 3_600_000); expect(a).toBeLessThan(base); expect(b).toBeLessThanOrEqual(a); expect(b).toBeGreaterThanOrEqual(Math.min(100, Math.round(base * .69))); });
  it('aptarime atsakymas rodomas tik mokytojui paspaudus', () => { const g = runGame({ seed: 8, mode: 'short', bots: Array.from({ length: 12 }, (_, i) => DEMO_MIX[i % DEMO_MIX.length]) }); const now = g.s.phaseStart, id = g.active[0].id; g.act(pl(id), 'predict', { v: 0 }, '', now); const q = g.final().questions[0]; expect(JSON.stringify(playerView(g, id, now).reflect)).not.toContain(q.data); expect(JSON.stringify(projectorView(g, now).reflect)).not.toContain(q.data); expect(JSON.stringify(teacherView(g, now))).toContain(q.data); g.act(TE, 'reflect', { op: 'show' }, '', now); expect(JSON.stringify(projectorView(g, now).reflect)).toContain(q.data); expect(() => g.act(pl(id), 'predict', { v: 1 }, '', now)).toThrow(/jau parodytas/); });
});

it('ankstesnės versijos išsaugotas žaidimas atsidaro ir tęsiasi', () => {
  const { g, ids: [a, b], now } = mk(6, 3); const p = g.makeProject(a, { risk: 'medium', n: 2 }); sign(g, offer(g, a, [b], p.id, now), [b], now); const s = JSON.parse(JSON.stringify(g.s));
  for (const k of ['live', 'liveUsed', 'goalsPaid', 'reflect', 'scDeck', 'scVar', 'follow', 'startedAt']) delete s[k]; delete s.settings.pace; for (const q of Object.values<any>(s.players)) for (const k of ['mini', 'sharesGot', 'firsts', 'bestOf']) delete q[k]; for (const q of Object.values<any>(s.projects)) { delete q.sc; delete q.only; } for (const d of Object.values<any>(s.deals)) for (const k of ['mults', 'needBonus', 'prem', 'alts']) if (k !== 'alts') delete d[k];
  const h = new Game(s); let t = now; for (const id of Object.keys(s.players)) playerView(h, id, t); projectorView(h, t); teacherView(h, t); for (let i = 0; i < 40 && h.s.phase !== 'reflection'; i++) { t += 1000; h.act(TE, 'next', {}, '', t); h.tick(t); for (const id of Object.keys(s.players)) playerView(h, id, t); projectorView(h, t); teacherView(h, t); } expect(h.s.phase).toBe('reflection'); audit(h);
});
