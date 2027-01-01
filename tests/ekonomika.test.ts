import { describe, expect, it } from 'vitest';
import { Game } from '../shared/engine.ts';
import { playerView, projectorView, teacherView, exportCsv } from '../shared/view.ts';
import type { Project, Risk, Settings } from '../shared/types.ts';
import { PROJECTS } from '../shared/content/projects.ts';
import { EVENTS } from '../shared/content/events.ts';
import { MISSIONS } from '../shared/content/missions.ts';
import { TIPS, THEMES } from '../shared/content/tips.ts';
import { audit } from '../sim/lib.ts';

const T0 = 1_800_000_000_000; const TE = { kind: 'teacher' } as const; const pl = (id: string) => ({ kind: 'player', id }) as const;
function mk(n = 4, round = 1, st: Partial<Settings> & { mode?: 'short' | 'long' } = {}) {
  const g = Game.create({ id: 'x', pin: '123456', seed: 7, now: T0, settings: { mode: 'short', tutorialSec: 0, ...st } as never }); const ids = Array.from({ length: n }, (_, i) => g.addPlayer({ alias: 'Z' + i, realName: 'Slapta Pavardė' + i }, T0).id); g.act(TE, 'start', {}, '', T0); g.s.schedule = g.s.schedule.map(() => null); let now = T0;
  while (g.s.round < round) { now += 1000; g.act(TE, 'next', {}, '', now); } g.s.events = []; return { g, ids, now };
}
/** Projektas su žinoma tikrąja verte */
function proj(g: Game, owner: string, o: { n?: 2 | 3; invest?: number; profit?: number; risk?: Risk; fail?: boolean; loss?: number; tpl?: string } = {}): Project {
  const n = o.n ?? 2; const p = g.makeProject(owner, { risk: o.risk ?? 'high', n }); Object.assign(p, { tpl: o.tpl ?? (n === 2 ? 'plovykla' : 'augalai'), invest: o.invest ?? 400, profit: o.profit ?? 1200, kind: 'once', term: null, income: 0, truth: { fail: !!o.fail, factor: 1, lossFrac: o.loss ?? .75 } }); delete p.style; return p;
}
function sign(g: Game, p: Project, ids: string[], now: number, terms: Record<string, unknown> = {}, insure: string[] = []) {
  const r = g.act(pl(ids[0]), 'offerCreate', { projectId: p.id, to: ids.slice(1), terms, insure: insure.includes(ids[0]) }, '', now); let d: any; for (const i of ids.slice(1)) d = g.act(pl(i), 'offerAccept', { offerId: r.offerId, version: 1, insure: insure.includes(i) }, '', now); return g.s.deals[d.dealId];
}
const shares = (ids: string[], v: number[]) => ({ shares: Object.fromEntries(ids.map((x, i) => [x, v[i]])) });

describe('Bendradarbiavimo ir išdavystės formulė', () => {
  const st = { a: 400, b: 400 }, sh = { a: 54, b: 46 };
  it('dviejų žaidėjų pavyzdžiai iš užduoties', () => {
    expect(Game.outcome(['a', 'b'], st, sh, [], 1200)).toEqual({ a: 648, b: 552 }); expect(Game.outcome(['a', 'b'], st, sh, ['a'], 1200)).toEqual({ a: 1600, b: -400 }); expect(Game.outcome(['a', 'b'], st, sh, ['b'], 1200)).toEqual({ a: -400, b: 1600 }); expect(Game.outcome(['a', 'b'], st, sh, ['a', 'b'], 1200)).toEqual({ a: -200, b: -200 });
  });
  it('trijų žaidėjų pavyzdžiai iš užduoties', () => {
    const s = { a: 300, b: 300, c: 300 }, w = { a: 44, b: 33, c: 23 }; const p = ['a', 'b', 'c'];
    expect(Game.outcome(p, s, w, ['a'], 1800)).toEqual({ a: 2400, b: -300, c: -300 }); expect(Game.outcome(p, s, w, ['a', 'b'], 1800)).toEqual({ a: 1050, b: 1050, c: -300 }); expect(Game.outcome(p, s, w, p, 1800)).toEqual({ a: -150, b: -150, c: -150 });
  });
  it('nepavykus projektui niekas nesukuria papildomų pinigų', () => { for (const b of [[], ['a'], ['b']] as string[][]) { const r = Game.outcome(['a', 'b'], { a: 500, b: 300 }, sh, b, -600); expect(r.a + r.b).toBe(-600); expect(r.a).toBeGreaterThanOrEqual(-500); expect(r.b).toBeGreaterThanOrEqual(-300); } });
  it('nelygios investicijos: auka praranda savo tikrąją investiciją', () => expect(Game.outcome(['a', 'b'], { a: 600, b: 200 }, sh, ['b'], 1000)).toEqual({ a: -600, b: 1600 }));
});

describe('Sandoriai', () => {
  it('pinigai rezervuojami, grąžinami ir žurnalas subalansuotas', () => {
    const { g, ids: [a, b], now } = mk(4, 2); const p = proj(g, a); const d = sign(g, p, [a, b], now, shares([a, b], [54, 46])); expect(g.cash(a)).toBe(g.cash(a)); expect(g.reserved(a)).toBe(400); const before = g.cash(a) + 400;
    g.act(TE, 'next', {}, '', now); expect(g.s.phase).toBe('decide'); g.act(pl(a), 'decide', { choice: 'c' }, '', now); g.act(pl(b), 'decide', { choice: 'c' }, '', now); expect(g.s.phase).toBe('reveal'); expect(g.cash(a)).toBe(before + 648); expect(g.reserved(a)).toBe(0); expect(d.id).toBeTruthy(); expect(g.s.players[a].rep).toBe(75); audit(g);
  });
  it('tų pačių pinigų negalima įsipareigoti du kartus, o kiti pasiūlymai atšaukiami', () => {
    const { g, ids: [a, b, c], now } = mk(4, 2); const p1 = proj(g, a), p2 = proj(g, c); const o1 = g.act(pl(a), 'offerCreate', { projectId: p1.id, to: [b] }, '', now), o2 = g.act(pl(c), 'offerCreate', { projectId: p2.id, to: [b] }, '', now);
    g.act(pl(b), 'offerAccept', { offerId: o1.offerId, version: 1 }, '', now); expect(g.s.offers[o2.offerId].status).toBe('cancelled'); expect(() => g.act(pl(b), 'offerAccept', { offerId: o2.offerId, version: 1 }, '', now)).toThrow(); expect(g.reserved(b)).toBe(400);
  });
  it('pakartotas mygtuko paspaudimas (tas pats veiksmo numeris) neveikia antrą kartą', () => { const { g, ids: [a, b], now } = mk(4, 2); g.act(pl(a), 'pay', { to: b, amount: 100 }, 'veiksmas-1', now); const c = g.cash(a); expect(g.act(pl(a), 'pay', { to: b, amount: 100 }, 'veiksmas-1', now)).toEqual({ duplicate: true }); expect(g.cash(a)).toBe(c); });
  it('negalima priimti senos sąlygų versijos', () => { const { g, ids: [a, b], now } = mk(4, 2); const o = g.act(pl(a), 'offerCreate', { projectId: proj(g, a).id, to: [b] }, '', now); g.act(pl(b), 'offerCounter', { offerId: o.offerId, version: 1, terms: shares([a, b], [40, 60]) }, '', now); expect(() => g.act(pl(a), 'offerAccept', { offerId: o.offerId, version: 1 }, '', now)).toThrow(/pasikeitė/); });
  it('neatsakius numatytasis sprendimas – bendradarbiauti', () => { const { g, ids: [a, b], now } = mk(4, 2); const d = sign(g, proj(g, a), [a, b], now); g.act(TE, 'next', {}, '', now); g.tick(now + 60_000); expect(d.result!.betrayers).toEqual([]); expect(d.auto[a]).toBe(true); });
  it('oficiali sutartis panaikina išdavystę, kainuoja 10 % ir nekeičia reputacijos', () => { const { g, ids: [a, b], now } = mk(4, 5); const c = g.cash(a), rep = g.s.players[a].rep; const d = sign(g, proj(g, a), [a, b], now, { contract: true }); expect(d.fee).toBe(120); expect(g.cash(a)).toBe(c - 460); g.act(TE, 'next', {}, '', now); expect(g.s.phase).toBe('reveal'); expect(g.cash(a)).toBe(c - 60 + 600); expect(g.s.players[a].rep).toBe(rep); });
  it('sutartis neapsaugo nuo rinkos nesėkmės', () => { const { g, ids: [a, b], now } = mk(4, 5); const d = sign(g, proj(g, a, { fail: true }), [a, b], now, { contract: true }); g.act(TE, 'next', {}, '', now); expect(d.result!.net[a]).toBe(-300); });
  it('draudimas dengia 75 % verslo nesėkmės ir niekada nesukuria pelno', () => { const { g, ids: [a, b], now } = mk(4, 5); const c = g.cash(a); const d = sign(g, proj(g, a, { fail: true }), [a, b], now, { contract: true }, [a]); g.act(TE, 'next', {}, '', now); expect(d.result!.insurance[a]).toBe(225); expect(d.result!.insurance[b]).toBeUndefined(); expect(g.cash(a)).toBeLessThan(c); audit(g); });
  it('draudimas nemoka už išdavystę – susitarę žaidėjai negali pasipelnyti iš draudimo', () => { const { g, ids: [a, b], now } = mk(4, 5); const t = g.cash(a) + g.cash(b); sign(g, proj(g, a), [a, b], now, {}, [b]); g.act(TE, 'next', {}, '', now); g.act(pl(a), 'decide', { choice: 'b' }, '', now); g.act(pl(b), 'decide', { choice: 'c' }, '', now); expect(g.cash(a) + g.cash(b)).toBe(t + 1200 - 60); });
  it('išdavikas praranda užstatą, o garantas sumoka nukentėjusiajam', () => {
    const { g, ids: [a, b, c], now } = mk(4, 5); const p = proj(g, a); const [ca, cb, cc] = [a, b, c].map(g.cash); const o = g.act(pl(a), 'offerCreate', { projectId: p.id, to: [b], terms: { deposit: 200, guarantor: { id: c, forId: a, amount: 100, fee: 30 } } }, '', now); expect(g.act(pl(b), 'offerAccept', { offerId: o.offerId, version: 1 }, '', now).signed).toBe(false); expect(g.act(pl(c), 'offerAccept', { offerId: o.offerId, version: 1 }, '', now).signed).toBe(true);
    g.act(TE, 'next', {}, '', now); g.act(pl(a), 'decide', { choice: 'b' }, '', now); g.act(pl(b), 'decide', { choice: 'c' }, '', now); expect(g.cash(a)).toBe(ca - 30 + 1600 - 200); expect(g.cash(b)).toBe(cb - 400 + 200 + 100); expect(g.cash(c)).toBe(cc + 30 - 100 + g.s.players[c].alt.amount); audit(g);
  });
  it('dvi aukos išdavikui kainuoja daugiau reputacijos', () => { const { g, ids, now } = mk(4, 2); sign(g, proj(g, ids[0], { n: 3 }), ids.slice(0, 3), now); g.act(TE, 'next', {}, '', now); ids.slice(0, 3).forEach((p, i) => g.act(pl(p), 'decide', { choice: i ? 'c' : 'b' }, '', now)); expect(g.s.players[ids[0]].rep).toBe(40); });
  it('per brangus sandoris atmetamas, būsena nepakinta', () => { const { g, ids: [a, b], now } = mk(4, 2); const s = JSON.stringify(g.s.bal); expect(() => g.act(pl(a), 'offerCreate', { projectId: proj(g, a, { invest: 9000 }).id, to: [b] }, '', now)).toThrow(/nepakanka/); expect(JSON.stringify(g.s.bal)).toBe(s); });
});

describe('Investicijos, paskolos, aukcionai', () => {
  it('kavos automatai: 600 € → 4 × 250 €, pasibaigus vertė 0, grynasis pelnas 400 €', () => {
    const { g, ids: [a] } = mk(3, 2, { mode: 'long' }); const id = 'test'; g.s.assets[id] = { id, name: 'Kavos automatai', tpl: 'kavosaut', kind: 'fixed', sector: 'maistas', risk: 'low', income: 250, upkeep: 0, term: 4, paid: 0, bought: 1, ref: 600, valueIdx: 1, quality: 1, owners: [{ id: a, pct: 100, cost: 600, received: 0 }], managerId: a, manage: 'stable', buyout: 0, exitFee: 0, lastIncome: 0, active: true, history: [] };
    expect(g.assetValue(g.s.assets[id])).toBe(540); for (let i = 0; i < 4; i++) { expect(g.s.assets[id].active).toBe(true); g.payAssets(T0); } expect(g.s.assets[id].active).toBe(false); expect(g.assetValue(g.s.assets[id])).toBe(0); expect(g.s.assets[id].owners[0].received).toBe(4 * 230);
  });
  it('ką tik nupirkta investicija neduoda greito pelno iš likutinės vertės', () => { const { g, ids: [a], now } = mk(8, 2); const l = Object.values(g.s.listings)[0]; const nw = g.nw(a); g.act(pl(a), 'invest', { listingId: l.id }, '', now); expect(g.nw(a)).toBeLessThan(nw); expect(() => g.act(pl(a), 'invest', { listingId: l.id }, '', now)).toThrow(); audit(g); });
  it('banko paskola grąžinama automatiškai, negrąžinta sumažina reputaciją', () => {
    const { g, ids: [a, b], now } = mk(4, 2); const nw = g.nw(a); g.act(pl(a), 'bankLoan', { amount: 500 }, '', now); expect(g.nw(a)).toBe(nw - 50); expect(() => g.act(pl(a), 'bankLoan', { amount: 100 }, '', now)).toThrow(); g.post('transfer', 'testas', [['c:' + a, -g.cash(a)], ['c:' + b, g.cash(a)]], now); g.s.players[a].alt.amount = 50; g.act(TE, 'next', {}, '', now); g.act(TE, 'next', {}, '', now); g.act(TE, 'next', {}, '', now); g.act(TE, 'next', {}, '', now); const l = Object.values(g.s.loans)[0]; expect(l.status).toBe('overdue'); expect(l.left).toBeGreaterThan(0); expect(g.cash(a)).toBeGreaterThanOrEqual(0); expect(g.s.players[a].rep).toBeLessThan(70); audit(g);
  });
  it('žaidėjų paskola ir įkeistas turtas', () => {
    const { g, ids: [a, b], now } = mk(8, 9, { mode: 'long' }); const l = Object.values(g.s.listings).find(z => z.round === g.s.round)!; g.act(pl(b), 'invest', { listingId: l.id }, '', now); const as = Object.values(g.s.assets)[0]; const q = g.act(pl(a), 'sideCreate', { kind: 'loan', to: b, data: { lenderId: a, principal: 900, rate: 10, dueRound: 10, collateral: as.id } }, '', now); g.act(pl(b), 'sideAccept', { id: q.id }, '', now); expect(() => g.act(pl(b), 'sellAsset', { assetId: as.id }, '', now)).toThrow();
    g.post('transfer', 't', [['c:' + b, -g.cash(b)], ['w:t', g.cash(b)]], now); g.s.players[b].alt.amount = 50; g.act(TE, 'next', {}, '', now); g.act(TE, 'next', {}, '', now); const k = Object.values(g.s.loans)[0]; expect(['defaulted', 'repaid']).toContain(k.status); audit(g);
  });
  it('aukcionas grąžina pralaimėjusių statymus', () => {
    const { g, ids: [a, b], now } = mk(8, 8, { mode: 'long' }); const u = Object.values(g.s.auctions); const o = u.find(x => x.type === 'open')!, z = u.find(x => x.type === 'sealed')!; const ca = g.cash(a), cb = g.cash(b);
    g.act(pl(a), 'bid', { auctionId: o.id, amount: 400 }, '', now); expect(() => g.act(pl(b), 'bid', { auctionId: o.id, amount: 405 }, '', now)).toThrow(); g.act(pl(b), 'bid', { auctionId: o.id, amount: 500 }, '', now); expect(g.cash(a)).toBe(ca); g.act(pl(a), 'bid', { auctionId: z.id, amount: 600 }, '', now); g.act(pl(b), 'bid', { auctionId: z.id, amount: 450 }, '', now); expect(playerView(g, b, now).auctions.find(x => x.id === z.id)!.top).toBeNull();
    g.tick(Math.max(o.endsAt, z.endsAt) + 1); expect(g.s.auctions[o.id].winnerId).toBe(b); expect(g.s.auctions[z.id].winnerId).toBe(a); expect(g.cash(b)).toBe(cb - 500); expect(g.cash(a)).toBe(ca - 600); audit(g);
  });
  it('verslo dalies pardavimas perkelia ir būsimas pajamas', () => { const { g, ids: [a, b], now } = mk(8, 10, { mode: 'long' }); g.act(pl(a), 'invest', { listingId: Object.values(g.s.listings).find(z => z.round === g.s.round)!.id }, '', now); const as = Object.values(g.s.assets)[0]; const q = g.act(pl(a), 'sideCreate', { kind: 'equity', to: b, data: { assetId: as.id, sellerId: a, pct: 25, price: 200 } }, '', now); g.act(pl(b), 'sideAccept', { id: q.id }, '', now); expect(as.owners.map(o => o.pct)).toEqual([75, 25]); audit(g); });
  it('atlyginimo derybos: vertė pasidalijama', () => { const { g, ids, now } = mk(6, 4, { mode: 'long' }); const e = ids.find(i => g.s.cards[i]?.side === 'payer')!, w = ids.find(i => g.s.cards[i]?.side === 'seller')!; const q = g.act(pl(w), 'sideCreate', { kind: 'trade', to: e, data: { fixed: 600, bonusPct: 10 } }, '', now); g.act(pl(e), 'sideAccept', { id: q.id }, '', now); g.act(TE, 'next', {}, '', now); const t = Object.values(g.s.trades)[0]; expect(t.net![e] + t.net![w]).toBe(t.actual); audit(g); });
});

describe('Eiga ir privatumas', () => {
  it('žaidėjas be sandorio gauna garantuotą alternatyvą', () => { const { g, ids: [a], now } = mk(3, 1); const c = g.cash(a); g.act(TE, 'next', {}, '', now); expect(g.cash(a)).toBe(c + g.s.players[a].alt.amount); });
  it('pristabdymas sustabdo laiką ir pasiūlymus', () => { const { g, ids: [a, b], now } = mk(4, 2); const o = g.act(pl(a), 'offerCreate', { projectId: proj(g, a).id, to: [b] }, '', now); g.act(TE, 'pause', {}, '', now + 1000); expect(g.tick(now + 1e7)).toBe(false); expect(() => g.act(pl(b), 'offerAccept', { offerId: o.offerId, version: 1 }, '', now + 2000)).toThrow(/pristabdytas/); const e = g.s.endsAt!; g.act(TE, 'resume', {}, '', now + 61_000); expect(g.s.endsAt).toBe(e + 60_000); expect(g.act(pl(b), 'offerAccept', { offerId: o.offerId, version: 1 }, '', now + 62_000).signed).toBe(true); });
  it('nelyginiam skaičiui nuo pirmo raundo yra trijų žmonių projektų', () => { for (const n of [7, 15, 25]) { const { g } = mk(n, 1); expect(Object.values(g.s.projects).filter(p => p.n === 3).length).toBeGreaterThan(0); } });
  it('likusių žaidėjų grupavimas neapleidžia nė vieno', () => { const { g, ids, now } = mk(7, 1); g.act(TE, 'autoGroup', {}, '', now); const inG = new Set(Object.values(g.s.offers).flatMap(o => o.parties)); expect(ids.every(i => inG.has(i))).toBe(true); });
  it('slapti duomenys nepatenka į kitų žaidėjų ir projektoriaus rodinius', () => {
    const { g, ids: [a, b], now } = mk(4, 5); const p = proj(g, a); sign(g, p, [a, b], now); g.act(TE, 'next', {}, '', now); g.act(pl(a), 'decide', { choice: 'b' }, '', now); g.s.players[a].alt.text = 'SLAPTA_ALTERNATYVA'; const vb = JSON.stringify(playerView(g, b, now)), pr = JSON.stringify(projectorView(g, now));
    for (const v of [vb, pr]) { expect(v).not.toContain('SLAPTA_ALTERNATYVA'); expect(v).not.toContain('Slapta Pavardė'); expect(v).not.toContain('"truth"'); expect(v).not.toContain('"factor"'); expect(v).not.toContain('lossFrac'); expect(v).not.toContain('"schedule"'); }
    const d = playerView(g, b, now).deals[0]; expect(d.result).toBeNull(); expect(d.myChoice).toBeNull(); expect(d.locked).toBe(1); expect(vb).not.toContain('"b"'); expect(playerView(g, b, now).projects.find(x => x.id === p.id)?.hint ?? null).toBeNull(); expect(playerView(g, b, now).players[0]).not.toHaveProperty('missionId'); expect(JSON.stringify(teacherView(g, now).deals[0].betrayers)).toBe('null');
  });
  it('birža neparduoda viešos informacijos', () => { const { g, ids: [a, b], now } = mk(4, 5); g.act(pl(b), 'revealRole', {}, '', now); expect(() => g.act(pl(a), 'infoBuy', { type: 'role', target: b }, '', now)).toThrow(/jau matomas/); });
  it('eksportas apsaugotas nuo formulių įterpimo', () => { const { g, ids: [a], now } = mk(3, 1); g.act(TE, 'rename', { id: a, alias: '=1+1' }, '', now); expect(exportCsv(g)).toContain(`"'=1+1"`); });
  it('turinio apimtis', () => { expect(PROJECTS.length).toBeGreaterThanOrEqual(50); expect(new Set(PROJECTS.map(p => p.id)).size).toBe(PROJECTS.length); expect(EVENTS.length).toBeGreaterThanOrEqual(25); expect(MISSIONS.length).toBeGreaterThanOrEqual(30); expect(TIPS.length).toBeGreaterThanOrEqual(80); expect(new Set(TIPS.map(t => t.title)).size).toBe(TIPS.length); });
  it('kiekvienas raundas turi 4–8 patarimus', () => { for (const m of ['short', 'long'] as const) for (let r = 1; r <= THEMES[m].length; r++) { const { g } = mk(4, r, { mode: m }); const n = g.tipDeck().length; expect(n).toBeGreaterThanOrEqual(4); expect(n).toBeLessThanOrEqual(8); } });
  it('trukmė: 45 ir 90 minučių', () => { for (const [m, min, lobby] of [['short', 45, 3], ['long', 90, 5]] as const) { const { settings: s } = Game.create({ id: 'q', pin: '1', seed: 1, now: 0, settings: { mode: m } }).s; const t = lobby * 60 + s.tutorialSec + s.roundSec.reduce((a, b) => a + b, 0) + (s.midBreakAfter ? s.midBreakSec : 0) + s.finalSec + s.reflectionSec; expect(t / 60).toBe(min); } });
});
