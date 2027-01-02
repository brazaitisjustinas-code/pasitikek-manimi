import type { Game } from './engine.ts';
import type { Asset, Deal, GameState, Loan, Offer, Player, Project } from './types.ts';
import { EVENT } from './content/events.ts';
import { PROJECT, STYLES } from './content/projects.ts';
import { INVEST, LOT } from './content/investments.ts';
import { MISSION } from './content/missions.ts';
import { INFO } from './content/info.ts';
import { TIPS, TOPICS, theme } from './content/tips.ts';
import { classStats, negProfile } from './final.ts';
import { SCENARIO } from './content/scenarios.ts';
import { LIVEQ, MINIQ, MINI_PAY } from './content/live.ts';
import { ROLE } from './content/roles.ts';
import { guide, alerts } from './content/teacher.ts';
import { cityView } from './city.ts';
import { MECH_NAME, UNLOCK } from './config.ts';
import { eur, kiek, median, r10, split, sum } from './util.ts';
import type { Mech } from './types.ts';

const band = (r: number) => (r >= 75 ? 'Aukšta' : r >= 50 ? 'Vidutinė' : 'Žema');
export function repView(g: Game, p: Player, own = false): { value: number | null; band: string } {
  const e = g.evs(); if (own || e.some(x => x.showRep)) return { value: p.rep, band: band(p.rep) }; if (e.some(x => x.hideRep)) return { value: null, band: 'Nerodoma' }; return g.s.settings.reputation === 'public' ? { value: p.rep, band: band(p.rep) } : { value: null, band: band(p.rep) };
}
export function base(g: Game, now: number) {
  const s = g.s; const th = s.round ? theme(s.settings.mode, s.round) : null;
  return {
    id: s.id, demo: s.demo, phase: s.phase, round: s.round, mode: s.settings.mode, now, endsAt: s.endsAt, pausedAt: s.pausedAt, phaseStart: s.phaseStart, theme: th,
    events: s.events.filter(e => e.from <= s.round && e.to >= s.round).map(e => ({ id: e.id, title: EVENT[e.id].title, text: EVENT[e.id].text, tone: EVENT[e.id].tone, lines: g.eventLines(EVENT[e.id]), left: e.to - s.round + 1, fresh: e.from === s.round })),
    news: s.news.slice(-8).reverse(), mech: Object.fromEntries((Object.keys(UNLOCK.short) as Mech[]).map(m => [m, g.on(m)])) as Record<Mech, boolean>,
    opens: Object.fromEntries((Object.keys(UNLOCK.short) as Mech[]).filter(m => s.settings.mech[m] && !g.on(m) && UNLOCK[s.settings.mode][m] <= s.settings.rounds).map(m => [m, UNLOCK[s.settings.mode][m]])) as Partial<Record<Mech, number>>,
    unlocks: (Object.keys(UNLOCK.short) as Mech[]).filter(m => s.settings.mech[m] && UNLOCK[s.settings.mode][m] === s.round).map(m => MECH_NAME[m]),
  };
}
function directory(g: Game) {
  const s = g.s; return g.active.map(p => { const deal = g.hasPrimary(p.id); return { id: p.id, alias: p.alias, avatar: p.avatar, role: p.roleShown ? p.role : null, rep: repView(g, p), busy: deal, full: deal && g.dealCount(p.id) > 1, alt: !deal && p.altAccepted, looking: p.wantMatch, connected: p.connected, group: s.groups[p.id] ?? null, card: s.cards[p.id]?.side ?? null, low: repView(g, p).value !== null ? p.rep < 50 : false }; });
}
export type DirEntry = ReturnType<typeof directory>[0];
const fill = (t: string, m: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_x, k) => m[k] ?? '');
/** Situacijos vaizdas. Savininkas mato tik savo, partneris tik savo slaptą informaciją. */
function scView(g: Game, p: Project, pid: string | null) {
  const c = p.sc; if (!c) return null; const d = SCENARIO[c.type], own = p.ownerId === pid; const m = { max: eur(c.max?.[0] ?? 0), need: eur(c.need?.amount ?? 0), bonus: eur(c.need?.bonus ?? 0), roles: (c.roles ?? []).map(r => ROLE[r].name).join(', ').replace(/, ([^,]*)$/, ' arba $1'), secret: c.secret?.[own ? 0 : 1] ?? '', est: eur(c.est?.[own ? 0 : 1] ?? 0) };
  return { type: c.type, name: d.name, rule: fill(d.rule, m), brief: fill(d.vars[c.v % d.vars.length][own ? 0 : 1], m).trim(), after: d.after, open: !!d.open, fits: !!pid && !!c.roles?.includes(g.s.players[pid].role), need: own ? c.need ?? null : null, ranges: Array.from({ length: p.n }, (_, i) => g.stakeRange(p, i)) };
}
const projView = (g: Game, p: Project, pid: string | null) => {
  const t = PROJECT[p.tpl]; const own = p.ownerId === pid;
  return { id: p.id, tpl: p.tpl, title: t.title, sector: t.sector, icon: t.icon, desc: t.desc, concept: t.concept, trait: t.trait ?? null, idea: !!t.idea, ownerId: p.ownerId, round: p.round, n: p.n, risk: p.risk, kind: p.kind, invest: p.invest, profit: p.profit, income: p.income, term: p.term, minRep: p.minRep, style: p.style ? { id: p.style, ...STYLES[p.style] } : null, used: p.used, discounted: !!p.discounted, extra: p.extra ?? null, sc: scView(g, p, pid), only: p.only ?? null, defStakes: g.on('shares') && p.sc ? p.sc.stakes : null, defShares: g.on('shares') && p.sc ? p.sc.shares : null, defPay: g.on('shares') && p.sc?.pay ? p.sc.pay : null, group: p.choiceGroup ?? null, hint: own ? { good: p.hint.good, text: p.hint.text } : null,
    mult: Math.round(g.sectorMult(t.sector, t.trait === 'sezonas') * 100) / 100, fee: g.contractFee(p, []), feeLow: Math.round(g.contractFee(p, []) * 1.5), insPct: p.risk === 'low' || p.kind === 'recurring' ? 0 : .15 * g.ev('insurance') };
};
export type ProjView = ReturnType<typeof projView>;
const offerView = (g: Game, o: Offer, pid: string) => ({ id: o.id, project: projView(g, g.s.projects[o.projectId], pid), fromId: o.fromId, parties: o.parties, terms: o.terms, version: o.version, lastBy: o.lastBy, accepted: Object.keys(o.accepted), status: o.status, expiresAt: o.expiresAt, asks: o.asks, lawyer: !!o.lawyerId, auto: !!o.auto, second: o.status === 'open' && g.isSecond(o.parties), note: o.closeNote ?? '', closedBy: o.closedBy ?? null, prev: o.prev ?? null, counters: o.counters, isGuarantor: o.terms.guarantor?.id === pid && !o.parties.includes(pid), myInsure: !!o.insure[pid], cost: o.parties.includes(pid) ? g.costs(o, pid, false) : null, fee: o.terms.contract ? g.contractFee(g.s.projects[o.projectId], o.parties, o.lawyerId) : 0 });
export type OfferView = ReturnType<typeof offerView>;
const dealView = (g: Game, d: Deal, pid: string) => ({ id: d.id, round: d.round, project: projView(g, g.s.projects[d.projectId], pid), parties: d.parties, terms: d.terms, insured: d.insured.includes(pid), fee: d.feeShare[pid] ?? 0, status: d.status, myChoice: d.choices[pid] ?? null, locked: Object.keys(d.choices).length, mults: d.mults ?? [], paid: { ins: d.prem?.[pid] ?? 0, broker: d.terms.broker ? split(d.terms.broker.amount, d.parties.map(() => 1))[d.parties.indexOf(pid)] : 0, gfee: d.terms.guarantor?.forId === pid ? d.terms.guarantor.fee : 0, pay: d.terms.pay?.to === pid ? d.terms.pay.amount : d.terms.pay?.from === pid ? -d.terms.pay.amount : 0 }, needBonus: g.s.projects[d.projectId].ownerId === pid ? d.needBonus ?? 0 : 0, result: d.result ? { ...d.result, choices: d.choices, auto: d.auto } : null, compensated: d.compensated ?? [], alt: d.alts[pid] ?? 0 });
export type DealView = ReturnType<typeof dealView>;
/** Kiek sandoris iš tikrųjų pakeitė žaidėjo pinigus. Testai tikrina, kad ši suma sutampa su žurnalu. */
export const dealTotal = (d: DealView, me: string) => { const r = d.result!; return r.net[me] + (r.insurance[me] ?? 0) + (r.deposit[me] ?? 0) - d.fee - d.paid.ins - d.paid.broker - d.paid.gfee + d.paid.pay + d.needBonus; };
const assetView = (g: Game, a: Asset, pid: string) => {
  const o = a.owners.find(x => x.id === pid)!; const tpl = INVEST[a.tpl] ?? LOT[a.tpl]; const avg = a.history.length ? sum(a.history) / a.history.length : a.income; const my = Math.round(avg * o.pct / 100); const value = Math.round(g.assetValue(a) * o.pct / 100);
  return { id: a.id, name: a.name, icon: tpl?.icon ?? PROJECT[a.tpl]?.icon ?? 'Store', kind: a.kind, sector: a.sector, risk: a.risk, pct: o.pct, cost: o.cost, received: o.received, income: my, planned: Math.round(a.income * o.pct / 100), last: Math.round(a.lastIncome * o.pct / 100), history: a.history.map(h => Math.round(h * o.pct / 100)), left: a.term ? a.term - a.paid : null, term: a.term, value, sell: g.sellPrice(a, o.pct), payback: my > 0 ? Math.ceil(o.cost / my) : null, roi: o.cost ? Math.round((o.received + value - o.cost) / o.cost * 100) : null, manage: a.manage, isManager: a.managerId === pid, owners: a.owners.map(x => ({ id: x.id, pct: x.pct })), buyout: a.buyout, exitFee: a.exitFee, bought: a.bought, active: a.active };
};
export type AssetView = ReturnType<typeof assetView>;
const loanView = (g: Game, l: Loan) => ({ id: l.id, lenderId: l.lenderId, borrowerId: l.borrowerId, principal: l.principal, rate: l.rate, left: l.left, due: l.due, dueRound: l.dueRound, status: l.status, collateral: l.collateral ? g.s.assets[l.collateral]?.name ?? null : null });
/** Klasei rodoma tik dešimt pirmųjų: apatinės vietos viešai neskelbiamos, savo vietą kiekvienas mato pats. */
function board(g: Game, pid: string | null, C = new Shared()) {
  const s = g.s, r = C.get('rank', () => g.ranking()); const fin = s.phase === 'final' || s.phase === 'reflection'; const mode = s.hideBoard ? 'hidden' : fin ? 'public' : s.settings.leaderboard;
  return { mode, rank: pid ? r.indexOf(pid) + 1 : null, of: r.length, rows: mode === 'hidden' || s.round < 1 ? [] : r.slice(0, mode === 'partial' ? 3 : 10).map((id, i) => ({ id, place: i + 1, nw: C.get('nw' + id, () => g.nw(id)) })) };
}
/** Vieno siuntimo metu visiems žaidėjams bendros dalys apskaičiuojamos tik kartą. */
export class Shared { private m = new Map<string, unknown>(); get<T>(k: string, f: () => T): T { if (!this.m.has(k)) this.m.set(k, f()); return this.m.get(k) as T; } }
type TxRow = { id: number; round: number; kind: GameState['ledger'][0]['kind']; memo: string; cash: number; reserved: number };
/** Žurnalas tik pildomas, todėl indeksas papildomas naujais įrašais, o ne skaičiuojamas iš naujo. */
const txCache = new WeakMap<object, { n: number; m: Record<string, TxRow[]> }>();
function txIndex(g: Game) { const L = g.s.ledger; let c = txCache.get(L); if (!c || c.n > L.length) txCache.set(L, c = { n: 0, m: {} }); const m = c.m; for (; c.n < L.length; c.n++) { const t = L[c.n]; const seen: Record<string, TxRow> = {}; for (const e of t.p) { const a = e.a[0]; if ((a !== 'c' && a !== 'r') || e.a[1] !== ':') continue; const id = e.a.slice(2); let r = seen[id]; if (!r) { r = seen[id] = { id: t.id, round: t.round, kind: t.kind, memo: t.memo, cash: 0, reserved: 0 }; (m[id] ??= []).push(r); } if (a === 'c') r.cash += e.d; else r.reserved += e.d; } } return m; }
export function playerView(g: Game, pid: string, now: number, C = new Shared()) {
  const s = g.s, p = s.players[pid]; const b = g.breakdown(pid); const mine = Object.values(s.offers).filter(o => o.round === s.round && (g.signers(o).includes(pid))); const ids = new Set(mine.map(o => o.projectId)); const m = MISSION[p.missionId]; const fin = s.phase === 'final' || s.phase === 'reflection';
  return {
    kind: 'player' as const, ...C.get('base', () => base(g, now)), settings: { offerTtlSec: s.settings.offerTtlSec, decideSec: s.settings.decideSec, startCash: s.settings.startCash }, pin: s.pin,
    me: { id: p.id, alias: p.alias, avatar: p.avatar, role: p.role, roleShown: p.roleShown, uses: p.uses, ready: p.ready, tutorialDone: p.tutorialDone, rep: p.rep, alt: p.alt, altAccepted: p.altAccepted, wantMatch: p.wantMatch, invested: p.investedRound === s.round, freeInfo: p.freeInfo, shield: p.shieldRound === s.round, primary: g.hasPrimary(pid), lone: s.phase === 'negotiate' && C.get('lone', () => g.lone()) === pid, stats: p.stats, nwHistory: p.nwHistory, mission: m ? { title: m.title, text: m.text, reward: m.reward, done: p.missionDone, prog: m.prog(p, g.mctx(pid)) } : null },
    money: b, players: C.get('dir', () => directory(g)), projects: Object.values(s.projects).filter(x => x.round === s.round && (x.ownerId === pid || ids.has(x.id) || (x.sc && SCENARIO[x.sc.type].open && !x.used))).map(x => projView(g, x, pid)), offers: mine.map(o => offerView(g, o, pid)),
    deals: Object.values(s.deals).filter(d => d.parties.includes(pid)).sort((a, z) => z.round - a.round).map(d => dealView(g, d, pid)), guarantees: Object.values(s.deals).filter(d => d.terms.guarantor?.id === pid).map(d => ({ id: d.id, round: d.round, amount: d.terms.guarantor!.amount, forId: d.terms.guarantor!.forId, active: d.status === 'active' })),
    listings: Object.values(s.listings).filter(l => l.round === s.round).map(l => { const t = INVEST[l.tpl]; return { id: l.id, title: t.title, icon: t.icon, sector: t.sector, kind: t.kind, risk: l.risk, cost: l.cost, income: l.income, term: l.term, stock: l.stock, initial: l.initial, desc: t.desc, liq: t.liq, payback: l.income ? Math.ceil(l.cost / l.income) : null, mult: Math.round(g.sectorMult(t.sector) * 100) / 100 }; }),
    live: liveView(g, pid), mini: miniView(p, s.round), reflect: s.phase === 'reflection' ? reflectView(g, pid) : null, profile: fin ? negProfile(g, pid) : null,
    assets: Object.values(s.assets).filter(a => a.owners.some(o => o.id === pid)).map(a => assetView(g, a, pid)), businesses: C.get('biz', () => Object.values(s.assets).filter(a => a.active).map(a => ({ id: a.id, name: a.name, sector: a.sector, kind: a.kind, left: a.term ? a.term - a.paid : null, hasHistory: a.history.length > 0, owners: a.owners.filter(o => o.id !== 'bank').map(o => ({ id: o.id, pct: o.pct })) }))),
    loans: Object.values(s.loans).filter(l => l.lenderId === pid || l.borrowerId === pid).map(l => loanView(g, l)), bankRate: Math.round(10 * g.ev('bankRate')),
    auctions: Object.values(s.auctions).filter(a => a.round === s.round).map(a => { const top = a.bids.at(-1), t = LOT[a.tpl]; const my = a.bids.filter(x => x.id === pid).at(-1)?.amount ?? 0; return { id: a.id, type: a.type, name: a.name, icon: t.icon, desc: t.desc, sector: a.sector, kind: a.kind, risk: a.risk, income: a.income, term: a.term, start: a.start, endsAt: a.endsAt, done: a.done, count: a.type === 'open' ? a.bids.length : a.bids.length, top: a.type === 'open' && top ? { id: top.id, amount: top.amount } : null, mine: my, winnerId: a.done ? a.winnerId ?? null : null, price: a.done ? a.price ?? null : null }; }),
    sides: Object.values(s.sides).filter(o => o.round === s.round && (o.fromId === pid || o.toId === pid)).map(o => ({ id: o.id, kind: o.kind, fromId: o.fromId, toId: o.toId, status: o.status, expiresAt: o.expiresAt, counters: o.counters, data: o.data, label: o.data.assetId ? s.assets[o.data.assetId]?.name ?? '' : o.data.docId ? s.docs[o.data.docId].title : o.data.collateral ? s.assets[o.data.collateral]?.name ?? '' : '' })),
    docs: p.docs.map(d => { const { key: _k, ...z } = s.docs[d]; return z; }).reverse(), infoPrices: Object.fromEntries(INFO.map(i => [i.id, r10(i.price * g.ev('infoPrice'))])), card: s.cards[pid] ?? null, trade: Object.values(s.trades).filter(t => t.round === s.round && (t.payerId === pid || t.sellerId === pid)).map(t => ({ id: t.id, kind: t.kind, payerId: t.payerId, sellerId: t.sellerId, fixed: t.fixed, bonusPct: t.bonusPct, net: t.net?.[pid] ?? null }))[0] ?? null,
    notes: (s.notes[pid] ?? []).slice(-25), tx: (C.get('tx', () => txIndex(g))[pid] ?? []).slice(-100).reverse(), repLog: s.repLog.filter(r => r.id === pid).slice(-20).reverse(),
    pastDeals: C.get('past', () => Object.values(s.deals).filter(d => d.result).map(d => ({ id: d.id, round: d.round, title: PROJECT[s.projects[d.projectId].tpl].title, parties: d.parties }))), board: board(g, pid, C), results: s.phase === 'reveal' ? C.get('rs', () => publicStats(g)) : null, final: fin ? myFinal(g, pid) : null,
  };
}
/** Klausimas klasei: kiti mato tik balsų sumas, pats žaidėjas – ir savo atsakymą. Kol mokytojas neleido rodyti rezultatų, sumas gauna tik mokytojo skydas. */
export function liveView(g: Game, pid: string | null, teacher = false) {
  const l = g.s.live; if (!l) return null; const q = LIVEQ[l.id]; const votes = Object.values(l.votes); const ans = l.show ? g.liveAnswer(q) : null;
  return { id: q.id, kind: q.kind, title: q.title, q: q.q, opts: q.opts, open: l.open, show: l.show, endsAt: l.endsAt, count: votes.length, of: g.active.filter(p => p.connected).length, mine: pid ? l.votes[pid] ?? null : null, tally: l.show || (teacher && q.kind !== 'goal') ? q.opts.map((_, i) => votes.filter(v => v === i).length) : null, after: l.show ? q.after : '', answer: ans, goal: q.kind === 'goal' ? { now: l.done ? q.target!(g.active.length) : Math.max(0, Math.min(q.target!(g.active.length), g.liveMetric(q.metric!) - l.from)), of: q.target!(g.active.length), done: !!l.done } : null };
}
export type LiveView = NonNullable<ReturnType<typeof liveView>>;
function miniView(p: Player, round: number) { const m = p.mini; if (!m || m.round !== round) return null; const q = MINIQ[m.id], n = q.opts.length; return { q: q.q, opts: q.opts.map((_, i) => q.opts[(i + m.rot) % n]), answer: m.answer ?? null, right: m.right ?? null, why: m.answer === undefined ? '' : q.why, correct: m.answer === undefined ? null : (q.ok - m.rot % n + n) % n, pay: MINI_PAY }; }
export function reflectView(g: Game, pid: string | null) {
  const r = g.s.reflect ?? { idx: 0, show: false, votes: {} as Record<string, number> }; const l = g.final().questions, q = l[r.idx]; const v = Object.values(r.votes);
  return { idx: r.idx, of: l.length, q: q.q, opts: q.opts, show: r.show, count: v.length, mine: pid ? r.votes[pid] ?? null : null, tally: r.show ? q.opts.map((_, i) => v.filter(x => x === i).length) : null, answer: r.show ? { ok: q.ok, data: q.data, bars: q.bars, note: q.note, ask: q.ask } : null };
}
export type PlayerView = ReturnType<typeof playerView>;
function myFinal(g: Game, pid: string) { const { questions: _q, ...f } = g.final(); return { ...f, achievements: f.achievements[pid] ?? [], nw: g.s.finalNw?.[pid] ?? null }; }

export function roundStats(g: Game) {
  const s = g.s, ds = Object.values(s.deals).filter(d => d.round === s.round && d.result); const verbal = ds.filter(d => !d.terms.contract), ch = verbal.flatMap(d => d.parties.map(p => !d.result!.betrayers.includes(p)));
  return { deals: ds.length, contracts: ds.length - verbal.length, coop: ch.length ? Math.round(ch.filter(Boolean).length / ch.length * 100) : null, broken: ds.filter(d => d.result!.betrayers.length).length, failed: ds.filter(d => d.result!.failed && s.projects[d.projectId].kind === 'once').length, created: sum(ds.filter(d => s.projects[d.projectId].kind === 'once').map(d => d.result!.total)), businesses: ds.filter(d => d.result!.assetId).length, invest: Object.values(s.assets).filter(a => a.bought === s.round).length, alt: g.active.filter(p => !g.hasPrimary(p.id)).length, kept: verbal.filter(d => !d.result!.betrayers.length).length, one: verbal.filter(d => d.result!.betrayers.length && d.result!.betrayers.length < d.parties.length).length, both: verbal.filter(d => d.result!.betrayers.length === d.parties.length).length, moved: sum(ds.filter(d => d.result!.betrayers.length).flatMap(d => d.parties.filter(p => !d.result!.betrayers.includes(p) && d.result!.net[p] < 0).map(p => -d.result!.net[p]))), passive: sum(Object.values(s.assets).filter(a => a.active && a.bought < s.round).map(a => a.lastIncome)) };
}
/** Klasės pajamos iš verslų skelbiamos tik tada, kai verslų turi bent trys žmonės. Kitaip iš sumos būtų aišku, kiek uždirbo konkretus žaidėjas. */
const manyOwners = (g: Game) => new Set(Object.values(g.s.assets).filter(a => a.active).flatMap(a => a.owners.map(o => o.id))).size > 2;
/** Klasei rodomi rezultatai. Jei žodinių susitarimų vos vienas ar du, iš sumų būtų aišku, kas sulaužė pažadą, todėl jų nerodome. */
export function publicStats(g: Game) { const q = roundStats(g), r0 = { ...q, created: q.deals < 3 ? null : q.created }; const r = manyOwners(g) ? r0 : { ...r0, passive: 0 }; const n = r.kept + r.one + r.both; return n > 0 && n < 3 ? { ...r, coop: null, broken: 0, kept: 0, one: 0, both: 0, moved: 0, few: true } : { ...r, few: false }; }
/** Anoniminis pavyzdys iš vykstančio žaidimo – be vardų ir be būsimų sprendimų. */
function liveExample(g: Game): string[] {
  const s = g.s, all = Object.values(s.deals); const d = all.filter(x => x.status === 'settled').at(-1) ?? all.at(-1); if (!d) return ['Kol kas niekas nesusitarė.', 'Pirmas sandoris dar laukia.']; const p = s.projects[d.projectId], sh = Object.values(d.terms.shares).sort((a, b) => b - a).join(' : ');
  const l = [`${d.parties.length === 2 ? 'Du' : 'Trys'} partneriai kartu įdėjo ${eur(p.invest * p.n)}.`, `Pelną dalijasi ${sh}.`, d.terms.contract ? `Už oficialią sutartį sumokėjo ${eur(d.fee)}.` : 'Susitarė tik žodžiu.'];
  if (d.result && !(d.result.betrayers.length && all.filter(x => x.round === d.round && !x.terms.contract).length < 3)) l.push(d.result.betrayers.length ? `Žodžio laikėsi ne visi. Kartu ${d.result.total >= 0 ? 'uždirbta' : 'prarasta'} ${eur(Math.abs(d.result.total))}.` : p.kind === 'recurring' ? 'Atidarė verslą, kuris mokės kas raundą.' : d.result.failed ? 'Žodžio laikėsi, bet projektas nepavyko.' : `Visi laikėsi žodžio ir kartu uždirbo ${eur(d.result.total)}.`); return l;
}
export function projectorView(g: Game, now: number) {
  const s = g.s, act = g.active; const tip = TIPS.find(t => t.id === g.currentTip())!; const deck = g.tipDeck(); const signed = Object.values(s.deals).filter(d => d.round === s.round).length + Object.values(s.trades).filter(t => t.round === s.round).length; const fin = s.phase === 'final' || s.phase === 'reflection'; const f = fin ? g.final() : null;
  return {
    kind: 'projector' as const, ...base(g, now), pin: s.pin, count: act.length, lobby: s.phase === 'lobby' || s.phase === 'tutorial' ? act.map(p => ({ id: p.id, alias: p.alias, avatar: p.avatar, ready: p.ready })) : [], tip, tipNo: s.tips.queue.length ? null : (((s.tips.idx % deck.length) + deck.length) % deck.length) + 1, tipOf: deck.length, tipMode: s.tips.mode, topicName: TOPICS[tip.topic], live: s.tips.mode === 'live' ? liveExample(g) : null,
    stats: { signed, looking: act.filter(p => !g.hasPrimary(p.id) && !p.altAccepted).length, decided: s.phase === 'decide' ? { done: sum(Object.values(s.deals).filter(d => d.round === s.round && !d.terms.contract).map(d => Object.keys(d.choices).length)), of: sum(Object.values(s.deals).filter(d => d.round === s.round && !d.terms.contract).map(d => d.parties.length)) } : null },
    auctions: Object.values(s.auctions).filter(a => a.round === s.round).map(a => ({ id: a.id, name: a.name, type: a.type, top: a.type === 'open' ? a.bids.at(-1)?.amount ?? null : null, count: a.bids.length, endsAt: a.endsAt, done: a.done, price: a.done ? a.price ?? null : null, start: a.start })), groups: Object.keys(s.groups).length ? Object.values(act.reduce((m, p) => { (m[s.groups[p.id] ?? p.id] ??= []).push(p.alias); return m; }, {} as Record<string, string[]>)) : [],
    results: s.phase === 'reveal' ? publicStats(g) : null, people: Object.fromEntries(act.map(p => [p.id, { alias: p.alias, avatar: p.avatar }])), board: board(g, null), final: f ? { rank: f.rank.map(id => ({ id, nw: g.nw(id) })), awards: f.awards, stats: { created: f.stats.created, passive: manyOwners(g) ? f.stats.passive : 0, coopRate: f.stats.coopRate } } : null, reflect: s.phase === 'reflection' ? reflectView(g, null) : null, ask: liveView(g, null), city: cityView(g), fresh: s.news.filter(n => n.round === s.round).length, classNow: s.round > 0 ? { coopRate: Object.values(s.deals).filter(d => d.result && !d.terms.contract).length > 2 ? classStats(g).coopRate : null } : null,
  };
}
export type ProjectorView = ReturnType<typeof projectorView>;

export function teacherView(g: Game, now: number) {
  const s = g.s, rank = g.ranking(); const fin = s.phase === 'final' || s.phase === 'reflection'; const tip = TIPS.find(t => t.id === g.currentTip())!;
  return {
    kind: 'teacher' as const, ...base(g, now), pin: s.pin, settings: s.settings, rounds: s.settings.rounds, realEnd: s.realEnd, lessonLeft: g.lessonLeft(now), behind: g.behind(now), ask: liveView(g, null, true), liveUsed: s.liveUsed ?? [], guide: guide(g), alerts: alerts(g, now), reflect: s.phase === 'reflection' ? reflectView(g, null) : null, questions: fin ? g.final().questions.map(q => q.q) : [], tips: { ...s.tips, current: tip, deck: g.tipDeck().map(i => TIPS.find(t => t.id === i)!.title) }, hideBoard: s.hideBoard, next: s.schedule[s.round + 1] ?? null, schedule: s.schedule, stats: s.round ? classStats(g) : null, results: s.phase === 'reveal' ? roundStats(g) : null,
    players: g.active.map(p => { const b = g.breakdown(p.id), d = g.myDeal(p.id); const t = Object.values(s.trades).find(x => x.round === s.round && (x.payerId === p.id || x.sellerId === p.id)); return { id: p.id, alias: p.alias, realName: p.realName, avatar: p.avatar, role: p.role, rep: p.rep, money: b, place: rank.indexOf(p.id) + 1, connected: p.connected, bot: p.bot ?? null, ready: p.ready, tutorialDone: p.tutorialDone, alt: p.alt.amount, altAccepted: p.altAccepted, looking: p.wantMatch, state: d ? 'deal' : t ? 'trade' : p.altAccepted ? 'alt' : 'free', partners: d ? d.parties.filter(x => x !== p.id).map(x => s.players[x].alias) : [], open: Object.values(s.offers).filter(o => o.status === 'open' && o.parties.includes(p.id)).length, mission: MISSION[p.missionId]?.title ?? '', missionDone: p.missionDone, uses: p.uses, coop: p.stats.coop, betray: p.stats.betray + p.stats.mutualBetray, decided: s.phase === 'decide' && d && !d.terms.contract ? !!d.choices[p.id] : null, tried: Object.values(s.offers).some(o => o.round === s.round && (o.fromId === p.id || o.accepted[p.id])) }; }),
    deals: Object.values(s.deals).sort((a, b) => b.signedAt - a.signedAt).slice(0, 60).map(d => ({ id: d.id, round: d.round, title: PROJECT[s.projects[d.projectId].tpl].title, parties: d.parties.map(p => s.players[p].alias), shares: d.parties.map(p => d.terms.shares[p]), contract: d.terms.contract, status: d.status, betrayers: d.result ? d.result.betrayers.map(p => s.players[p].alias) : null, total: d.result?.total ?? null, business: !!d.result?.assetId, failed: d.result?.failed ?? false })),
    tx: s.ledger.slice(-120).reverse().map(t => ({ id: t.id, round: t.round, kind: t.kind, memo: t.memo, who: [...new Set(t.p.filter(e => e.a[0] === 'c' || e.a[0] === 'r').map(e => s.players[e.a.slice(2)]?.alias))].join(', '), amount: Math.max(...t.p.map(e => e.d)) })), final: fin ? g.final() : null,
  };
}
export type TeacherView = ReturnType<typeof teacherView>;
/** Rezultatų eksportas CSV formatu (kabliataškiai – lietuviškam „Excel“). */
export function exportCsv(g: Game): string {
  const q = (v: unknown) => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t) && typeof v !== 'number') t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }; const f = g.final(); const rows: unknown[][] = [['Vieta', 'Žaidimo vardas', 'Mokinio vardas', 'Vaidmuo', 'Turto vertė, €', 'Pinigai, €', 'Verslų vertė, €', 'Paskolinta kitiems, €', 'Skolos, €', 'Premija už misiją, €', 'Reputacija', 'Sandoriai', 'Laikytasi žodžio', 'Sulaužyta pažadų', 'Pajamos iš verslų, €', 'Įvertinimai']];
  f.rank.forEach((id, i) => { const p = g.s.players[id], n = f.nw[id]; const b = g.breakdown(id); rows.push([i + 1, p.alias, p.realName, p.role, b.total, n?.cash ?? b.cash, b.assets, b.receivable, b.debt, n?.mission ?? 0, p.rep, p.stats.dealsDone, p.stats.coop, p.stats.betray + p.stats.mutualBetray, p.stats.passive, f.awards.filter(a => a.playerId === id).map(a => a.title).join(', ')]); });
  const st = f.stats; rows.push([], ['Klasės rodikliai'], ['Klasė kartu uždirbo, €', st.created], ['Pajamos iš verslų, €', st.passive], ['Laikyti pažadai, %', st.coopRate], ['Pavykę sandoriai', st.success], ['Nepavykę arba sulaužyti sandoriai', st.failed], ['Išleista sutartims, €', st.contractCost], ['Išleista draudimui, €', st.insuranceCost], ['Prarasta dėl nepavykusių projektų, €', st.marketLoss], ['Paimta sulaužius pažadą, €', st.transferred], ['Neuždirbta, kai pažadą sulaužė abu, €', st.destroyed]); return '\ufeff' + rows.map(r => r.map(q).join(';')).join('\r\n');
}
