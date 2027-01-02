import { describe, expect, it } from 'vitest';
import { Game } from '../shared/engine.ts';
import { cityView } from '../shared/city.ts';
import { split } from '../shared/util.ts';
import { playerView, projectorView, publicStats, teacherView } from '../shared/view.ts';
const T0 = 1_800_000_000_000, TE = { kind: 'teacher' } as const, pl = (id: string) => ({ kind: 'player', id }) as const;
const mk = (n: number, round: number) => { const g = Game.create({ id: 'x', pin: '123456', seed: 7, now: T0, settings: { mode: 'short', tutorialSec: 0 } as never }); const ids = Array.from({ length: n }, (_, i) => g.addPlayer({ alias: 'Z' + i }, T0).id); g.act(TE, 'start', {}, '', T0); let now = T0; while (g.s.round < round) { now += 1000; g.act(TE, 'next', {}, '', now); } return { g, ids, now }; };
/** Projektas be jokių priedų: pelnas lygiai 600 €, todėl matyti tik dalybos. */
const plain = (g: Game, owner: string) => { const p = g.makeProject(owner, { risk: 'low', sc: 'geba' }); Object.assign(p, { invest: 200, profit: 600, kind: 'once' }); Object.assign(p.truth, { fail: false }); delete (p as { sc?: unknown }).sc; return p; };

describe('Pavyzdinė aritmetika iš vaizdo prototipo', () => {
  it('40 % nuo 600 € yra 240 €, o 55 % yra 330 € ir kitam lieka 270 €', () => { expect(split(600, [40, 60])).toEqual([240, 360]); expect(split(600, [55, 45])).toEqual([330, 270]); expect(330 - 150).toBe(180); });
  it('tikras sandoris pelną padalija taip pat, o grąžinto įnašo prie uždarbio neprideda', () => {
    const { g, ids: [a, b], now } = mk(6, 3); const p = plain(g, a); const o = g.act(pl(a), 'offerCreate', { projectId: p.id, to: [b], terms: { shares: { [a]: 45, [b]: 55 } } }, '', now).offerId as string; const before = g.cash(b); const r = g.act(pl(b), 'offerAccept', { offerId: o, version: g.s.offers[o].version }, '', now); g.act(TE, 'next', {}, '', now); if (g.s.phase === 'decide') g.act(TE, 'next', {}, '', now);
    const d = g.s.deals[r.dealId]; const [A, B] = split(d.result!.total, [45, 55]); expect(d.result!.net[a]).toBe(A); expect(d.result!.net[b]).toBe(B); const own = g.s.ledger.filter(t => t.ref === d.id).flatMap(t => t.p).filter(e => e.a === 'c:' + b || e.a === 'r:' + b).reduce((x, e) => x + e.d, 0); expect(own).toBe(B); expect(before).toBeGreaterThan(0);
  });
});

describe('Ką gauna projektorius', () => {
  it('balsų skaičius iki mokytojo leidimo mato tik mokytojas, net ir pasibaigus laikui', () => {
    const { g, ids, now } = mk(6, 2); g.act(TE, 'live', { op: 'start', id: 'saugu' }, '', now); const cash = ids.map(i => g.cash(i)); ids.forEach((id, i) => g.act(pl(id), 'vote', { v: i % 2 }, '', now));
    expect(projectorView(g, now).ask!.tally).toBeNull(); expect(playerView(g, ids[0], now).live!.tally).toBeNull(); expect(teacherView(g, now).ask!.tally).toEqual([3, 3]);
    const later = now + 46_000; g.tick(later); expect(g.s.live!.open).toBe(false); expect(projectorView(g, later).ask!.tally).toBeNull(); expect(projectorView(g, later).ask!.count).toBe(6);
    g.act(TE, 'live', { op: 'close' }, '', later); expect(projectorView(g, later).ask!.tally).toEqual([3, 3]); expect(ids.map(i => g.cash(i))).toEqual(cash);
  });
  it('miesto vaizde nėra sumų, vardų ir savininkų', () => { const { g, ids, now } = mk(6, 4); const l = Object.values(g.s.listings).find(x => x.round === g.s.round && x.cost <= g.cash(ids[0])); if (l) g.act(pl(ids[0]), 'invest', { listingId: l.id }, '', now); const c = cityView(g); for (const d of c.districts) expect(d).not.toHaveProperty('income'); expect(JSON.stringify(c.districts)).not.toContain(ids[0]); expect(c.ticker.join(' ')).not.toMatch(/atnešė|uždirbo/); });
  it('kai sandoris vos vienas, klasės suma nerodoma, nes ji būtų dviejų žmonių uždarbis', () => { const { g, ids: [a, b], now } = mk(6, 3); const p = plain(g, a); const o = g.act(pl(a), 'offerCreate', { projectId: p.id, to: [b], terms: {} }, '', now).offerId as string; g.act(pl(b), 'offerAccept', { offerId: o, version: g.s.offers[o].version }, '', now); g.act(TE, 'next', {}, '', now); if (g.s.phase === 'decide') g.act(TE, 'next', {}, '', now); expect(publicStats(g).created).toBeNull(); expect(projectorView(g, now).results!.created).toBeNull(); });
  it('negauna mokytojo sąrašų, tikrų vardų ir raundų skaičiaus', () => { const { g, ids, now } = mk(6, 3); g.s.players[ids[1]].realName = 'Slaptenis Pavardenis'; const v = projectorView(g, now) as Record<string, unknown>; const j = JSON.stringify(v); expect(j).not.toContain('Slaptenis'); for (const k of ['players', 'deals', 'tx', 'alerts', 'guide', 'rounds', 'settings', 'schedule']) expect(v).not.toHaveProperty(k); });
  it('per raundą keičiasi ne daugiau kaip keturi patarimai', () => { for (let r = 1; r < 6; r++) { const n = mk(4, r).g.tipDeck().length; expect(n).toBeGreaterThan(1); expect(n).toBeLessThan(5); } });
});
