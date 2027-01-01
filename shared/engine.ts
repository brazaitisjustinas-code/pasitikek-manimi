import { GameError, type Actor, type Asset, type Auction, type Deal, type GameState, type Loan, type Listing, type Mech, type Offer, type Player, type Project, type Risk, type RoleId, type Settings, type SideOffer, type Terms, type Tx, type TxKind } from './types.ts';
import { BAL, ALIASES, UNLOCK, cleanAvatar, defaultSettings, emptyStats, randomAvatar } from './config.ts';
import { PROJECT, PROJECTS, RISK, HINTS, STYLES, SECTOR, type ProjectTpl } from './content/projects.ts';
import { INVEST, INVESTMENTS, LOT, LOTS, type InvTpl } from './content/investments.ts';
import { ROLES, ROLE, ALT_JOBS } from './content/roles.ts';
import { EVENT, EVENTS, type EventDef } from './content/events.ts';
import { MISSION, MISSIONS, type MCtx } from './content/missions.ts';
import { INFOD } from './content/info.ts';
import { SCENARIO, SCENARIOS, SECTOR_ROLES, type ScId } from './content/scenarios.ts';
import { LIVEQ, MINIQ, MINIS, MINI_PAY, type LiveQ } from './content/live.ts';
import { TIPS, theme, type Topic } from './content/tips.ts';
import { clamp, eur, eurS, kiek, median, r10, split, sum } from './util.ts';
import { computeFinal } from './final.ts';

const bad = (m: string): never => { throw new GameError(m); };
const int = (v: any, lo: number, hi: number, name = 'Suma'): number => {
  const n = Number(v); if (!Number.isFinite(n) || !Number.isInteger(n)) bad(`${name}: įrašyk sveikąjį skaičių.`);
  if (n < lo || n > hi) bad(`${name} turi būti nuo ${lo} iki ${hi}.`); return n;
};
export const TIP_SEC = 25;
export const pairKey = (a: string, b: string) => [a, b].sort().join('|');

/** Greita būsenos kopija atšaukimui. Žurnalo įrašai ir praėjusių raundų užbaigti objektai niekada nebekeičiami, todėl jie neklonuojami (tai tikrina testas). */
export function isSettled(k: string, x: any, round: number): boolean {
  switch (k) { case 'offers': case 'sides': return x.round < round && x.status !== 'open'; case 'projects': case 'listings': return x.round < round; case 'auctions': return x.round < round && x.done; case 'docs': return true; default: return false; }
}
function snapshot(s: GameState): GameState {
  const { ledger, repLog, ...rest } = s; const keep: Record<string, Record<string, unknown>> = {}, live: Record<string, unknown> = { ...rest };
  for (const k of ['offers', 'sides', 'projects', 'listings', 'auctions', 'docs'] as const) { const cur: Record<string, unknown> = {}; for (const id in s[k]) if (!isSettled(k, s[k][id], s.round)) cur[id] = s[k][id]; keep[k] = { ...s[k] }; live[k] = cur; }
  const c = structuredClone(live) as unknown as GameState; for (const k in keep) (c as any)[k] = Object.assign(keep[k], (c as any)[k]); c.ledger = ledger.slice(); c.repLog = repLog.slice(); return c;
}

export class Game {
  s: GameState;
  /** Atominiai veiksmai: įvykus netikėtai klaidai būsena grąžinama į ankstesnę. */
  atomic: boolean;
  constructor(s: GameState, atomic = true) { this.s = s; this.atomic = atomic; }

  static create(o: { id: string; pin: string; demo?: boolean; seed: number; now: number; settings?: Partial<Settings> & { mode: 'short' | 'long' } }, atomic = true) {
    const settings = Game.cleanSettings(o.settings ?? { mode: 'short' });
    const s: GameState = {
      v: 1, id: o.id, pin: o.pin, demo: !!o.demo, rng: o.seed >>> 0, seq: 1, settings, phase: 'lobby', round: 0, realEnd: settings.rounds, phaseStart: o.now, endsAt: null, pausedAt: null, createdAt: o.now,
      players: {}, order: [], projects: {}, offers: {}, deals: {}, listings: {}, assets: {}, loans: {}, auctions: {}, sides: {}, docs: {}, cards: {}, trades: {}, schedule: [], events: [], news: [], groups: {}, brokerPairs: [],
      bal: {}, ledger: [], repLog: [], notes: {}, tips: { idx: 0, auto: true, topic: '', changedAt: o.now, mode: 'tips', queue: [] }, hideBoard: false, done: {},
    };
    return new Game(s, atomic);
  }
  static cleanSettings(x: any): Settings {
    const d = defaultSettings(x?.mode === 'long' ? 'long' : 'short', !!x?.veteran); const num = (v: any, lo: number, hi: number, def: number) => { const n = Math.round(Number(v)); return Number.isFinite(n) && v !== null && v !== undefined && v !== '' ? clamp(n, lo, hi) : def; };
    const rounds = num(x.rounds, 2, 12, d.rounds); const src = Array.isArray(x.roundSec) ? x.roundSec : [];
    const pick = <T extends string>(v: any, o: T[], def: T): T => (o.includes(v) ? v : def);
    return {
      mode: d.mode, startCash: num(x.startCash, 500, 10000, d.startCash), rounds, roundSec: Array.from({ length: rounds }, (_, i) => num(src[i], 60, 1200, d.roundSec[i] ?? d.roundSec.at(-1)!)),
      decideSec: num(x.decideSec, 10, 120, d.decideSec), revealSec: num(x.revealSec, 5, 180, d.revealSec), tutorialSec: num(x.tutorialSec, 0, 1200, d.tutorialSec), midBreakAfter: num(x.midBreakAfter, 0, 11, d.midBreakAfter), midBreakSec: num(x.midBreakSec, 0, 1200, d.midBreakSec),
      finalSec: num(x.finalSec, 30, 1200, d.finalSec), reflectionSec: num(x.reflectionSec, 60, 1800, d.reflectionSec), offerTtlSec: num(x.offerTtlSec, 20, 300, d.offerTtlSec),
      mech: Object.fromEntries(Object.entries(d.mech).map(([k, v]) => [k, typeof x.mech?.[k] === 'boolean' ? x.mech[k] : v])) as Settings['mech'],
      leaderboard: pick(x.leaderboard, ['public', 'partial', 'hidden'], d.leaderboard), reputation: pick(x.reputation, ['public', 'partial'], d.reputation), ending: pick(x.ending, ['fixed', 'uncertain'], d.ending), pairing: pick(x.pairing, ['free', 'assigned', 'mixed'], d.pairing), pace: typeof x.pace === 'boolean' ? x.pace : true, veteran: !!x.veteran,
    };
  }

  // ——— Pagalbinės ———
  rnd = () => { this.s.rng = (this.s.rng + 0x6d2b79f5) >>> 0; let t = this.s.rng; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  pick = <T>(a: readonly T[]): T => a[Math.floor(this.rnd() * a.length)];
  shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  uid = (p: string) => p + (this.s.seq++).toString(36);
  P(id: string): Player { const p = this.s.players[id]; if (!p || p.removed) bad('Toks žaidėjas nerastas.'); return p; }
  get active() { return this.s.order.map(i => this.s.players[i]).filter(p => !p.removed); }
  on(m: Mech) { return this.s.settings.mech[m] && this.s.round >= UNLOCK[this.s.settings.mode][m]; }
  cash = (id: string) => this.s.bal['c:' + id] ?? 0;
  reserved = (id: string) => this.s.bal['r:' + id] ?? 0;
  evs(): EventDef[] { return this.s.events.filter(e => e.from <= this.s.round && e.to >= this.s.round).map(e => EVENT[e.id]); }
  ev(k: 'contract' | 'insurance' | 'alt' | 'repBetray' | 'liquidity' | 'bankRate' | 'infoPrice' | 'investPrice'): number { return this.evs().reduce((m, e) => m * (e[k] ?? 1), 1); }
  sectorMult(sec: string, seasonal = false): number { const m = this.evs().reduce((x, e) => x * (e.sectors?.[sec as never] ?? 1) * (e.all ?? 1), 1); return seasonal ? Math.max(.4, 1 + (m - 1) * 2) : m; }
  note(id: string, kind: string, title: string, lines: string[]) { const n = (this.s.notes[id] ??= []); n.push({ id: this.s.seq++, kind, title, lines, round: this.s.round }); if (n.length > 40) n.splice(0, n.length - 40); }

  // ——— Dvejybinis žurnalas: kiekvieno įrašo eilučių suma lygi nuliui ———
  post(kind: TxKind, memo: string, p: [string, number][], now: number, ref?: string) {
    const q = p.filter(x => x[1] !== 0); if (!q.length) return;
    if (q.some(x => !Number.isInteger(x[1]))) throw new Error('Žurnalas: ne sveikasis skaičius – ' + memo);
    if (sum(q.map(x => x[1])) !== 0) throw new Error('Žurnalas nesubalansuotas: ' + memo);
    const nb: Record<string, number> = {};
    for (const [a, d] of q) nb[a] = (nb[a] ?? this.s.bal[a] ?? 0) + d;
    for (const a in nb) if (a[1] === ':' && a[0] !== 'w' && nb[a] < 0) bad('Nepakanka pinigų.');
    Object.assign(this.s.bal, nb);
    const tx: Tx = { id: this.s.seq++, round: this.s.round, at: now, kind, memo, p: q.map(([a, d]) => ({ a, d })) }; if (ref) tx.ref = ref;
    this.s.ledger.push(tx);
  }
  rep(id: string, d: number, why: string) {
    const p = this.s.players[id]; const n = clamp(p.rep + Math.round(d), 0, 100); const real = n - p.rep; if (!real) return;
    p.rep = n; p.stats.repMax = Math.max(p.stats.repMax, n); p.stats.repMin = Math.min(p.stats.repMin, n); this.s.repLog.push({ id, round: this.s.round, d: real, why });
  }

  // ——— Turto vertė ———
  assetValue(a: Asset): number {
    // Pabaigos niekas nežino, todėl paskutinį raundą pirktas verslas įskaitomas bent už sumokėtą kainą.
    const f = (this.s.phase === 'final' || this.s.phase === 'reflection') && a.active && a.bought === this.s.round ? Math.min(a.ref, sum(a.owners.map(o => o.cost))) : 0; return Math.max(f, this.marketValue(a));
  }
  private marketValue(a: Asset): number {
    if (!a.active) return 0;
    if (a.kind === 'fixed') return Math.round(a.ref * ((a.term! - a.paid) / a.term!) * .9);
    if (a.kind === 'alternative') return Math.round(a.ref * .95 * a.valueIdx);
    return Math.round(a.ref * Math.max(.45, .7 - .05 * a.paid) * a.valueIdx * clamp(a.quality, .6, 1.2));
  }
  sellPrice(a: Asset, pct: number) { return Math.round(this.assetValue(a) * (a.kind === 'alternative' ? .8 : .85) * this.ev('liquidity') * pct / 100); }
  ownAssets(id: string) { return Object.values(this.s.assets).filter(a => a.active && a.owners.some(o => o.id === id)); }
  shareOf(a: Asset, id: string) { return a.owners.find(o => o.id === id)?.pct ?? 0; }
  breakdown(id: string) {
    const assets = sum(this.ownAssets(id).map(a => Math.round(this.assetValue(a) * this.shareOf(a, id) / 100)));
    let rec = 0, debt = 0; for (const l of Object.values(this.s.loans)) { if (l.status !== 'active' && l.status !== 'overdue') continue; if (l.lenderId === id) rec += Math.round(l.left * (l.status === 'overdue' ? .5 : 1)); if (l.borrowerId === id) debt += l.left; }
    const cash = this.cash(id), reserved = this.reserved(id);
    return { cash, reserved, assets, receivable: rec, debt, total: cash + reserved + assets + rec - debt };
  }
  nw = (id: string) => this.breakdown(id).total;
  ranking() { const v = new Map(this.active.map(p => [p.id, this.nw(p.id)])); return this.active.map(p => p.id).sort((a, b) => v.get(b)! - v.get(a)! || a.localeCompare(b)); }

  hasPrimary(id: string) { return Object.values(this.s.deals).some(d => d.round === this.s.round && d.parties.includes(id)) || Object.values(this.s.trades).some(t => t.round === this.s.round && (t.payerId === id || t.sellerId === id)); }
  dealCount(id: string) { return Object.values(this.s.deals).filter(d => d.round === this.s.round && d.parties.includes(id)).length + Object.values(this.s.trades).filter(t => t.round === this.s.round && (t.payerId === id || t.sellerId === id)).length; }
  /** Vienintelis be partnerio likęs žaidėjas. Jam leidžiama siūlyti antrą sandorį jau susitarusiam žaidėjui. */
  lone(): string | null { let r: string | null = null; const busy = new Set([...Object.values(this.s.deals).filter(d => d.round === this.s.round).flatMap(d => d.parties), ...Object.values(this.s.trades).filter(t => t.round === this.s.round).flatMap(t => [t.payerId, t.sellerId])]); if (!busy.size) return null; for (const p of this.active) if (!busy.has(p.id) && !p.altAccepted && p.connected) { if (r) return null; r = p.id; } return r; }
  isSecond(parties: string[]) { return parties.some(p => this.hasPrimary(p)); }
  /** Žodinis sandoris pirmas: dėl jo reikia slapto sprendimo. */
  myDeal(id: string): Deal | undefined { const l = Object.values(this.s.deals).filter(d => d.round === this.s.round && d.parties.includes(id)); return l.find(d => !d.terms.contract) ?? l[0]; }
  coopBefore(a: string, b: string) { return Object.values(this.s.deals).some(d => d.status === 'settled' && d.parties.includes(a) && d.parties.includes(b) && !d.result!.betrayers.includes(a) && !d.result!.betrayers.includes(b)); }
  decisions(id: string) {
    return Object.values(this.s.deals).filter(d => d.status === 'settled' && d.parties.includes(id)).sort((a, b) => b.round - a.round)
      .map(d => ({ round: d.round, project: PROJECT[this.s.projects[d.projectId].tpl].title, what: d.terms.contract ? 'oficiali sutartis' : d.result!.betrayers.includes(id) ? 'žodžio nesilaikė' : 'žodžio laikėsi', partners: d.parties.filter(x => x !== id).map(x => this.s.players[x].alias) }));
  }

  // ——— Žaidėjai ———
  addPlayer(o: { alias: string; realName?: string; bot?: string }, now: number): Player {
    const s = this.s; if (s.phase === 'final' || s.phase === 'reflection') bad('Šis žaidimas jau baigėsi.');
    if (this.active.length >= 32) bad('Kambarys pilnas. Telpa 32 žaidėjai.');
    let alias = String(o.alias ?? '').replace(/\s+/g, ' ').trim().slice(0, 22);
    const taken = new Set(this.active.map(p => p.alias.toLowerCase()));
    if (!alias) { const free = ALIASES.filter(a => !taken.has(a.toLowerCase())); alias = this.pick(free.length ? free : ALIASES); }
    if (taken.has(alias.toLowerCase())) bad('Toks vardas jau užimtas. Pasirink kitą.');
    const id = this.uid('p');
    // Vaidmenys dalijami nepriklausomai nuo išvaizdos: pirmiausia rečiausiai pasitaikantys.
    const cnt = (r: RoleId) => this.active.filter(p => p.role === r).length; const min = Math.min(...ROLES.map(r => cnt(r.id)));
    const role = this.pick(ROLES.filter(r => cnt(r.id) === min)).id;
    const p: Player = { id, alias, realName: String(o.realName ?? '').trim().slice(0, 40), avatar: randomAvatar(this.rnd), role, roleShown: false, ready: !!o.bot, tutorialDone: !!o.bot, connected: true, lastSeen: now, rep: 70, missionId: '', missionDone: false, alt: { title: '', text: '', amount: 0 }, altAccepted: false, wantMatch: false, investedRound: 0, paidOut: 0, uses: ROLE[role][s.settings.mode], shieldRound: 0, freeInfo: 0, stats: emptyStats(), batnaQ: .5, nwHistory: [], docs: [] };
    if (o.bot) p.bot = o.bot;
    s.players[id] = p; s.order.push(id);
    this.post('start', 'Pinigai pradžiai', [['c:' + id, s.settings.startCash], ['w:start', -s.settings.startCash]], now);
    if (s.phase !== 'lobby') { this.giveMission(p); if (s.phase === 'negotiate') { this.dealAlt(p, .5); this.dealProjects(p, false); } }
    return p;
  }
  giveMission(p: Player) {
    const st = this.s.settings; if (!st.mech.missions) { p.missionId = ''; return; }
    const left = st.rounds; const U = UNLOCK[st.mode];
    const ok = MISSIONS.filter(m => (!m.modes || m.modes.includes(st.mode)) && m.minRound <= left && (m.need ?? []).every(k => st.mech[k] && U[k] < left));
    const cnt = (id: string) => this.active.filter(q => q.missionId === id).length; const min = Math.min(...ok.map(m => cnt(m.id)));
    p.missionId = this.pick(ok.filter(m => cnt(m.id) === min)).id;
  }
  mctx(id: string): MCtx { const a = this.ownAssets(id); return { long: this.s.settings.mode === 'long', passive: this.P(id).stats.passive, sources: a.filter(x => x.income > 0).length, sectors: new Set(a.map(x => x.sector)).size, nwRank: 0, cash: this.cash(id) }; }
  checkMissions() {
    for (const p of this.active) {
      const a = this.ownAssets(p.id).filter(x => x.income > 0).length; p.stats.recurringMax = Math.max(p.stats.recurringMax, a);
      if (p.missionDone || !p.missionId) continue; const m = MISSION[p.missionId];
      if ((p.missionId === 'never' || p.missionId === 'noloss') && this.s.phase !== 'final') continue;
      const [x, y] = m.prog(p, this.mctx(p.id));
      if (y > 0 && x >= y) { p.missionDone = true; this.note(p.id, 'mission', 'Misija įvykdyta', [m.title, `Žaidimo pabaigoje gausi ${eur(m.reward)}.`]); }
    }
  }

  // ——— Raundo turinys ———
  progress() { return this.s.settings.rounds > 1 ? (this.s.round - 1) / (this.s.settings.rounds - 1) : 1; }
  scale() { return this.s.settings.mode === 'long' ? 1 + (this.s.round - 1) * .05 : 1; }
  dealAlt(p: Player, q: number) {
    const long = this.s.settings.mode === 'long', pr = this.progress(); const lo = 50 + pr * 95, hi = 120 + pr * 190;
    const nw = this.nw(p.id), med = median(this.active.map(x => this.nw(x.id)));
    let v = (lo + (hi - lo) * q) * BAL.altRep(p.rep) * this.ev('alt') * (long ? 1.05 : 1); if (nw < med * .65) v *= 1.3;
    const [title, text] = this.pick(ALT_JOBS); p.alt = { title, text, amount: clamp(r10(v), 40, 330) };
  }
  makeProject(owner: string, f: { risk?: Risk; n?: 2 | 3; kind?: 'once' | 'recurring'; group?: string; extra?: string; sc?: ScId }): Project {
    if (f.sc) f = { ...f, n: SCENARIO[f.sc].n, kind: SCENARIO[f.sc].kind ?? 'once' };
    const s = this.s; const used = new Set(Object.values(s.projects).filter(p => p.round === s.round).map(p => p.tpl));
    let pool = PROJECTS.filter(t => (!f.risk || t.risk === f.risk) && (!f.n || t.n === f.n) && t.kind === (f.kind ?? 'once'));
    if (!pool.length) pool = PROJECTS.filter(t => (!f.n || t.n === f.n) && t.kind === (f.kind ?? 'once'));
    const fresh = pool.filter(t => !used.has(t.id)); const t: ProjectTpl = this.pick(fresh.length ? fresh : pool);
    const R = RISK[t.risk], n = t.n, sc = this.scale(), left = Math.max(1, s.settings.rounds - s.round), long = s.settings.mode === 'long';
    let invest: number, profit: number, income = 0, term: number | null = null;
    if (t.kind === 'recurring') {
      invest = r10({ low: 300, medium: 450, high: 700, extreme: 900 }[t.risk] * t.k * sc); term = t.term ?? null; if (term && !long) term = Math.min(3, term);
      const rate = term ? 1.75 / term : { low: .3, medium: .33, high: .38, extreme: .4 }[t.risk] * (long ? .8 : 1.2);
      income = r10(invest * n * rate * t.pm); const pays = Math.min(term ?? 99, left);
      profit = Math.max(50, r10(income * pays + (term ? invest * n * ((term - pays) / term) * .9 : invest * n * Math.max(.45, .7 - .05 * pays)) - invest * n));
    } else { invest = r10(R.invest * t.k * sc); profit = r10(R.profit2 * (n / 2) * t.k * t.pm * sc * (t.trait === 'stabilus' ? .9 : 1)); }
    const fail = this.rnd() < R.fail * (t.trait === 'stabilus' ? .5 : 1); const factor = R.lo + (R.hi - R.lo) * this.rnd();
    const truth = { fail, factor: Math.round(factor * 100) / 100, lossFrac: t.trait === 'imlus' ? 1 : R.loss };
    const sure = this.rnd() < .15; const good = !fail && truth.factor >= .95; const shown = sure || this.rnd() < .78 ? good : !good;
    const id = this.uid('j');
    const p: Project = { id, tpl: t.id, ownerId: owner, round: s.round, n, risk: t.risk, kind: t.kind, invest, profit, income, term, minRep: R.minRep, hint: { good: shown, text: this.pick(shown ? HINTS.good : HINTS.bad), sure }, truth, used: false };
    if (this.on('styles') && (t.style || this.rnd() < .2)) p.style = t.style ?? this.pick(Object.keys(STYLES) as (keyof typeof STYLES)[]);
    if (f.group) p.choiceGroup = f.group; if (f.extra) p.extra = f.extra;
    if (f.sc) this.applyScenario(p, f.sc);
    s.projects[id] = p; return p;
  }
  /** Kita situacija iš sumaišytos kaladės: visos rūšys pasitaiko vienodai dažnai. */
  drawScenario(): ScId | null {
    const s = this.s, N = s.settings.rounds; if (!this.on('shares')) return null; const ok = (id: ScId) => { const c = SCENARIO[id]; return !!c && c.from <= s.round && (id !== 'pirkimas' || (this.on('invest') && s.round <= N - 2)); };
    let deck = s.scDeck ?? []; if (!deck.some(x => ok(x as ScId))) deck = [...deck, ...this.shuffle(SCENARIOS.map(x => x.id))]; const i = deck.findIndex(x => ok(x as ScId)); const id = deck[i] as ScId; deck.splice(i, 1); s.scDeck = deck; return id;
  }
  private applyScenario(p: Project, type: ScId) {
    const s = this.s, d = SCENARIO[type]; const va = (s.scVar ??= {}); const v = va[type] = ((va[type] ?? Math.floor(this.rnd() * d.vars.length)) + 1) % d.vars.length;
    const S = p.invest * p.n, eq = Array.from({ length: p.n }, () => p.invest); const two = (own: number) => { const o = r10(S * own); return [o, S - o]; }; const j = (a: [number, number][]) => a[v % a.length];
    const sc: NonNullable<Project['sc']> = { type, v, stakes: eq, shares: split(100, eq.map(() => 1)) };
    switch (type) {
      case 'ideja': sc.stakes = two(.17); sc.max = [sc.stakes[0], S]; sc.min = [0, 0]; sc.shares = j([[45, 55], [40, 60], [35, 65], [55, 45]]); break;
      case 'pardavejas': sc.stakes = two(.2); sc.min = [0, 0]; sc.shares = j([[20, 80], [25, 75], [15, 85]]); sc.pay = { dir: 'toOwner', amount: r10(p.profit * .2) }; break;
      case 'poreikiai': { const a = r10(clamp(p.profit * .22, 60, 400)); sc.need = { amount: a, bonus: r10(clamp(p.profit * .16, 40, 160)) }; sc.shares = j([[30, 70], [35, 65], [40, 60], [30, 70]]); sc.pay = { dir: 'toOwner', amount: a }; break; }
      case 'geba': sc.roles = SECTOR_ROLES[PROJECT[p.tpl].sector]; sc.shares = j([[50, 50], [45, 55], [55, 45]]); break;
      case 'skubu': sc.shares = j([[55, 45], [50, 50], [60, 40]]); break;
      case 'zinios': { const up = this.rnd() < .5; p.truth.factor = Math.round((up ? 1.08 + this.rnd() * .15 : .78 + this.rnd() * .14) * 100) / 100; sc.shares = j([[55, 45], [50, 50], [60, 40]]); sc.secret = [p.truth.fail ? 'Patikrinai ir žinai: projektas nepavyks.' : 'Patikrinai ir žinai: projektas pavyks.', up ? 'Žinai, kad pirkėjų bus daugiau, nei tikimasi.' : 'Žinai, kad pirkėjų bus mažiau, nei tikimasi.']; p.hint = { good: !p.truth.fail, text: sc.secret[0], sure: true }; break; }
      case 'garantija': sc.stakes = two(.7); sc.shares = j([[80, 20], [75, 25], [85, 15]]); sc.pay = { dir: 'fromOwner', amount: r10(p.profit * .2) }; break;
      case 'trise': { const o = r10(S * .1), w = r10(S * .3); sc.stakes = [o, S - o - w, w]; sc.max = [o, S, S]; sc.min = [0, 0, 0]; const h = [[30, 40, 30], [35, 40, 25], [30, 35, 35]]; sc.shares = h[v % 3]; break; }
      case 'ilgalaikis': p.profit = r10(p.profit * .85); sc.follow = true; sc.shares = j([[50, 50], [45, 55], [55, 45]]); break;
      case 'pirkimas': { p.income = r10(p.income * 1.25); p.profit = r10(p.profit + S * .2); sc.stakes = two(.1); sc.min = [0, 0]; sc.shares = j([[15, 85], [20, 80], [30, 70]]); sc.pay = { dir: 'toOwner', amount: Math.max(50, r10(p.profit * .3)) }; const e = () => r10(p.income * (p.truth.fail ? .55 : p.truth.factor) * (.85 + this.rnd() * .3)); sc.est = [e(), e()]; break; }
    }
    // Sandorį turi galėti sau leisti dauguma klasės. Per brangus projektas proporcingai sumažinamas, visos jo sumos lieka suderintos.
    const cash = this.active.map(q => this.cash(q.id)).sort((x, y) => x - y), cap = Math.max(700, (cash[cash.length >> 1] ?? s.settings.startCash) * .8); const pays = (i: number) => sc.stakes[i] + (sc.pay && (sc.pay.dir === 'toOwner' ? i === 1 : i === 0) ? sc.pay.amount : 0);
    const top = Math.max(...sc.stakes.map((_, i) => pays(i))); if (top > cap) {
      const f = cap / top, z = (n: number) => Math.floor(n * f / 10) * 10; p.invest = z(p.invest); p.profit = z(p.profit); p.income = z(p.income); const T = p.invest * p.n, st = sc.stakes.map(z); const big = st.indexOf(Math.max(...st)); st[big] += T - sum(st); sc.stakes = st;
      if (sc.max) sc.max = sc.max.map((m, i) => (m >= S ? T : Math.max(st[i], z(m)))); if (sc.pay) sc.pay.amount = z(sc.pay.amount); if (sc.need) sc.need = { amount: z(sc.need.amount), bonus: z(sc.need.bonus) }; if (sc.est) sc.est = [z(sc.est[0]), z(sc.est[1])];
    }
    p.sc = sc;
  }
  dealProjects(p: Player, force3: boolean) {
    const pr = this.progress(), r = this.s.round, N = this.s.settings.rounds; const p3 = this.on('threeWay') ? .35 : .12;
    const canHigh = p.rep >= RISK.high.minRep; const up: Risk = canHigh ? 'high' : 'medium';
    const tiers: Risk[] = pr < .1 ? ['low', 'medium'] : pr < .35 ? ['medium', this.rnd() < .5 ? 'low' : 'medium'] : pr < .6 ? ['medium', this.rnd() < .55 ? up : 'medium'] : [this.rnd() < .6 ? 'medium' : up, up];
    tiers.forEach((risk, i) => {
      const sc = i === 0 && force3 ? (r >= 3 && this.on('shares') ? 'trise' as const : null) : i === 0 || this.rnd() < .6 ? this.drawScenario() : null;
      if (sc) this.makeProject(p.id, { risk: sc === 'pirkimas' ? undefined : sc === 'ilgalaikis' ? (risk === 'high' ? 'medium' : risk) : (sc === 'zinios' || sc === 'garantija') && risk === 'low' ? 'medium' : risk, sc }); else this.makeProject(p.id, { risk, n: (i === 0 && force3) || this.rnd() < p3 ? 3 : 2 });
    });
    if (this.s.settings.mech.invest && r >= UNLOCK[this.s.settings.mode].invest && r <= N - 2 && this.rnd() < .2) this.makeProject(p.id, { kind: 'recurring' });
    // Pagalba atsiliekantiems: papildomas projektas
    if (pr >= .3 && this.nw(p.id) < median(this.active.map(x => this.nw(x.id))) * .65) this.makeProject(p.id, { risk: up, extra: 'Papildoma proga tau' });
  }
  dealListings() {
    const s = this.s; if (!this.on('invest')) return; const n = this.active.length, left = Math.max(2, s.settings.rounds - s.round);
    const extra = this.evs().some(e => e.extra); const long = s.settings.mode === 'long';
    const kinds = this.shuffle(INVESTMENTS.filter(t => left >= 2 || t.kind !== 'variable')); const chosen: InvTpl[] = [];
    for (const t of kinds) { if (chosen.length >= (extra ? 5 : 4)) break; if (chosen.filter(c => c.kind === t.kind).length < 2 && !chosen.some(c => c.sector === t.sector)) chosen.push(t); }
    chosen.forEach(t => {
      const cost = r10(t.cost * this.ev('investPrice')); const term = t.term ? (long ? t.term : Math.min(3, t.term)) : null;
      const inc = term ? r10(t.income * t.term! / term) : r10(t.income * (long ? .8 : 1.12)); const stock = Math.max(1, Math.round(n / (extra ? 6 : 8)));
      const id = this.uid('l'); s.listings[id] = { id, tpl: t.id, round: s.round, cost, income: inc, term, stock, initial: stock, quality: Math.round((.8 + this.rnd() * .4) * 100) / 100, risk: t.risk };
    });
  }
  dealAuctions(now: number) {
    const s = this.s; if (!this.on('auctions')) return; const first = s.round === UNLOCK[s.settings.mode].auctions; const n = this.active.length;
    const cnt = first ? Math.max(2, Math.round(n / 6)) : Math.max(1, Math.round(n / 14)); const lots = this.shuffle(LOTS); const neg = s.endsAt! - now;
    for (let i = 0; i < Math.min(cnt, lots.length); i++) {
      const t = lots[i], id = this.uid('u'), inc = r10(t.income * this.scale() * (s.settings.mode === 'long' ? 1 : 1.2));
      const term = t.term ?? null;
      const a: Auction = { id, type: i % 2 ? 'sealed' : 'open', tpl: t.id, name: t.title, sector: t.sector, income: inc, term, ref: t.cost, start: r10(t.cost * .3), quality: Math.round((.85 + this.rnd() * .3) * 100) / 100, kind: t.kind, risk: t.risk, bids: [], endsAt: now + Math.round(neg * (first ? .55 + .1 * (i >> 1) : .6)), done: false, round: s.round };
      s.auctions[id] = a;
    }
  }
  dealCards() {
    const s = this.s; s.cards = {}; const U = UNLOCK[s.settings.mode];
    const kind = s.settings.mech.salary && s.round === U.salary ? 'salary' as const : s.settings.mech.price && s.round === U.price ? 'price' as const : null; if (!kind) return;
    const ids = this.shuffle(this.active.map(p => p.id)); if (ids.length % 2) ids.pop(); const items = ['Vienetinis dviratis', 'Senovinis rašomasis stalas', 'Fotoaparatas', 'Kavos aparatas', 'Garso kolonėlės', 'Dizaino kėdė', 'Gitara', 'Palapinė renginiams'];
    ids.forEach((id, i) => {
      const p = s.players[id]; const j = this.rnd();
      if (kind === 'salary') s.cards[id] = i % 2 ? { kind, side: 'seller', value: 0, limit: r10(350 + j * 120), target: r10(750 + j * 100), alt: p.alt.amount, item: 'Projektų vadovas' } : { kind, side: 'payer', value: r10(1150 + j * 200), limit: r10(850 + j * 120), target: r10(500 + j * 80), alt: p.alt.amount, item: 'Projektų vadovas' };
      else s.cards[id] = i % 2 ? { kind, side: 'seller', value: r10(180 + j * 80), limit: r10(180 + j * 80), target: r10(520 + j * 80), alt: p.alt.amount, item: this.pick(items) } : { kind, side: 'payer', value: r10(720 + j * 120), limit: r10(720 + j * 120), target: r10(380 + j * 60), alt: p.alt.amount, item: 'Pirkėjas laukia' };
    });
  }

  startGame(now: number) {
    const s = this.s; if (s.phase !== 'lobby') bad('Žaidimas jau pradėtas.'); if (this.active.length < 2) bad('Reikia bent dviejų žaidėjų.');
    this.active.forEach(p => { if (!p.missionId) this.giveMission(p); });
    s.realEnd = s.settings.ending === 'uncertain' && s.settings.rounds >= 4 ? s.settings.rounds - Math.floor(this.rnd() * 3) : s.settings.rounds;
    // Įvykių tvarkaraštis sudaromas iš anksto, kad prognozės būtų teisingos.
    const deck = this.shuffle(EVENTS.map(e => e.id)); s.schedule = [null]; let prevBad = false;
    for (let r = 1; r <= s.settings.rounds; r++) {
      if (!s.settings.mech.events || r < UNLOCK[s.settings.mode].events || (this.rnd() < .2 && r > UNLOCK[s.settings.mode].events)) { s.schedule[r] = null; continue; }
      const i = deck.findIndex(id => (!prevBad || EVENT[id].tone !== 'bad') && (id !== 'nutekejimas' || r > 2)); const id = deck.splice(i, 1)[0]; s.schedule[r] = id; prevBad = EVENT[id].tone === 'bad';
    }
    s.startedAt = now; if (s.settings.tutorialSec > 0) this.setPhase('tutorial', s.settings.tutorialSec, now); else this.startRound(now);
  }
  setPhase(ph: GameState['phase'], sec: number | null, now: number) { this.s.phase = ph; this.s.phaseStart = now; this.s.endsAt = sec === null ? null : now + sec * 1000; }
  /** Kiek sekundžių nuo žaidimo pradžios turėtų prasidėti nurodytas etapas. */
  planAt(ph: GameState['phase'], round: number) { const st = this.s.settings, R = (n: number) => sum(st.roundSec.slice(0, n)); const mid = (n: number) => (st.midBreakAfter && n > st.midBreakAfter ? st.midBreakSec : 0);
    if (ph === 'lobby' || ph === 'tutorial') return 0; if (ph === 'negotiate') return st.tutorialSec + R(round - 1) + mid(round); if (ph === 'decide') return st.tutorialSec + R(round) + mid(round) - st.decideSec - st.revealSec; if (ph === 'reveal') return st.tutorialSec + R(round) + mid(round) - st.revealSec; if (ph === 'midbreak') return st.tutorialSec + R(round);
    const end = st.tutorialSec + R(st.rounds) + (st.midBreakAfter && st.midBreakAfter < st.rounds ? st.midBreakSec : 0); return ph === 'final' ? end : end + st.finalSec; }
  /** Kiek sekundžių pamoka vėluoja (teigiamas skaičius) arba lenkia planą (neigiamas). */
  behind(now: number) { const s = this.s; if (!s.startedAt || s.phase === 'lobby') return 0; const st = s.settings; const t = s.pausedAt ?? now, late = (s.phaseStart - s.startedAt) / 1000 - this.planAt(s.phase, s.round); const len = { lobby: 0, tutorial: st.tutorialSec, negotiate: (st.roundSec[s.round - 1] ?? 300) - st.decideSec - st.revealSec, decide: st.decideSec, reveal: st.revealSec, midbreak: st.midBreakSec, final: st.finalSec, reflection: st.reflectionSec }[s.phase]; const real = s.endsAt ? (s.endsAt - s.phaseStart) / 1000 : (t - s.phaseStart) / 1000; return Math.round(late + (s.pausedAt ? (now - s.pausedAt) / 1000 : 0) + real - len); }
  lessonLeft(now: number) { const s = this.s, st = s.settings; const total = this.planAt('reflection', st.rounds) + st.reflectionSec; return s.startedAt ? Math.max(0, Math.round(total - (now - s.startedAt) / 1000)) : total; }
  negotiateSec(now?: number) {
    const s = this.s, st = s.settings; const base = Math.max(30, (st.roundSec[s.round - 1] ?? 300) - st.decideSec - st.revealSec); if (!st.pace || now === undefined || !s.startedAt) return base;
    const late = (now - s.startedAt) / 1000 - this.planAt('negotiate', s.round); if (late < 15) return base; const cut = Math.min(base * .3, late / Math.max(1, st.rounds - s.round + 1)); return Math.max(Math.min(base, 100), Math.round((base - cut) / 5) * 5);
  }

  startRound(now: number) {
    const s = this.s; s.round++; this.setPhase('negotiate', this.negotiateSec(now), now); s.live = null; s.tips = { idx: 0, auto: s.tips.auto, topic: '', changedAt: now, mode: 'tips', queue: [] }; s.brokerPairs = []; s.groups = {};
    const e = s.schedule[s.round]; if (e) s.events.push({ id: e, from: s.round, to: s.round + EVENT[e].dur - 1 });
    this.payAssets(now); this.dueLoans(now);
    const act = this.active; act.forEach(p => { p.altAccepted = false; p.wantMatch = false; p.freeInfo = p.freeInfo; });
    // Alternatyvos: kvantiliai kas antrą raundą apverčiami, kad per žaidimą išsilygintų.
    if (s.round % 2) this.shuffle(act).forEach((p, i) => { p.batnaQ = act.length > 1 ? i / (act.length - 1) : .5; }); else act.forEach(p => { p.batnaQ = 1 - p.batnaQ; });
    act.forEach(p => this.dealAlt(p, p.batnaQ));
    const need3 = act.length % 2 ? Math.max(2, Math.ceil(act.length / 5)) : 0; const three = new Set(this.shuffle(act.map(p => p.id)).slice(0, need3));
    act.forEach(p => this.dealProjects(p, three.has(p.id)));
    // Ypač didelės rizikos projektai – reti
    if (this.progress() >= .5) this.shuffle(act.filter(p => p.rep >= RISK.extreme.minRep)).slice(0, Math.max(1, Math.round(act.length / 10))).forEach(p => this.makeProject(p.id, { risk: 'extreme' }));
    // Užsakymai, kuriuos partneriai užsitarnavo laikydamiesi žodžio.
    for (const f of s.follow ?? []) if (f.only.every(i => s.players[i] && !s.players[i].removed)) { const p = this.makeProject(f.owner, { risk: s.players[f.owner].rep >= RISK.high.minRep && this.progress() > .5 ? 'high' : 'medium', n: f.only.length as 2 | 3, extra: 'Didesnis užsakymas' }); p.profit = r10(p.profit * 1.35); p.truth.fail = false; p.hint = { good: true, text: 'Užsakovas jus jau pažįsta, todėl projektas pavyks.', sure: true }; p.only = f.only; f.only.forEach(i => this.note(i, 'info', 'Atėjo didesnis užsakymas', [`„${PROJECT[p.tpl].title}“ skirtas tik jums: ${f.only.filter(z => z !== i).map(z => s.players[z].alias).join(', ')} ir tau.`, i === f.owner ? 'Pasiūlyk jam sąlygas.' : 'Pasikalbėk su partneriu.'])); }
    s.follow = [];
    this.dealListings(); this.dealAuctions(now); this.dealCards();
    for (const d of this.evs()) if (d.leak && s.schedule[s.round] === d.id) { const all = Object.values(s.projects).filter(p => p.round === s.round); if (all.length) { const p = this.pick(all); s.news.push({ round: s.round, at: now, text: `Kažkas prasitarė. ${s.players[p.ownerId].alias} projektas „${PROJECT[p.tpl].title}“: ${this.truthText(p)}` }); } }
    const st = s.settings; if (st.pairing === 'assigned' || (st.pairing === 'mixed' && s.round % 2 === 1)) this.assignGroups();
    act.forEach(p => p.nwHistory.push(this.nw(p.id))); this.checkMissions();
  }
  assignGroups() {
    const ids = this.shuffle(this.active.map(p => p.id)); let g = 0;
    while (ids.length) { const k = ids.length === 3 || (ids.length % 2 === 1 && ids.length > 3) ? 3 : 2; const m = ids.splice(0, k); const key = 'g' + ++g; m.forEach(i => (this.s.groups[i] = key)); if (!m.some(i => Object.values(this.s.projects).some(p => p.ownerId === i && p.round === this.s.round && p.n === m.length && !p.used && this.s.players[i]))) this.makeProject(m[0], { risk: 'medium', n: m.length as 2 | 3 }); }
  }
  payAssets(now: number) {
    const s = this.s; const by: Record<string, { l: string[]; t: number }> = {};
    for (const a of Object.values(s.assets)) {
      if (!a.active || a.bought >= s.round) continue;
      const vol = a.kind === 'variable' ? .5 + this.rnd() : a.kind === 'alternative' ? 1 : .9 + this.rnd() * .2; const mg = a.manage === 'growth' ? .5 + this.rnd() * 1.2 : a.manage === 'stable' ? .92 : 1;
      const seasonal = PROJECT[a.tpl]?.trait === 'sezonas'; const inc = Math.max(0, Math.round(a.income * a.quality * (a.manage === 'stable' ? 1 : vol) * mg * this.sectorMult(a.sector, seasonal)));
      a.paid++; a.lastIncome = inc; a.history.push(inc);
      const vm = this.evs().reduce((m, e) => m * (s.events.some(x => x.id === e.id && x.from === s.round) ? e.value?.[a.sector] ?? 1 : 1), 1);
      a.valueIdx = clamp(a.valueIdx * vm * (a.kind === 'alternative' ? .93 + this.rnd() * (a.risk === 'high' ? .34 : .24) : 1), .4, 3);
      const parts = split(inc, a.owners.map(o => o.pct));
      a.owners.forEach((o, i) => {
        if (o.id === 'bank' || !parts[i]) return; this.post('income', `Pajamos: ${a.name}`, [['c:' + o.id, parts[i]], ['w:income', -parts[i]]], now, a.id);
        const before = o.received; o.received += parts[i]; const st = s.players[o.id].stats; st.passive += parts[i]; if (before < o.cost && o.received >= o.cost) st.payback++;
        const b = (by[o.id] ??= { l: [], t: 0 }); b.l.push(`${a.name}: ${eurS(parts[i])}`); b.t += parts[i];
      });
      if (a.term && a.paid >= a.term) { a.active = false; a.owners.forEach(o => { if (o.id !== 'bank') this.note(o.id, 'info', 'Verslas baigė mokėti', [`„${a.name}“ sumokėjo paskutinį kartą. Iš viso gavai ${eur(o.received)}.`]); }); }
    }
    for (const id in by) this.note(id, 'income', 'Tavo verslai uždirbo', [...by[id].l, `Iš viso šį raundą: ${eurS(by[id].t)}`]);
  }

  // ——— Paskolos ———
  payLoan(l: Loan, amt: number, now: number) {
    const s = this.s; const intr = l.due - l.principal; amt = Math.min(amt, l.left); if (amt <= 0) return; const dst = l.lenderId === 'bank' ? 'w:bank' : 'c:' + l.lenderId;
    this.post('loan', l.lenderId === 'bank' ? 'Paskolos grąžinimas bankui' : `Paskolos grąžinimas: ${s.players[l.borrowerId].alias} → ${s.players[l.lenderId].alias}`, [['c:' + l.borrowerId, -amt], [dst, amt]], now, l.id); l.left -= amt;
    if (l.left <= 0) { l.status = 'repaid'; if (l.lenderId !== 'bank') { s.players[l.lenderId].stats.loansRepaid++; this.note(l.lenderId, 'info', 'Paskola grąžinta', [`${s.players[l.borrowerId].alias} grąžino paskolą. Palūkanos: ${eur(intr)}.`]); } }
  }
  dueLoans(now: number, final = false) {
    const s = this.s;
    for (const l of Object.values(s.loans)) {
      if (l.status !== 'active' && l.status !== 'overdue') continue; if (!final && l.dueRound > s.round) continue;
      const c = this.cash(l.borrowerId); this.payLoan(l, l.status === 'overdue' && !final ? Math.max(0, c - 100) : c, now); if (l.left <= 0) { this.note(l.borrowerId, 'info', 'Paskola grąžinta', [`Iš tavo pinigų grąžinta ${eur(l.due)}.`]); continue; } if (final && l.dueRound > s.round) continue; // Terminas dar nesuėjo, todėl skola tik įskaitoma į rezultatą.
      const a = l.collateral ? s.assets[l.collateral] : null; const pct = a?.active ? this.shareOf(a, l.borrowerId) : 0;
      if (a && pct && l.lenderId !== 'bank') { const val = Math.round(this.assetValue(a) * pct / 100); this.moveShare(a, l.borrowerId, l.lenderId, pct, Math.min(val, l.left)); l.left = 0; l.status = 'defaulted'; this.note(l.lenderId, 'info', 'Įkeistas verslas dabar tavo', [`Paskola negrąžinta, todėl gavai ${pct} % verslo „${a.name}“.`]); this.note(l.borrowerId, 'warn', 'Praradai įkeistą verslą', [`Skolos grąžinti nepavyko, todėl „${a.name}“ dalis atiteko skolintojui.`]); this.rep(l.borrowerId, BAL.repDefault / 2, 'Negrąžinta paskola'); continue; }
      if (l.status === 'active') { l.status = 'overdue'; this.rep(l.borrowerId, BAL.repDefault, 'Laiku negrąžinta paskola'); this.note(l.borrowerId, 'warn', 'Skola negrąžinta laiku', [`Liko grąžinti ${eur(l.left)}. Kitą raundą šią sumą paimsime iš tavo pinigų.`]); if (l.lenderId !== 'bank') this.note(l.lenderId, 'warn', 'Paskola vėluoja', [`${s.players[l.borrowerId].alias} dar turi grąžinti ${eur(l.left)}.`]); }
    }
  }
  moveShare(a: Asset, from: string, to: string, pct: number, cost: number) {
    const f = a.owners.find(o => o.id === from)!; const kept = f.pct - pct; const costPart = Math.round(f.cost * pct / f.pct); f.pct = kept; f.cost -= costPart; if (kept <= 0) a.owners = a.owners.filter(o => o !== f);
    const t = a.owners.find(o => o.id === to); if (t) { t.pct += pct; t.cost += cost; } else a.owners.push({ id: to, pct, cost, received: 0 });
    if (a.managerId === from && kept <= 0) { const m = a.owners.filter(o => o.id !== 'bank').sort((x, y) => y.pct - x.pct)[0]; a.managerId = m?.id ?? null; }
    if (a.owners.every(o => o.id === 'bank')) a.active = false; return costPart;
  }

  // ——— Pasiūlymai ———
  proj(id: string): Project { const p = this.s.projects[id]; if (!p) bad('Projektas nerastas.'); return p; }
  defaultTerms(pr: Project, parties: string[]): Terms {
    const sc = this.on('shares') && pr.sc && parties.length === pr.n ? pr.sc : null; const eq = sc?.shares ?? split(100, parties.map(() => 1)); return { ...(sc?.pay ? { pay: { from: sc.pay.dir === 'toOwner' ? parties[1] : parties[0], to: sc.pay.dir === 'toOwner' ? parties[0] : parties[1], amount: sc.pay.amount } } : {}), stakes: Object.fromEntries(parties.map((p, i) => [p, sc?.stakes[i] ?? pr.invest])), shares: Object.fromEntries(parties.map((p, i) => [p, eq[i]])), contract: false, contractPayer: 'split', deposit: 0, broker: null, guarantor: null, promise: 'none', managerId: pr.kind === 'recurring' ? pr.ownerId : null, buyout: 0, exitFee: 0 };
  }
  cleanTerms(pr: Project, parties: string[], x: any): Terms {
    const d = this.defaultTerms(pr, parties); x = x ?? {}; const S = pr.invest * pr.n; const idea = !!PROJECT[pr.tpl].idea;
    if (!this.on('shares')) return { ...d, promise: ['none', 'next', 'info', 'exclusive'].includes(x.promise) ? x.promise : 'none' };
    const stakes: Record<string, number> = {}, shares: Record<string, number> = {};
    for (const [i, p] of parties.entries()) { const [min, max] = this.stakeRange(pr, i); void idea; stakes[p] = int(x.stakes?.[p] ?? d.stakes[p], min, max, 'Įdedama suma'); shares[p] = int(x.shares?.[p] ?? d.shares[p], 5, 90, 'Pelno dalis'); }
    if (sum(Object.values(stakes)) !== S) bad(`Kartu turite įdėti ${eur(S)}.`); if (sum(Object.values(shares)) !== 100) bad('Visos pelno dalys kartu turi būti 100 %.');
    const t: Terms = { ...d, stakes, shares, pay: null }; const pay = x.pay === undefined ? d.pay : x.pay; if (pay?.amount) { if (!parties.includes(pay.from) || !parties.includes(pay.to) || pay.from === pay.to) bad('Pasirink, kas kam sumoka.'); t.pay = { from: pay.from, to: pay.to, amount: int(pay.amount, 10, 1500, 'Mokėjimas iš karto') }; } t.promise = ['none', 'next', 'info', 'exclusive'].includes(x.promise) ? x.promise : 'none';
    if (x.contract) { if (!this.on('contracts')) bad('Oficialios sutartys atsidarys vėliau.'); t.contract = true; t.contractPayer = parties.includes(x.contractPayer) ? x.contractPayer : 'split'; }
    if (x.deposit && !t.contract) { if (!this.on('deposits')) bad('Užstatai atsidarys vėliau.'); t.deposit = int(x.deposit, 0, 500, 'Užstatas'); }
    if (x.broker?.id && x.broker.amount > 0) { if (!this.on('broker')) bad('Atlygis tarpininkui atsidarys vėliau.'); this.P(x.broker.id); if (parties.includes(x.broker.id)) bad('Tarpininkas negali pats dalyvauti sandoryje.'); t.broker = { id: x.broker.id, amount: int(x.broker.amount, 10, 300, 'Komisiniai') }; }
    if (x.guarantor?.id && !t.contract) { if (!this.on('guarantor')) bad('Garantai atsidarys vėliau.'); this.P(x.guarantor.id); if (parties.includes(x.guarantor.id)) bad('Garantas negali pats dalyvauti sandoryje.'); if (!parties.includes(x.guarantor.forId)) bad('Pasirink, už kurį dalyvį garantuojama.'); t.guarantor = { id: x.guarantor.id, forId: x.guarantor.forId, amount: int(x.guarantor.amount, 50, 500, 'Garantija'), fee: int(x.guarantor.fee, 0, 300, 'Atlygis garantui') }; }
    if (pr.kind === 'recurring') { t.managerId = parties.includes(x.managerId) ? x.managerId : pr.ownerId; t.buyout = x.buyout ? int(x.buyout, Math.round(S * .5), S * 3, 'Išpirkimo vertė') : 0; t.exitFee = int(x.exitFee ?? 0, 0, 30, 'Pasitraukimo mokestis'); }
    return t;
  }
  stakeRange(pr: Project, i: number): [number, number] { const S = pr.invest * pr.n, sc = this.on('shares') ? pr.sc : undefined; return [sc?.min?.[i] ?? (PROJECT[pr.tpl].idea && i === 0 ? 0 : Math.round(pr.invest * .2)), sc?.max?.[i] ?? S]; }
  /** Ar visi turi pinigų įprastoms šio projekto sąlygoms. */
  affords(pr: Project, parties: string[], extra = 0) { const t = this.defaultTerms(pr, parties); return parties.every(p => this.cash(p) >= this.costs({ projectId: pr.id, parties, terms: t }, p, false).total + extra); }
  contractFee(pr: Project, parties: string[], lawyer?: string) {
    let f = Math.max(BAL.contractMin, Math.round(pr.profit * BAL.contractPct)); if (parties.some(p => this.s.players[p].rep < BAL.lowRep)) f = Math.round(f * BAL.lowRepContract); f = Math.round(f * this.ev('contract'));
    if (lawyer && this.s.players[lawyer]?.uses > 0) f = Math.max(0, f - BAL.lawyerCap); return f;
  }
  premium(pr: Project, stake: number) { return pr.risk === 'low' || pr.kind === 'recurring' ? 0 : Math.max(5, Math.round(stake * BAL.insurancePct * this.ev('insurance'))); }
  /** Visos vieno dalyvio išlaidos pasirašant: rezervuojama ir negrąžinama dalis. */
  costs(o: { projectId: string; parties: string[]; terms: Terms; lawyerId?: string }, pid: string, insure: boolean) {
    const pr = this.proj(o.projectId), t = o.terms, i = o.parties.indexOf(pid); const fee = t.contract ? this.contractFee(pr, o.parties, o.lawyerId) : 0;
    const feeShare = !t.contract ? 0 : t.contractPayer === 'split' ? split(fee, o.parties.map(() => 1))[i] : t.contractPayer === pid ? fee : 0;
    const broker = t.broker ? split(t.broker.amount, o.parties.map(() => 1))[i] : 0; const gfee = t.guarantor?.forId === pid ? t.guarantor.fee : 0; const ins = insure ? this.premium(pr, t.stakes[pid]) : 0; const pay = t.pay?.from === pid ? t.pay.amount : 0;
    return { stake: t.stakes[pid], deposit: t.deposit, fee: feeShare, broker, gfee, ins, pay, total: t.stakes[pid] + t.deposit + feeShare + broker + gfee + ins + pay };
  }
  checkParties(pr: Project, parties: string[]) {
    const s = this.s; if (new Set(parties).size !== parties.length || parties.length !== pr.n) bad(`Šiam projektui reikia ${pr.n} skirtingų žmonių.`); if (!parties.includes(pr.ownerId)) bad('Sandoryje turi dalyvauti projekto savininkas.'); if (pr.only && parties.some(p => !pr.only!.includes(p))) bad('Šis užsakymas skirtas tik tiems, kurie praeitą raundą dirbo kartu.');
    for (const p of parties) { const q = this.P(p); if (q.rep < pr.minRep) bad(`Šiam projektui reikia bent ${pr.minRep} reputacijos. ${q.alias} tiek dar neturi.`);
      if (this.hasPrimary(p) && !(parties.length === 2 && this.dealCount(p) === 1 && parties.includes(this.lone() ?? ''))) bad(`${q.alias} šį raundą jau turi sandorį.`); }
    const g = s.groups; if (this.isSecond(parties)) return; if (Object.keys(g).length && new Set(parties.map(p => g[p])).size > 1) bad('Šį raundą partnerius parinko mokytojas. Tarkis su savo grupe.');
  }
  /** Antras sandoris visada sudaromas su oficialia sutartimi: slaptas sprendimas per raundą būna tik vienas. */
  termsFor(pr: Project, parties: string[], x: any): Terms { const t = this.cleanTerms(pr, parties, x); if (this.isSecond(parties)) { t.contract = true; t.deposit = 0; t.guarantor = null; if (parties.includes(x?.contractPayer)) t.contractPayer = x.contractPayer; } return t; }
  needNeg() { if (this.s.phase !== 'negotiate') bad('Tai galėsi padaryti, kai prasidės derybos.'); if (this.s.pausedAt) bad('Žaidimas pristabdytas. Palauk mokytojo.'); }
  offer(id: string): Offer { const o = this.s.offers[id]; if (!o) bad('Pasiūlymas nerastas.'); if (o.status !== 'open') bad('Šis pasiūlymas nebegalioja.'); return o; }
  makeOffer(pid: string, pr: Project, parties: string[], terms: Terms, now: number, insure = false, auto = false): Offer {
    const id = this.uid('o'); const o: Offer = { id, projectId: pr.id, fromId: pid, parties, terms, version: 1, lastBy: pid, accepted: auto ? {} : { [pid]: true }, insure: { [pid]: insure }, status: 'open', createdAt: now, expiresAt: Math.min(this.s.endsAt!, now + this.s.settings.offerTtlSec * 1000), round: this.s.round, asks: [], counters: 0 }; if (auto) o.auto = true;
    this.s.offers[id] = o; return o;
  }
  signers(o: Offer) { return o.terms.guarantor ? [...o.parties, o.terms.guarantor.id] : o.parties; }
  closeOffer(o: Offer, st: Offer['status'], note: string, by?: string) { o.status = st; o.closeNote = note; if (by) o.closedBy = by; }
  tryActivate(o: Offer, now: number) {
    if (!this.signers(o).every(p => o.accepted[p])) return null; const s = this.s, pr = this.proj(o.projectId), t = o.terms;
    if (pr.used) bad('Šis projektas jau panaudotas.'); this.checkParties(pr, o.parties); if (this.isSecond(o.parties) && !t.contract) bad('Antram sandoriui būtina oficiali sutartis. Atnaujinkite pasiūlymą.'); const had = o.parties.filter(p => this.hasPrimary(p));
    const c = Object.fromEntries(o.parties.map(p => [p, this.costs(o, p, !!o.insure[p])]));
    for (const p of o.parties) if (this.cash(p) < c[p].total) bad(p === o.lastBy ? 'Tau nepakanka pinigų.' : `${s.players[p].alias} dabar neturi tiek pinigų.`);
    if (t.guarantor && this.cash(t.guarantor.id) < t.guarantor.amount) bad('Garantui nepakanka pinigų.');
    const did = this.uid('d'), title = PROJECT[pr.tpl].title; let fee = 0; const feeShare: Record<string, number> = {};
    for (const p of o.parties) {
      const k = c[p], st = s.players[p].stats; this.post('reserve', `Pinigai atidėti sandoriui: ${title}`, [['c:' + p, -k.stake], ['r:' + p, k.stake]], now, did); if (k.deposit) this.post('deposit', `Atidėtas užstatas: ${title}`, [['c:' + p, -k.deposit], ['r:' + p, k.deposit]], now, did);
      if (k.fee) { this.post('expense', `Sutarties mokestis: ${title}`, [['c:' + p, -k.fee], ['w:contracts', k.fee]], now, did); st.contractFees += k.fee; } fee += k.fee; feeShare[p] = k.fee;
      if (k.ins) { this.post('insurance', `Draudimas: ${title}`, [['c:' + p, -k.ins], ['w:insurance', k.ins]], now, did); st.insuranceFees += k.ins; st.insuredDeals++; }
      if (k.broker) { this.post('transfer', `Atlygis tarpininkui: ${title}`, [['c:' + p, -k.broker], ['c:' + t.broker!.id, k.broker]], now, did); s.players[t.broker!.id].stats.brokerEarned += k.broker; }
      if (k.pay) { this.post('transfer', `Sutartas mokėjimas iš karto: ${title}`, [['c:' + p, -k.pay], ['c:' + t.pay!.to, k.pay]], now, did); this.note(t.pay!.to, 'money', 'Gavai pinigų iš karto', [`${s.players[p].alias} sumokėjo ${eur(k.pay)}. Šie pinigai lieka tau, kad ir kaip baigtųsi projektas.`]); }
      if (k.gfee) this.post('transfer', `Atlygis garantui: ${title}`, [['c:' + p, -k.gfee], ['c:' + t.guarantor!.id, k.gfee]], now, did);
    }
    if (t.guarantor) this.post('reserve', `Garantija: ${title}`, [['c:' + t.guarantor.id, -t.guarantor.amount], ['r:' + t.guarantor.id, t.guarantor.amount]], now, did);
    if (t.contract && o.lawyerId && s.players[o.lawyerId]?.uses > 0) { const l = s.players[o.lawyerId]; l.uses--; l.stats.abilityUsed++; this.note(l.id, 'ability', 'Gebėjimas panaudotas', ['Sutartis tapo pigesnė.']); }
    let sm = 1, nb = 0; const mults: { k: string; m: number }[] = []; if (pr.sc?.roles && o.parties.some(p => pr.sc!.roles!.includes(s.players[p].role))) { sm *= 1.2; mults.push({ k: 'Projekte dalyvavo žmogus, kuris tai moka', m: 1.2 }); } if (pr.sc?.type === 'skubu') { const q = now <= s.phaseStart + (s.endsAt! - s.phaseStart) / 2; sm *= q ? 1.15 : .9; mults.push({ k: q ? 'Susitarėte greitai' : 'Užsakovui teko ilgai laukti', m: q ? 1.15 : .9 }); }
    if (pr.sc?.need && t.pay?.to === pr.ownerId && t.pay.amount >= pr.sc.need.amount) { nb = pr.sc.need.bonus; this.post('reward', `Laiku gauti pinigai: ${title}`, [['c:' + pr.ownerId, nb], ['w:rewards', -nb]], now, did); this.note(pr.ownerId, 'money', 'Spėjai laiku', [`Gavai pinigų iš karto, todėl uždirbai papildomus ${eur(nb)}.`]); }
    if (pr.style) { const s0 = sm; sm = 1; const sh = Object.values(t.shares); const st = pr.style;
      if (st === 'rastas') sm = t.contract ? 1.1 : .85; if (st === 'rysys') sm = o.parties.every((a, i) => o.parties.slice(i + 1).every(b => this.coopBefore(a, b))) ? 1.15 : .9; if (st === 'lygybe') sm = Math.max(...sh) - Math.min(...sh) <= 10 ? 1.1 : .9; if (st === 'uzuomina') sm = o.counters > 0 ? 1.1 : .9; if (st === 'greitis') sm = now <= s.phaseStart + (s.endsAt! - s.phaseStart) / 2 ? 1.15 : .9; if (sm !== 1) mults.push({ k: sm > 1 ? 'Užsakovui patiko, kaip susitarėte' : 'Užsakovui nepatiko, kaip susitarėte', m: sm }); sm *= s0; }
    o.parties.forEach(p => { const q = s.players[p]; (q.sharesGot ??= []).push(Math.round(t.shares[p] * o.parties.length)); if (o.fromId !== p && !o.counters) q.firsts = (q.firsts ?? 0) + 1; if (Object.values(s.offers).filter(z => z.round === s.round && z.id !== o.id && z.parties.includes(p)).length) q.bestOf = (q.bestOf ?? 0) + 1; });
    const d: Deal = { id: did, offerId: o.id, projectId: pr.id, round: s.round, parties: [...o.parties], terms: t, insured: o.parties.filter(p => c[p].ins > 0), prem: Object.fromEntries(o.parties.map(p => [p, c[p].ins])), fee, feeShare, choices: {}, auto: {}, status: 'active', signedAt: now, styleMult: sm, mults, needBonus: nb, alts: Object.fromEntries(o.parties.map(p => [p, had.includes(p) ? 0 : s.players[p].alt.amount])) }; s.deals[did] = d;
    this.closeOffer(o, 'signed', 'Pasirašyta'); pr.used = true; if (pr.choiceGroup) Object.values(s.projects).forEach(x => { if (x.choiceGroup === pr.choiceGroup) x.used = true; }); this.lockPrimary(o.parties, pr.id);
    for (const b of s.brokerPairs) if (b.round === s.round && o.parties.includes(b.a) && o.parties.includes(b.b)) { const amt = clamp(r10(pr.profit * .15), 100, 250); this.post('reward', 'Atlygis už tarpininkavimą', [['c:' + b.by, amt], ['w:rewards', -amt]], now, did); s.players[b.by].stats.brokerEarned += amt; b.round = -1; this.note(b.by, 'ability', 'Sandoris pavyko', [`Žaidėjai, kuriuos supažindinai, susitarė. Gavai ${eur(amt)}.`]); }
    o.parties.forEach(p => this.note(p, 'signed', 'Sandoris sudarytas', [title, t.contract ? 'Turite sutartį, todėl pelnas bus padalytas, kaip sutarta.' : 'Susitarėte žodžiu. Raundo pabaigoje slapta nuspręsi, ar laikytis pažado.']));
    return d;
  }
  lockPrimary(ids: string[], projectId?: string) {
    const s = this.s; ids.forEach(p => { s.players[p].altAccepted = false; s.players[p].wantMatch = false; });
    for (const o of Object.values(s.offers)) if (o.status === 'open' && (o.projectId === projectId || o.parties.some(p => ids.includes(p)))) this.closeOffer(o, 'cancelled', 'Kažkas jau susitarė su kitu žaidėju.');
    for (const x of Object.values(s.sides)) if (x.status === 'open' && x.kind === 'trade' && (ids.includes(x.fromId) || ids.includes(x.toId))) x.status = 'cancelled';
  }

  // ——— Sandorių baigtis ———
  /** Bendra dviejų ir trijų žaidėjų formulė. actual – tikrasis grynasis pelnas (neigiamas, jei projektas nepavyko). */
  static outcome(parties: string[], stakes: Record<string, number>, shares: Record<string, number>, betrayers: string[], actual: number): Record<string, number> {
    const S = sum(parties.map(p => stakes[p])), net: Record<string, number> = {}; const vic = parties.filter(p => !betrayers.includes(p));
    if (betrayers.length === parties.length) { parties.forEach(p => (net[p] = -Math.round(stakes[p] / 2))); return net; }
    if (!betrayers.length) { const parts = actual >= 0 ? split(actual, parties.map(p => shares[p])) : split(-actual, parties.map(p => stakes[p])).map(x => -x); parties.forEach((p, i) => (net[p] = parts[i])); return net; }
    vic.forEach(p => (net[p] = -stakes[p])); const vs = sum(vic.map(p => stakes[p])); const f = actual < 0 && S ? -actual / S : 0;
    const pot = split(Math.max(0, actual) + Math.round(vs * (1 - f)), betrayers.map(() => 1)); betrayers.forEach((p, i) => (net[p] = pot[i] - Math.round(stakes[p] * f))); return net;
  }
  actualProfit(pr: Project, d?: Deal) {
    const t = PROJECT[pr.tpl], S = pr.invest * pr.n; if (pr.truth.fail) return { a: -Math.round(S * pr.truth.lossFrac), ev: 1, bonus: 0 };
    const ev = this.sectorMult(t.sector, t.trait === 'sezonas'); const rb = Math.max(0, ...this.evs().map(e => e.repeatBonus ?? 0)); const bonus = d && rb && d.parties.every((a, i) => d.parties.slice(i + 1).every(b => this.coopBefore(a, b))) ? rb : 0;
    return { a: Math.round(pr.profit * pr.truth.factor * ev * (d?.styleMult ?? 1) * (1 + bonus)), ev, bonus };
  }
  truthText(p: Project) {
    if (p.kind === 'recurring') return p.truth.fail ? `verslui seksis prastai. Pajamos bus apie ${eur(p.income * .55)} per raundą, nors skelbiama ${eur(p.income)}.` : `tikros pajamos bus apie ${eur(p.income * p.truth.factor)} per raundą (skelbiama ${eur(p.income)}).`;
    return p.truth.fail ? `projektas nepavyks. Prarasite ${Math.round(p.truth.lossFrac * 100)} % įdėtų pinigų.` : `projektas pavyks. Bendras pelnas bus ${eur(p.profit * p.truth.factor)}, jei jo nepakeis miesto naujienos (skelbiama ${eur(p.profit)}).`;
  }
  /** Kodėl tikras pelnas skiriasi nuo skelbto. Eilučių suma visada lygi skirtumui. */
  why(pr: Project, d: Deal, a: number, ev: number, bonus: number): { t: string; d: number }[] {
    const T = PROJECT[pr.tpl]; if (pr.truth.fail) return [{ t: 'Projektas nepavyko, todėl pelno nebuvo', d: -pr.profit }, { t: 'Prarasta dalis įdėtų pinigų', d: a }];
    const seas = T.trait === 'sezonas'; const evn = this.evs().filter(e => (e.sectors?.[T.sector as never] ?? 1) * (e.all ?? 1) !== 1).map(e => `„${e.title}“`).join(', ');
    const steps: [string, number][] = [[pr.truth.factor >= 1 ? 'Pirkėjų buvo daugiau, nei tikėtasi' : 'Pirkėjų buvo mažiau, nei tikėtasi', pr.truth.factor], [`Miesto naujiena ${evn}${seas ? '. Sezoninį darbą ji veikia stipriau' : ''}`, ev], ...(d.mults ?? [{ k: 'Kaip susitarėte su užsakovu', m: d.styleMult }]).map(x => [x.k, x.m] as [string, number]), ['Dirbote kartu ne pirmą kartą', 1 + bonus]];
    let cur = pr.profit; const out: { t: string; d: number }[] = []; for (const [t, m] of steps) { const nx = cur * m; const dd = Math.round(nx) - Math.round(cur); if (dd) out.push({ t, d: dd }); cur = nx; } const diff = a - pr.profit - sum(out.map(x => x.d)); if (diff) { if (out.length) out.at(-1)!.d += diff; else out.push({ t: 'Apvalinimas', d: diff }); } return out;
  }
  settleDeal(d: Deal, now: number) {
    const s = this.s, pr = this.proj(d.projectId), t = PROJECT[pr.tpl], T = d.terms; const lead = this.ranking()[0];
    const betr = T.contract ? [] : d.parties.filter(p => d.choices[p] === 'b'); const vic = d.parties.filter(p => !betr.includes(p)); const { a, ev, bonus } = this.actualProfit(pr, d); const S = pr.invest * pr.n;
    let net: Record<string, number>, assetId: string | undefined, total: number, coopTotal: number; const ins: Record<string, number> = {}, dep: Record<string, number> = {};
    if (pr.kind === 'recurring') {
      net = {}; coopTotal = pr.profit;
      if (betr.length === d.parties.length) { d.parties.forEach(p => { net[p] = -Math.round(T.stakes[p] / 2); }); d.parties.forEach(p => this.post('loss', `Verslas neatidarytas: ${t.title}`, [['r:' + p, -T.stakes[p]], ['c:' + p, T.stakes[p] + net[p]], ['w:projects', -net[p]]], now, d.id)); total = sum(Object.values(net)); }
      else {
        const own = betr.length ? betr : d.parties; const pct = betr.length ? split(100, betr.map(() => 1)) : own.map(p => T.shares[p]);
        d.parties.forEach(p => { net[p] = betr.length && !betr.includes(p) ? -T.stakes[p] : 0; this.post('invest', betr.length ? (betr.includes(p) ? `Visas verslas atiteko tau: ${t.title}` : `Prarasti įdėti pinigai: ${t.title}`) : `Atidarytas verslas: ${t.title}`, [['r:' + p, -T.stakes[p]], ['w:invest', T.stakes[p]]], now, d.id); });
        if (betr.length) { const g = split(sum(vic.map(p => T.stakes[p])), betr.map(() => 1)); betr.forEach((p, i) => (net[p] = g[i])); }
        const costs = betr.length ? own.map(p => T.stakes[p]) : own.map(p => T.stakes[p]);
        assetId = this.uid('a'); s.assets[assetId] = { id: assetId, name: t.title, tpl: t.id, kind: pr.term ? 'fixed' : 'permanent', sector: t.sector, risk: pr.risk, income: pr.income, upkeep: 0, term: pr.term, paid: 0, bought: s.round, ref: S, valueIdx: 1, quality: pr.truth.fail ? .55 : pr.truth.factor, owners: own.map((p, i) => ({ id: p, pct: pct[i], cost: costs[i], received: 0 })), managerId: betr.length ? betr[0] : T.managerId, manage: 'normal', buyout: T.buyout, exitFee: T.exitFee, lastIncome: 0, active: true, history: [] };
        total = 0;
      }
    } else {
      net = Game.outcome(d.parties, T.stakes, T.shares, betr, a); total = sum(Object.values(net)); coopTotal = a;
      for (const p of d.parties) {
        const st = T.stakes[p], n = net[p]; const back = st + Math.min(0, n);
        this.post('principal', `Grįžo tavo pinigai: ${t.title}`, [['r:' + p, -back], ['c:' + p, back]], now, d.id); if (n < 0) this.post('loss', `Nuostolis: ${t.title}`, [['r:' + p, n], ['w:projects', -n]], now, d.id); if (n > 0) this.post('profit', `Pelnas: ${t.title}`, [['c:' + p, n], ['w:projects', -n]], now, d.id);
        // Draudimas dengia tik verslo nesėkmės nuostolį, ne išdavystę.
        const mkt = a < 0 ? Math.min(-Math.min(0, n), Math.round(st * pr.truth.lossFrac)) : 0; const cover = d.insured.includes(p) || s.players[p].shieldRound === s.round;
        if (cover && mkt > 0) { const pay = Math.round(mkt * BAL.insuranceCover); ins[p] = pay; this.post('insurance', `Draudimas grąžino: ${t.title}`, [['c:' + p, pay], ['w:insurance', -pay]], now, d.id); s.players[p].stats.insurancePaid += pay; }
      }
    }
    if (T.deposit) for (const p of d.parties) {
      if (!betr.includes(p)) { this.post('deposit', `Grąžintas užstatas: ${t.title}`, [['r:' + p, -T.deposit], ['c:' + p, T.deposit]], now, d.id); continue; }
      dep[p] = (dep[p] ?? 0) - T.deposit; if (!vic.length) { this.post('deposit', `Prarastas užstatas: ${t.title}`, [['r:' + p, -T.deposit], ['w:deposits', T.deposit]], now, d.id); continue; }
      split(T.deposit, vic.map(() => 1)).forEach((x, i) => { this.post('deposit', `Partnerio užstatas: ${t.title}`, [['r:' + p, -x], ['c:' + vic[i], x]], now, d.id); dep[vic[i]] = (dep[vic[i]] ?? 0) + x; });
    }
    if (T.guarantor) { const g = T.guarantor; if (betr.includes(g.forId) && vic.length) split(g.amount, vic.map(() => 1)).forEach((x, i) => { this.post('transfer', `Garantas sumokėjo: ${t.title}`, [['r:' + g.id, -x], ['c:' + vic[i], x]], now, d.id); dep[vic[i]] = (dep[vic[i]] ?? 0) + x; }); else this.post('release', `Grąžinta garantija: ${t.title}`, [['r:' + g.id, -g.amount], ['c:' + g.id, g.amount]], now, d.id); }
    if (pr.sc?.follow && !betr.length) (s.follow ??= []).push({ owner: pr.ownerId, only: [...d.parties] });
    d.status = 'settled'; const prev = Object.values(s.deals).filter(x => x.status === 'settled' && x.id !== d.id);
    d.result = { net, insurance: ins, deposit: dep, actual: a, failed: pr.truth.fail, betrayers: betr, coopTotal, total, eventMult: ev, bonus }; if (assetId) d.result.assetId = assetId; if (pr.kind === 'once') d.result.why = this.why(pr, d, a, ev, bonus);
    // Reputacija ir statistika
    const allCoop = !betr.length;
    for (const p of d.parties) {
      const q = s.players[p], st = q.stats, others = d.parties.filter(x => x !== p), isB = betr.includes(p); const met = (o: string) => prev.filter(x => x.parties.includes(o) && x.parties.includes(p)); const good = (x: Deal, o: string) => !x.result!.betrayers.includes(p) && !x.result!.betrayers.includes(o);
      st.dealsDone++; others.forEach(o => { if (!st.partners.includes(o)) st.partners.push(o); }); st.sectors.push(t.sector); if (T.contract) st.protectedDeals++;
      if (!isB && !T.contract) { this.rep(p, BAL.repCoop, 'Laikytas pažadas'); st.coop++; }
      if (isB) { const all = betr.length === d.parties.length; this.rep(p, (all ? BAL.repMutual : vic.length > 1 ? BAL.repBetrayTwo : BAL.repBetray) * this.ev('repBetray'), all ? 'Abu sulaužė pažadą' : 'Sulaužytas pažadas'); if (all) st.mutualBetray++; else st.betray++; if (others.some(o => met(o).some(x => good(x, o)))) st.betrayedKnown++; } else if (betr.length) st.betrayed++;
      if (allCoop) {
        if (!T.contract && others.some(o => met(o).some(x => good(x, o)))) this.rep(p, BAL.repRepeat, 'Dirbote kartu ne pirmą kartą'); others.forEach(o => st.coopPartners.push(o)); if (others.includes(lead)) st.coopWithLeader++; if (others.some(o => { const m = met(o).sort((x, y) => y.round - x.round)[0]; return m && !good(m, o); })) st.restored++;
        if (d.parties.length === 3 && a > 0) st.threeDeals++; if (a > 0) st.valueCreated += pr.kind === 'once' ? a : 0; if (a > 0 && pr.kind === 'once' && T.shares[p] > st.maxShare) st.maxShare = T.shares[p]; if (a > 0 && t.trait === 'prestizas') this.rep(p, 3, 'Projektas, apie kurį kalba miestas');
        if (prev.some(x => x.round === d.round - 1 && x.terms.promise === 'next' && x.parties.includes(p) && others.some(o => x.parties.includes(o)))) this.rep(p, BAL.repPromise, 'Pažadėjai dirbti kartu ir tai padarei');
      }
      const fin = net[p] + (ins[p] ?? 0) + (dep[p] ?? 0) - d.feeShare[p] + (T.pay ? (T.pay.to === p ? T.pay.amount : T.pay.from === p ? -T.pay.amount : 0) : 0); if (net[p] > 0 && (pr.risk === 'high' || pr.risk === 'extreme')) st.highWins++; if (net[p] < 0) st.lossRounds++; st.dealProfit += net[p]; st.maxDealProfit = Math.max(st.maxDealProfit, net[p]); if (q.alt.amount) st.batnaRatio = Math.max(st.batnaRatio, fin / q.alt.amount);
    }
  }
  settleTrade(t: import('./types.ts').TradeDeal, now: number) {
    const s = this.s, wage = t.fixed + Math.round(t.actual * t.bonusPct / 100); const a = t.actual - wage, b = wage - t.cost; t.net = { [t.payerId]: a, [t.sellerId]: b }; const nm = t.kind === 'salary' ? 'Darbo sutartis' : 'Pirkimas ir pardavimas';
    for (const [p, n] of Object.entries(t.net)) { const amt = Math.max(n, -this.cash(p)); this.post(t.kind === 'salary' && p === t.sellerId ? 'wage' : amt >= 0 ? 'profit' : 'loss', nm, [['c:' + p, amt], ['w:trade', -amt]], now, t.id); const st = s.players[p].stats; st.tradesDone++; st.dealProfit += n; st.maxDealProfit = Math.max(st.maxDealProfit, n); if (s.players[p].alt.amount) st.batnaRatio = Math.max(st.batnaRatio, n / s.players[p].alt.amount); this.note(p, 'result', t.kind === 'salary' ? 'Darbas atliktas' : 'Prekė parduota', [`Tavo pelnas: ${eurS(n)}`]); }
  }
  closeAuction(a: Auction, now: number) {
    if (a.done) return; a.done = true; const s = this.s; const top = [...a.bids].sort((x, y) => y.amount - x.amount || x.at - y.at)[0];
    if (a.type === 'sealed') a.bids.forEach(b => { if (b !== top) this.post('release', `Grąžintas statymas: ${a.name}`, [['r:' + b.id, -b.amount], ['c:' + b.id, b.amount]], now, a.id); });
    if (!top) return; a.winnerId = top.id; a.price = top.amount; this.post('invest', `Laimėtas aukcionas: ${a.name}`, [['r:' + top.id, -top.amount], ['w:invest', top.amount]], now, a.id);
    const id = this.uid('a'); s.assets[id] = { id, name: a.name, tpl: a.tpl, kind: a.kind, sector: a.sector, risk: a.risk, income: a.income, upkeep: 0, term: a.term, paid: 0, bought: s.round, ref: Math.min(a.ref, top.amount), valueIdx: 1, quality: a.quality, owners: [{ id: top.id, pct: 100, cost: top.amount, received: 0 }], managerId: top.id, manage: 'normal', buyout: 0, exitFee: 0, lastIncome: 0, active: true, history: [] };
    s.players[top.id].stats.auctionsWon++; this.note(top.id, 'signed', 'Aukcionas laimėtas', [a.name, `Kaina: ${eur(top.amount)}`]); s.news.push({ round: s.round, at: now, text: `Aukcione parduota: „${a.name}“ už ${eur(top.amount)}.` });
  }

  endNegotiate(now: number) {
    const s = this.s; for (const o of Object.values(s.offers)) if (o.status === 'open') this.closeOffer(o, 'expired', 'Laikas baigėsi.'); for (const x of Object.values(s.sides)) if (x.status === 'open') x.status = 'expired'; for (const a of Object.values(s.auctions)) this.closeAuction(a, now);
    const need = Object.values(s.deals).some(d => d.round === s.round && !d.terms.contract); if (need) this.setPhase('decide', s.settings.decideSec, now); else this.settleRound(now);
  }
  settleRound(now: number) {
    const s = this.s;
    for (const d of Object.values(s.deals)) if (d.status === 'active') { if (!d.terms.contract) d.parties.forEach(p => { if (!d.choices[p]) { d.choices[p] = 'c'; d.auto[p] = true; } }); this.settleDeal(d, now); }
    for (const t of Object.values(s.trades)) if (t.round === s.round && !t.net) this.settleTrade(t, now);
    for (const p of this.active) if (!this.hasPrimary(p.id)) { this.post('alt', `Atsarginis pasiūlymas: ${p.alt.title}`, [['c:' + p.id, p.alt.amount], ['w:alt', -p.alt.amount]], now); p.stats.altTaken++; }
    this.checkMissions(); this.setPhase('reveal', s.settings.revealSec, now);
  }
  afterReveal(now: number) {
    const s = this.s; if (s.round >= s.realEnd) return this.finish(now); if (s.settings.midBreakAfter && s.round === s.settings.midBreakAfter && s.settings.midBreakSec > 0) return this.setPhase('midbreak', s.settings.midBreakSec, now); this.startRound(now);
  }
  finish(now: number) {
    const s = this.s; this.dueLoans(now, true); s.phase = 'final'; this.checkMissions();
    for (const p of this.active) if (p.missionDone) this.post('reward', `Įvykdyta misija: ${MISSION[p.missionId].title}`, [['c:' + p.id, MISSION[p.missionId].reward], ['w:rewards', -MISSION[p.missionId].reward]], now);
    s.finalNw = {}; for (const p of this.active) { const b = this.breakdown(p.id), m = p.missionDone ? MISSION[p.missionId].reward : 0; s.finalNw[p.id] = { cash: b.cash + b.reserved - m, business: b.assets, receivable: b.receivable, debt: b.debt, mission: m, total: b.total }; p.nwHistory.push(b.total); }
    this.setPhase('final', s.settings.finalSec, now);
  }
  advance(now: number) {
    switch (this.s.phase) { case 'lobby': return this.startGame(now); case 'tutorial': case 'midbreak': return this.startRound(now); case 'negotiate': return this.endNegotiate(now); case 'decide': return this.settleRound(now); case 'reveal': return this.afterReveal(now); case 'final': return this.setPhase('reflection', this.s.settings.reflectionSec, now); default: bad('Žaidimas jau baigtas.'); }
  }

  /** Kviečiama kas ~0,5 s. Grąžina true, jei būsena pasikeitė. */
  tick(now: number): boolean {
    const s = this.s; if (s.pausedAt) return false; let ch = false;
    if (s.phase === 'negotiate') {
      for (const o of Object.values(s.offers)) if (o.status === 'open' && now >= o.expiresAt) { this.closeOffer(o, 'expired', 'Pasiūlymo laikas baigėsi.'); ch = true; }
      for (const x of Object.values(s.sides)) if (x.status === 'open' && now >= x.expiresAt) { x.status = 'expired'; ch = true; }
      for (const a of Object.values(s.auctions)) if (!a.done && now >= a.endsAt) { this.closeAuction(a, now); ch = true; }
    }
    if (this.tickLive(now)) ch = true;
    if (s.tips.auto && s.tips.mode === 'tips' && s.phase !== 'lobby' && now - s.tips.changedAt >= TIP_SEC * 1000) { this.nextTip(1, now); ch = true; }
    if (s.endsAt && now >= s.endsAt && s.phase !== 'reflection') { this.advance(now); ch = true; }
    return ch;
  }
  // ——— Klausimai klasei ———
  liveMetric(m: NonNullable<LiveQ['metric']>): number {
    const s = this.s, ds = Object.values(s.deals).filter(d => d.round === s.round); const pct = (a: number, b: number) => (b ? Math.round(a / b * 100) : 0); const eqd = (d: Deal) => { const v = Object.values(d.terms.shares); return Math.max(...v) - Math.min(...v) <= 1; };
    switch (m) {
      case 'coop': { const c = ds.filter(d => d.result && !d.terms.contract).flatMap(d => d.parties.map(p => !d.result!.betrayers.includes(p))); return pct(c.filter(Boolean).length, c.length); }
      case 'equal': return pct(ds.filter(eqd).length, ds.length); case 'unequal': return ds.filter(d => !eqd(d)).length; case 'failed': return ds.filter(d => d.result?.failed && s.projects[d.projectId].kind === 'once').length;
      case 'business': return Object.values(s.assets).filter(a => a.bought === s.round).length; case 'safe': return pct(ds.filter(d => d.terms.contract || d.terms.deposit || d.insured.length).length, ds.length);
      case 'counters': return sum(Object.values(s.offers).filter(o => o.round === s.round).map(o => o.counters)); case 'newpairs': return ds.filter(d => !Object.values(s.deals).some(z => z.round < d.round && d.parties.filter(p => z.parties.includes(p)).length > 1)).length;
    }
  }
  /** Teisingas spėjimo variantas pagal tikrą rezultatą. */
  liveAnswer(q: LiveQ): number | null { if (q.kind !== 'guess' || this.s.phase !== 'reveal' && this.s.phase !== 'midbreak') return null; const v = this.liveMetric(q.metric!); if (!Object.values(this.s.deals).some(d => d.round === this.s.round && d.result)) return null; return q.metric === 'coop' ? (v < 50 ? 0 : v < 75 ? 1 : v < 95 ? 2 : 3) : q.metric === 'equal' ? (v < 25 ? 0 : v < 50 ? 1 : v < 75 ? 2 : 3) : q.metric === 'business' ? (v < 3 ? 0 : v < 6 ? 1 : 2) : q.metric === 'safe' ? (v === 0 ? 0 : v < 50 ? 1 : 2) : v === 0 ? 0 : v < 3 ? 1 : 2; }
  private tickLive(now: number): boolean {
    const s = this.s, l = s.live; if (!l) return false; const q = LIVEQ[l.id]; let ch = false; if (l.open && l.endsAt && now >= l.endsAt) { l.open = false; l.show = q.kind !== 'guess'; ch = true; }
    if (q.kind === 'goal' && l.open) { if (s.phase !== 'negotiate') { l.open = false; ch = true; } else if (this.liveMetric(q.metric!) - l.from >= q.target!(this.active.length)) { l.open = false; l.done = true; ch = true; if ((s.goalsPaid ?? 0) < 2) { s.goalsPaid = (s.goalsPaid ?? 0) + 1; this.active.forEach(p => { this.post('reward', 'Klasės užduotis įvykdyta', [['c:' + p.id, 20], ['w:rewards', -20]], now); this.note(p.id, 'money', 'Klasės užduotis įvykdyta', ['Visi gavote po 20 €.']); }); } } }
    if (q.kind === 'guess' && l.open && s.phase === 'reveal') { l.open = false; ch = true; } if (q.kind === 'guess' && !l.show && this.liveAnswer(q) !== null) { l.show = true; ch = true; }
    if (s.phase === 'negotiate' && l.round !== s.round) { s.live = null; ch = true; } return ch;
  }

  // ——— Projektoriaus patarimai ———
  tipDeck(): string[] {
    const s = this.s; if (s.tips.topic) return TIPS.filter(t => t.topic === s.tips.topic).map(t => t.id); if (s.phase === 'lobby' || s.phase === 'tutorial') return TIPS.filter(t => t.topic === 'pasitikejimas').map(t => t.id); if (s.phase === 'midbreak' || s.phase === 'final' || s.phase === 'reflection') return TIPS.filter(t => t.cat === 'PAGALVOK').map(t => t.id);
    const th = theme(s.settings.mode, Math.max(1, s.round)); const by = th.topics.map((t: Topic) => TIPS.filter(x => x.topic === t)); const out: string[] = []; for (let i = 0; out.length < 8 && i < 8; i++) for (const l of by) if (l[i] && out.length < 8) out.push(l[i].id); return out;
  }
  currentTip(): string { return this.s.tips.queue[0] ?? this.tipDeck()[((this.s.tips.idx % this.tipDeck().length) + this.tipDeck().length) % this.tipDeck().length]; }
  nextTip(d: 1 | -1, now: number) {
    const t = this.s.tips; if (t.queue.length) t.queue.shift(); else t.idx += d; t.changedAt = now; t.mode = 'tips';
    // Patarimas pagal tai, kas vyksta klasėje – ne dažniau kaip kas trečią kartą.
    if (d > 0 && !t.topic && this.s.phase === 'negotiate' && Math.abs(t.idx) % 3 === 2) { const x = this.dynamicTip(); if (x) { t.queue.push(x); t.idx++; } }
  }
  dynamicTip(): string | null {
    const s = this.s, ds = Object.values(s.deals).filter(d => d.round >= s.round - 1); if (ds.length < 3) return null; const find = (ti: string) => TIPS.find(t => t.key === ti)!.id; const c: string[] = [];
    if (ds.filter(d => d.insured.length).length / ds.length > .35) c.push(find('draudimas')); const sec: Record<string, number> = {}; Object.values(s.assets).forEach(a => { sec[a.sector] = (sec[a.sector] ?? 0) + 1; }); const tot = sum(Object.values(sec)); if (tot >= 4 && Math.max(...Object.values(sec)) / tot > .4) c.push(find('skirtingi'));
    if (this.on('shares') && ds.filter(d => { const v = Object.values(d.terms.shares); return Math.max(...v) - Math.min(...v) <= 1; }).length / ds.length > .6) c.push(find('lygu')); if (ds.filter(d => d.result?.betrayers.length).length / ds.length > .3) c.push(find('etika')); if (ds.filter(d => d.terms.contract).length / ds.length > .5) c.push(find('sutartis'));
    const poor = this.active.filter(p => this.cash(p.id) < 300).length; if (poor / Math.max(1, this.active.length) > .3) c.push(find('laisvi')); return c.length ? this.pick(c) : null;
  }

  // ——— Veiksmai ———
  act(who: Actor, type: string, x: any, aid: string, now: number): any {
    const key = who.kind === 'teacher' ? 'T' : who.id; const done = (this.s.done[key] ??= []); if (aid && done.includes(aid)) return { duplicate: true };
    const snap = this.atomic ? snapshot(this.s) : null;
    try { const r = who.kind === 'teacher' ? this.teacher(type, x ?? {}, now) : this.player(who.id, type, x ?? {}, now); if (aid) { const d = (this.s.done[key] ??= []); d.push(aid); if (d.length > 60) d.splice(0, d.length - 60); } return r ?? {}; }
    catch (e) { if (snap) this.s = snap; throw e; }
  }

  private newDoc(pid: string, type: string, subject: string, title: string, text: string) { const id = this.uid('f'); this.s.docs[id] = { id, type, subject, title, text, round: this.s.round, key: `${type}:${subject}:${this.s.round}` }; this.P(pid).docs.push(id); return id; }
  hasDoc(pid: string, type: string, subject: string) { return this.P(pid).docs.some(d => this.s.docs[d].key === `${type}:${subject}:${this.s.round}`); }
  visibleProject(pid: string, id: string) { const p = this.proj(id); if (p.round !== this.s.round) bad('Šis projektas jau nebegalioja.'); if (p.ownerId !== pid && !(p.sc && SCENARIO[p.sc.type].open) && !Object.values(this.s.offers).some(o => o.projectId === id && o.parties.includes(pid))) bad('Šio projekto dar nematai.'); return p; }
  makeInfo(pid: string, type: string, target: string): { title: string; text: string } {
    const s = this.s, D = INFOD[type]; if (!D) bad('Tokio dokumento nėra.'); const q = D.target === 'player' ? this.P(target) : null; if (q && q.id === pid) bad('Pasirink kitą žaidėją.');
    switch (type) {
      case 'last1': case 'last3': { const d = this.decisions(q!.id).slice(0, type === 'last1' ? 1 : 3); if (!d.length) bad('Šis žaidėjas dar nebaigė nė vieno sandorio.'); return { title: `${q!.alias}: ${type === 'last1' ? 'paskutinis sprendimas' : 'paskutiniai sprendimai'}`, text: d.map(z => `${z.round} raundas, „${z.project}“: ${z.what}`).join('\n') }; }
      case 'value': { const p = this.visibleProject(pid, target); return { title: `Tikras pelnas: ${PROJECT[p.tpl].title}`, text: 'Patikrinome: ' + this.truthText(p) }; }
      case 'altx': { const n = Object.values(s.offers).filter(o => o.status === 'open' && o.parties.includes(q!.id) && !o.parties.includes(pid)).length; return { title: `${q!.alias}: kiti pasiūlymai`, text: `Be atsarginio pasiūlymo dar turi ${kiek(n, 'galiojantį pasiūlymą', 'galiojančius pasiūlymus', 'galiojančių pasiūlymų')}, kuriame tu nedalyvauji.`.replace('kuriame', n === 1 ? 'kuriame' : 'kuriuose') }; }
      case 'altv': return { title: `${q!.alias}: atsarginis pasiūlymas`, text: `Jei su niekuo nesusitars, šį raundą gaus ${eur(q!.alt.amount)}.` };
      case 'role': if (q!.roleShown) bad('Šis vaidmuo jau matomas visiems.'); return { title: `${q!.alias}: vaidmuo`, text: `${ROLE[q!.role].name}. ${ROLE[q!.role].ability}` };
      case 'mission': if (!q!.missionId) bad('Misijos šiame žaidime išjungtos.'); return { title: `${q!.alias}: misijos užuomina`, text: MISSION[q!.missionId].clue };
      case 'event': { const e = s.schedule[s.round + 1]; return { title: `Prognozė: ${s.round + 1} raundas`, text: e ? `Laukia įvykis „${EVENT[e].title}“. ${this.eventLines(EVENT[e]).join('. ')}.` : 'Naujų miesto naujienų nesitikima.' }; }
      case 'uses': return { title: `${q!.alias}: kiek kartų dar gali naudoti gebėjimą`, text: `Savo gebėjimą dar gali panaudoti ${kiek(q!.uses, 'kartą', 'kartus', 'kartų')}.` };
      case 'profit': { const a = s.assets[target]; if (!a?.active) bad('Toks verslas neveikia.'); if (!a.history.length) bad('Šis verslas dar neturi pajamų istorijos.'); return { title: `Pajamos: ${a.name}`, text: `Pajamos pagal raundus: ${a.history.map(eur).join(', ')}. Dabar vertas ${eur(this.assetValue(a))}.` }; }
      default: { const l = s.listings[target]; if (!l || l.round !== s.round) bad('Tokios investicijos rinkoje nėra.'); const t = INVEST[l.tpl]; const upcoming = [1, 2].map(k => s.schedule[s.round + k]).filter(e => e && (EVENT[e].sectors?.[t.sector] || EVENT[e].all)); return { title: `Rizika: ${t.title}`, text: t.kind === 'alternative' ? `Vertė per raundą gali keistis maždaug nuo −7 % iki +${l.risk === 'high' ? 27 : 17} %.` : `Vidutiniškai uždirbs apie ${eur(l.income * l.quality)} per raundą (skelbiama ${eur(l.income)}). Pajamos gali keistis: ${t.kind === 'variable' ? 'didelis: ±50 %' : 'nedidelis: ±10 %'}. Per artimiausius 2 raundus sektorių ${upcoming.length ? 'paveiks rinkos įvykis' : 'rinkos įvykiai neveiks'}.` }; }
    }
  }
  eventLines(e: EventDef): string[] { const f = (m: number) => `${m >= 1 ? '+' : '−'}${Math.abs(Math.round((m - 1) * 100))}\u00a0%`; const l: string[] = []; if (e.all) l.push(`Visų verslų pajamos ${f(e.all)}`); for (const k in e.sectors) l.push(`${SECTOR[k as never]}: pajamos ${f((e.sectors as any)[k])}`); for (const k in e.value) l.push(`${SECTOR[k as never]}: turto vertė ${f((e.value as any)[k])}`); return [...l, ...(e.rules ?? [])]; }

  private player(pid: string, type: string, x: any, now: number): any {
    const s = this.s, me = this.P(pid);
    if (s.pausedAt && !['avatar', 'ready', 'revealRole'].includes(type)) bad('Žaidimas pristabdytas. Palauk mokytojo.');
    switch (type) {
      case 'avatar': { if (x.avatar) me.avatar = cleanAvatar(x.avatar); if (x.alias !== undefined && s.phase === 'lobby') { const a = String(x.alias).replace(/\s+/g, ' ').trim().slice(0, 22); if (!a) bad('Įrašyk vardą.'); if (this.active.some(p => p.id !== pid && p.alias.toLowerCase() === a.toLowerCase())) bad('Toks vardas jau užimtas.'); me.alias = a; } me.ready = true; return; }
      case 'tutorial': me.tutorialDone = true; return;
      case 'revealRole': me.roleShown = true; return;
      case 'alt': this.needNeg(); if (this.hasPrimary(pid)) bad('Jau turi sandorį, todėl atsarginio pasiūlymo šį raundą nebėra.'); me.altAccepted = !!x.on; if (x.on) me.wantMatch = false; return;
      case 'match': { this.needNeg(); if (this.hasPrimary(pid)) bad('Jau turi sandorį.'); me.wantMatch = !!x.on; if (x.on) { me.altAccepted = false; if (!this.autoMatch(now, false)) this.matchLone(now, pid); } return; }
      case 'offerCreate': {
        this.needNeg(); const pr = this.proj(x.projectId); const open = pr.ownerId !== pid && !!pr.sc && !!SCENARIO[pr.sc.type].open; if (pr.ownerId !== pid && !open) bad('Gali siūlyti tik savo projektus.'); if (pr.round !== s.round || pr.used) bad('Šis projektas nebegalioja.');
        const parties = open ? [pr.ownerId, pid] : [pid, ...(Array.isArray(x.to) ? x.to.map(String) : [])]; if (open && Object.values(s.offers).some(o => o.status === 'open' && o.projectId === pr.id && o.parties.includes(pid))) bad('Dėl šio projekto jau deratės. Žiūrėk skiltyje „Pasiūlymai“.'); this.checkParties(pr, parties); const terms = this.termsFor(pr, parties, x.terms);
        if (Object.values(s.offers).filter(o => o.status === 'open' && o.lastBy === pid).length >= 5) bad('Vienu metu gali laukti 5 atsakymų. Palauk arba atšauk vieną pasiūlymą.');
        const o0 = { projectId: pr.id, parties, terms }; if (x.insure && !this.on('insurance')) bad('Draudimas atsidarys vėliau.'); if (this.cash(pid) < this.costs(o0, pid, !!x.insure).total) bad('Šiam pasiūlymui tau nepakanka pinigų.');
        return { offerId: this.makeOffer(pid, pr, parties, terms, now, !!x.insure).id };
      }
      case 'offerCounter': {
        this.needNeg(); const o = this.offer(x.offerId); if (!o.parties.includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); if (x.version !== o.version) bad('Sąlygos ką tik pasikeitė. Peržiūrėk naują versiją.'); this.checkParties(this.proj(o.projectId), o.parties);
        const terms = this.termsFor(this.proj(o.projectId), o.parties, x.terms); if (x.insure && !this.on('insurance')) bad('Draudimas atsidarys vėliau.'); if (this.cash(pid) < this.costs({ ...o, terms }, pid, !!x.insure).total) bad('Šioms sąlygoms tau nepakanka pinigų.');
        o.prev = o.terms; o.terms = terms; o.version++; o.lastBy = pid; o.counters++; o.accepted = { [pid]: true }; o.insure[pid] = !!x.insure; o.asks = []; o.expiresAt = Math.min(s.endsAt!, now + s.settings.offerTtlSec * 1000); me.stats.counters++; return;
      }
      case 'offerAccept': {
        this.needNeg(); const o = this.offer(x.offerId); if (!this.signers(o).includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); if (x.version !== o.version) bad('Sąlygos ką tik pasikeitė. Peržiūrėk naują versiją.');
        if (o.parties.includes(pid)) { if (x.insure && !this.on('insurance')) bad('Draudimas atsidarys vėliau.'); if (this.hasPrimary(pid) && !this.isSecond(o.parties)) bad('Šį raundą jau turi sandorį.'); if (this.cash(pid) < this.costs(o, pid, !!x.insure).total) bad('Tau nepakanka pinigų.'); o.insure[pid] = !!x.insure; }
        else if (this.cash(pid) < o.terms.guarantor!.amount) bad('Garantijai tau nepakanka pinigų.');
        o.accepted[pid] = true; try { const d = this.tryActivate(o, now); return { signed: !!d, dealId: d?.id }; } catch (e) { delete o.accepted[pid]; throw e; }
      }
      case 'offerReject': { const o = this.offer(x.offerId); if (o.fromId !== pid) me.rejects = (me.rejects ?? 0) + 1; if (!this.signers(o).includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); const N: Record<string, string> = { alt: 'Turi geresnį pasiūlymą.', share: 'Netinka pelno dalis.', risk: 'Per didelė rizika.', trust: 'Norėtų saugesnio susitarimo.', later: 'Šį kartą ne, gal kitą raundą.' }; this.closeOffer(o, o.lastBy === pid || o.fromId === pid ? 'cancelled' : 'rejected', N[x.reason] ?? 'Atsisakyta.', pid); return; }
      case 'offerAsk': { this.needNeg(); const o = this.offer(x.offerId); if (!o.parties.includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); if (!['share', 'stake', 'contract', 'deposit', 'talk'].includes(x.ask)) bad('Nežinomas prašymas.'); o.asks = [...o.asks.filter(a => a.by !== pid), { by: pid, ask: x.ask }]; return; }
      case 'decide': { if (s.phase !== 'decide') bad('Dabar spręsti dar nereikia.'); const d = this.myDeal(pid); if (!d || d.terms.contract) bad('Neturi sandorio, dėl kurio reikia spręsti.'); if (d!.choices[pid]) bad('Jau nusprendei. Pakeisti nebegalima.'); d!.choices[pid] = x.choice === 'b' ? 'b' : 'c'; const all = Object.values(s.deals).filter(z => z.round === s.round && !z.terms.contract).every(z => z.parties.every(p => z.choices[p])); if (all) this.settleRound(now); return; }
      case 'invest': {
        this.needNeg(); const l: Listing = s.listings[x.listingId]; if (!l || l.round !== s.round) bad('Šio pasiūlymo jau nebėra.'); if (l.stock < 1) bad('Kažkas buvo greitesnis. Šis verslas jau parduotas.'); if (me.investedRound === s.round) bad('Per raundą gali nusipirkti vieną verslą.'); if (this.cash(pid) < l.cost) bad('Tau nepakanka pinigų.');
        const t = INVEST[l.tpl]; l.stock--; me.investedRound = s.round; this.post('invest', `Nupirktas verslas: ${t.title}`, [['c:' + pid, -l.cost], ['w:invest', l.cost]], now, l.id); const id = this.uid('a');
        s.assets[id] = { id, name: t.title, tpl: t.id, kind: t.kind, sector: t.sector, risk: t.risk, income: l.income, upkeep: 0, term: l.term, paid: 0, bought: s.round, ref: l.cost, valueIdx: 1, quality: l.quality, owners: [{ id: pid, pct: 100, cost: l.cost, received: 0 }], managerId: pid, manage: 'normal', buyout: 0, exitFee: 0, lastIncome: 0, active: true, history: [] }; this.checkMissions(); return { assetId: id };
      }
      case 'sellAsset': {
        this.needNeg(); const a = s.assets[x.assetId]; const pct = a?.active ? this.shareOf(a, pid) : 0; if (!pct) bad('Šio verslo neturi.'); if (a.bought === s.round) bad('Parduoti galėsi nuo kito raundo.'); if (Object.values(s.loans).some(l => l.collateral === a.id && l.borrowerId === pid && l.status === 'active')) bad('Šis verslas įkeistas už paskolą.');
        const price = this.sellPrice(a, pct); const mates = a.owners.filter(o => o.id !== pid && o.id !== 'bank'); const fee = mates.length ? Math.round(price * a.exitFee / 100) : 0; const cost = a.owners.find(o => o.id === pid)!.cost;
        this.post('sale', `Parduota bankui: ${a.name}`, [['c:' + pid, price - fee], ['w:sale', -price], ...(fee ? split(fee, mates.map(m => m.pct)).map((v, i) => ['c:' + mates[i].id, v] as [string, number]) : [])], now, a.id); this.moveShare(a, pid, 'bank', pct, price); me.stats.shareProfit += price - fee - cost; return { price: price - fee };
      }
      case 'manage': { const a = s.assets[x.assetId]; if (!a?.active || a.managerId !== pid) bad('Šio verslo nevaldai.'); if (!['stable', 'normal', 'growth'].includes(x.mode)) bad('Nežinomas valdymo būdas.'); a.manage = x.mode; return; }
      case 'buyout': {
        this.needNeg(); const a = s.assets[x.assetId]; if (!a?.active || a.managerId !== pid || !a.buyout) bad('Dėl šio verslo išpirkimo nebuvote susitarę.'); if (a.bought >= s.round) bad('Išpirkti galima nuo kito raundo.'); const o = a.owners.filter(z => z.id !== pid && z.id !== 'bank'); if (!o.length) bad('Verslas jau tavo.');
        if (o.some(z => Object.values(s.loans).some(l => l.collateral === a.id && l.borrowerId === z.id && l.status === 'active'))) bad('Partnerio dalis įkeista paskolai.'); const pr = o.map(z => Math.round(a.buyout * z.pct / 100)); if (this.cash(pid) < sum(pr)) bad('Tau nepakanka pinigų.');
        o.forEach((z, i) => { this.post('sale', `Išpirkta verslo dalis: ${a.name}`, [['c:' + pid, -pr[i]], ['c:' + z.id, pr[i]]], now, a.id); this.moveShare(a, z.id, pid, z.pct, pr[i]); this.note(z.id, 'info', 'Tavo dalis išpirkta', [`${me.alias} pagal sutartį sumokėjo ${eur(pr[i])} už „${a.name}“ dalį.`]); }); return;
      }
      case 'sideCreate': case 'sideCounter': return this.side(pid, type, x, now);
      case 'sideAccept': return this.sideAccept(pid, x, now);
      case 'sideReject': { const o = s.sides[x.id]; if (!o || o.status !== 'open' || (o.toId !== pid && o.fromId !== pid)) bad('Pasiūlymas nebegalioja.'); o.status = o.fromId === pid ? 'cancelled' : 'rejected'; return; }
      case 'pay': { this.needNeg(); if (s.round < 2) bad('Pinigus kitiems galėsi pervesti nuo 2 raundo.'); const to = this.P(x.to); if (to.id === pid) bad('Sau pervesti negalima.'); const amt = int(x.amount, 10, BAL.giftPerRound); const spent = sum(s.ledger.filter(t => t.round === s.round && t.memo.startsWith('Pervesti pinigai') && t.p[0].a === 'c:' + pid).map(t => -t.p[0].d)); if (spent + amt > BAL.giftPerRound) bad(`Per raundą kitiems gali pervesti iki ${eur(BAL.giftPerRound)}.`); this.post('transfer', `Pervesti pinigai: ${me.alias} → ${to.alias}`, [['c:' + pid, -amt], ['c:' + to.id, amt]], now); this.note(to.id, 'money', 'Gavai pinigų', [`${me.alias} pervedė ${eur(amt)}.`]); return; }
      case 'bid': {
        this.needNeg(); const a = s.auctions[x.auctionId]; if (!a || a.done || now >= a.endsAt) bad('Aukcionas jau baigėsi.'); const amt = int(x.amount, a.start, 20000, 'Statymas'); const top = a.bids.at(-1), mine = a.bids.find(b => b.id === pid);
        if (a.type === 'open') {
          if (top && amt < top.amount + 20) bad(`Pasiūlyk bent ${eur(top.amount + 20)}.`); if (top?.id === pid) bad('Tavo suma ir taip didžiausia.'); if (this.cash(pid) < amt) bad('Tau nepakanka pinigų.');
          if (top) { this.post('release', `Grąžintas statymas: ${a.name}`, [['r:' + top.id, -top.amount], ['c:' + top.id, top.amount]], now, a.id); this.note(top.id, 'warn', 'Kažkas pasiūlė daugiau', [`„${a.name}“: dabar ${eur(amt)}.`]); } this.post('reserve', `Statymas: ${a.name}`, [['c:' + pid, -amt], ['r:' + pid, amt]], now, a.id); a.bids.push({ id: pid, amount: amt, at: now }); if (a.endsAt - now < 8000) a.endsAt = Math.min(s.endsAt! - 1000, now + 8000);
        } else { const old = mine?.amount ?? 0; if (this.cash(pid) + old < amt) bad('Tau nepakanka pinigų.'); if (mine) this.post('release', `Pakeistas statymas: ${a.name}`, [['r:' + pid, -old], ['c:' + pid, old]], now, a.id); this.post('reserve', `Uždaras statymas: ${a.name}`, [['c:' + pid, -amt], ['r:' + pid, amt]], now, a.id); if (mine) { mine.amount = amt; mine.at = now; } else a.bids.push({ id: pid, amount: amt, at: now }); } return;
      }
      case 'infoBuy': {
        this.needNeg(); if (!this.on('info') && !me.freeInfo) bad('Informacijos birža atsidarys vėliau.'); const D = INFOD[x.type]; if (!D) bad('Tokio dokumento nėra.'); const tg = String(x.target ?? ''); if (this.hasDoc(pid, x.type, tg)) bad('Šį dokumentą jau turi.'); const r = this.makeInfo(pid, x.type, tg); const price = me.freeInfo ? 0 : r10(D.price * this.ev('infoPrice'));
        if (this.cash(pid) < price) bad('Tau nepakanka pinigų.'); if (me.freeInfo) me.freeInfo--; else this.post('expense', `Informacija: ${D.title}`, [['c:' + pid, -price], ['w:info', price]], now); me.stats.infoBought++; return { docId: this.newDoc(pid, x.type, tg, r.title, r.text) };
      }
      case 'ability': return this.ability(me, x, now);
      case 'compensate': { const d = s.deals[x.dealId]; if (!d?.result || !d.result.betrayers.includes(pid) || d.compensated?.includes(pid)) bad('Už šį sandorį atlyginti nereikia.'); if (s.phase === 'final' || s.phase === 'reflection') bad('Žaidimas jau baigėsi.'); const v = d.parties.filter(p => !d.result!.betrayers.includes(p)); if (!v.length) bad('Šiame sandoryje niekas neprarado pinigų dėl tavęs.'); const am = v.map(p => Math.max(10, Math.round(-d.result!.net[p] / 2 / d.result!.betrayers.length))); if (this.cash(pid) < sum(am)) bad('Tau nepakanka pinigų.'); v.forEach((p, i) => { this.post('transfer', `Atlyginta žala: ${me.alias} → ${s.players[p].alias}`, [['c:' + pid, -am[i]], ['c:' + p, am[i]]], now, d.id); this.note(p, 'money', 'Partneris grąžino pinigų', [`${me.alias} grąžino tau ${eur(am[i])}.`]); }); (d.compensated ??= []).push(pid); me.stats.compensated++; this.rep(pid, BAL.repCompensate, 'Partneriui grąžinta dalis pinigų'); return; }
      case 'vote': { const l = s.live; if (!l || !l.open) bad('Balsavimas jau baigėsi.'); const q = LIVEQ[l!.id]; l!.votes[pid] = int(x.v, 0, q.opts.length - 1, 'Atsakymas'); return; }
      case 'predict': { if (s.phase !== 'reflection') bad('Klausimai bus žaidimo pabaigoje.'); const r = s.reflect ?? { idx: 0, show: false, votes: {} }; if (r.show) bad('Atsakymas jau parodytas.'); const q = this.final().questions[r.idx]; r.votes[pid] = int(x.v, 0, q.opts.length - 1, 'Atsakymas'); s.reflect = r; return; }
      case 'mini': {
        if (x.answer === undefined) { this.needNeg(); if (!this.hasPrimary(pid) && !me.altAccepted) bad('Uždavinys atsidarys, kai turėsi sandorį.'); if (me.mini?.round === s.round) return; const i = (s.order.indexOf(pid) * 5 + s.round) % MINIS.length; me.mini = { round: s.round, id: MINIS[i].id, rot: Math.floor(this.rnd() * 3) }; return; }
        const m = me.mini; if (!m || m.round !== s.round) bad('Šio uždavinio laikas baigėsi.'); if (m!.answer !== undefined) bad('Į šį klausimą jau atsakei.'); const q = MINIQ[m!.id]; m!.answer = int(x.answer, 0, q.opts.length - 1, 'Atsakymas'); m!.right = (m!.answer + m!.rot) % q.opts.length === q.ok; if (m!.right) this.post('reward', 'Išspręstas uždavinys', [['c:' + pid, MINI_PAY], ['w:rewards', -MINI_PAY]], now); return;
      }
      case 'bankLoan': { this.needNeg(); if (s.round < 2) bad('Bankas dirba nuo 2 raundo.'); if (Object.values(s.loans).some(l => l.lenderId === 'bank' && l.borrowerId === pid && (l.status === 'active' || l.status === 'overdue'))) bad('Pirmiausia grąžink ankstesnę banko paskolą.'); const amt = int(x.amount, 100, BAL.bankMax, 'Paskola'); const rate = Math.round(BAL.bankRate * this.ev('bankRate')); this.newLoan('bank', pid, amt, rate, s.round + BAL.bankRounds, null, now); return; }
      case 'repay': { this.needNeg(); const l = s.loans[x.loanId]; if (!l || l.borrowerId !== pid || (l.status !== 'active' && l.status !== 'overdue')) bad('Tokios paskolos neturi.'); if (this.cash(pid) < l.left) bad(`Reikia ${eur(l.left)} pinigų.`); this.payLoan(l, l.left, now); return; }
      default: bad('Nežinomas veiksmas.');
    }
  }
  newLoan(lender: string, borrower: string, principal: number, rate: number, dueRound: number, collateral: string | null, now: number) { const id = this.uid('k'); const due = principal + Math.round(principal * rate / 100); this.post('loan', lender === 'bank' ? 'Banko paskola' : `Paskola: ${this.s.players[lender].alias} → ${this.s.players[borrower].alias}`, [[lender === 'bank' ? 'w:bank' : 'c:' + lender, -principal], ['c:' + borrower, principal]], now, id); this.s.loans[id] = { id, lenderId: lender, borrowerId: borrower, principal, rate, due, dueRound, startRound: this.s.round, collateral, left: due, status: 'active' }; if (lender !== 'bank') this.s.players[lender].stats.loansGiven++; return id; }

  // Kiti dvišaliai pasiūlymai: verslo dalis, paskola, dokumentas, prekyba / atlyginimas
  private cleanSide(pid: string, to: string, kind: SideOffer['kind'], d: any): SideOffer['data'] {
    const s = this.s; d = d ?? {};
    if (kind === 'equity') { if (!this.on('equity')) bad('Verslo dalių prekyba atsidarys vėliau.'); const a = s.assets[d.assetId]; const seller = d.sellerId === to ? to : pid; if (!a?.active) bad('Toks verslas neveikia.'); const own = this.shareOf(a, seller); const pct = int(d.pct, 5, 100, 'Dalis'); if (own < pct) bad(`Pardavėjas turi tik ${own} % šio verslo.`); if (Object.values(s.loans).some(l => l.collateral === a.id && l.borrowerId === seller && l.status === 'active')) bad('Šis verslas įkeistas už paskolą.'); return { assetId: a.id, sellerId: seller, pct, price: int(d.price, 10, 20000, 'Kaina') }; }
    if (kind === 'loan') { if (!this.on('loans')) bad('Paskolos tarp žaidėjų atsidarys vėliau.'); const lender = d.lenderId === to ? to : pid, borrower = lender === pid ? to : pid; const c = d.collateral || null; if (c && !(s.assets[c]?.active && this.shareOf(s.assets[c], borrower))) bad('Pasiskolinęs žaidėjas šio verslo neturi.'); if (c && Object.values(s.loans).some(l => l.collateral === c && l.borrowerId === borrower && l.status === 'active')) bad('Šis verslas jau įkeistas.'); return { lenderId: lender, principal: int(d.principal, 50, 5000, 'Paskola'), rate: int(d.rate, 0, BAL.maxRate, 'Palūkanos'), dueRound: int(d.dueRound, s.round + 1, s.round + 4, 'Grąžinimo raundas'), collateral: c }; }
    if (kind === 'doc') { if (!this.on('info')) bad('Informacijos birža atsidarys vėliau.'); const seller = d.sellerId === to ? to : pid; const doc = s.docs[d.docId]; if (!doc || !this.P(seller).docs.includes(doc.id)) bad('Pardavėjas tokio dokumento neturi.'); if (this.P(seller === pid ? to : pid).docs.includes(doc.id)) bad('Pirkėjas šį dokumentą jau turi.'); return { docId: doc.id, sellerId: seller, price: int(d.price, 10, 500, 'Kaina') }; }
    if (kind === 'trade') { const a = s.cards[pid], b = s.cards[to]; if (!a || !b || a.side === b.side) bad('Vienas iš jūsų turi pirkti, kitas parduoti.'); if (this.hasPrimary(pid) || this.hasPrimary(to)) bad('Vienas iš jūsų šį raundą jau turi sandorį.'); if (Object.keys(s.groups).length && s.groups[pid] !== s.groups[to]) bad('Šį raundą partnerius parinko mokytojas.'); return { payerId: a.side === 'payer' ? pid : to, fixed: int(d.fixed, 0, 2000, a.kind === 'salary' ? 'Atlyginimas' : 'Kaina'), bonusPct: a.kind === 'salary' ? int(d.bonusPct ?? 0, 0, 40, 'Priedas') : 0 }; }
    return bad('Nežinomas pasiūlymas.');
  }
  private side(pid: string, type: string, x: any, now: number) {
    this.needNeg(); const s = this.s; const exp = Math.min(s.endsAt!, now + s.settings.offerTtlSec * 1000);
    if (type === 'sideCounter') { const o = s.sides[x.id]; if (!o || o.status !== 'open' || o.toId !== pid) bad('Pasiūlymas nebegalioja.'); const data = this.cleanSide(pid, o.fromId, o.kind, { ...o.data, ...x.data }); o.data = data; [o.fromId, o.toId] = [o.toId, o.fromId]; o.counters++; o.expiresAt = exp; this.P(pid).stats.counters++; return; }
    const to = this.P(x.to); if (to.id === pid) bad('Sau siūlyti negalima.'); const data = this.cleanSide(pid, to.id, x.kind, x.data); if (Object.values(s.sides).filter(o => o.status === 'open' && o.fromId === pid).length >= 6) bad('Per daug atvirų pasiūlymų.'); const id = this.uid('q'); s.sides[id] = { id, kind: x.kind, fromId: pid, toId: to.id, round: s.round, expiresAt: exp, status: 'open', counters: 0, data }; return { id };
  }
  private sideAccept(pid: string, x: any, now: number) {
    this.needNeg(); const s = this.s, o = s.sides[x.id]; if (!o || o.status !== 'open' || o.toId !== pid) bad('Pasiūlymas nebegalioja.'); if (x.counters !== undefined && x.counters !== o.counters) bad('Sąlygos ką tik pasikeitė.'); const d = this.cleanSide(o.fromId, o.toId, o.kind, o.data); const al = (i: string) => s.players[i].alias;
    if (o.kind === 'equity') { const buyer = d.sellerId === pid ? o.fromId : pid, a = s.assets[d.assetId!], sl = s.players[d.sellerId!]; if (this.cash(buyer) < d.price!) bad('Pirkėjui nepakanka pinigų.'); this.post('sale', `Verslo dalis ${d.pct} %: ${a.name} (${al(d.sellerId!)} → ${al(buyer)})`, [['c:' + buyer, -d.price!], ['c:' + d.sellerId, d.price!]], now, a.id); const c = this.moveShare(a, d.sellerId!, buyer, d.pct!, d.price!); sl.stats.sharesSold++; sl.stats.shareProfit += d.price! - c; }
    if (o.kind === 'loan') { const b = d.lenderId === pid ? o.fromId : pid; if (this.cash(d.lenderId!) < d.principal!) bad('Skolintojui nepakanka pinigų.'); this.newLoan(d.lenderId!, b, d.principal!, d.rate!, d.dueRound!, d.collateral ?? null, now); }
    if (o.kind === 'doc') { const buyer = d.sellerId === pid ? o.fromId : pid; if (this.cash(buyer) < d.price!) bad('Pirkėjui nepakanka pinigų.'); this.post('transfer', `Parduotas dokumentas: ${s.docs[d.docId!].title}`, [['c:' + buyer, -d.price!], ['c:' + d.sellerId, d.price!]], now); this.P(buyer).docs.push(d.docId!); const st = this.P(d.sellerId!).stats; st.infoEarned += d.price!; st.docsSold++; }
    if (o.kind === 'trade') { const seller = d.payerId === pid ? o.fromId : pid; const cp = s.cards[d.payerId!], cs = s.cards[seller]; const exp = d.fixed! + cp.value * d.bonusPct! / 100; if (exp > cp.value) bad('Už tiek pirkėjui neapsimoka. Pasiūlyk mažesnę sumą.'); const id = this.uid('t'); const actual = cp.kind === 'salary' ? r10(cp.value * (.85 + this.rnd() * .3)) : cp.value; s.trades[id] = { id, kind: cp.kind, payerId: d.payerId!, sellerId: seller, fixed: d.fixed!, bonusPct: d.bonusPct!, value: cp.value, cost: cs.kind === 'price' ? cs.value : 0, round: s.round, actual }; this.lockPrimary([d.payerId!, seller]); [d.payerId!, seller].forEach(p => this.note(p, 'signed', cp.kind === 'salary' ? 'Darbo sutartis pasirašyta' : 'Prekyba sutarta', [`${cp.kind === 'salary' ? 'Atlyginimas' : 'Kaina'}: ${eur(d.fixed!)}${d.bonusPct ? ` ir ${d.bonusPct} % priedas` : ''}`])); }
    o.status = 'signed'; this.note(o.fromId, 'signed', 'Pasiūlymas priimtas', [`${al(pid)} sutiko su tavo sąlygomis.`]); this.checkMissions();
  }

  private ability(me: Player, x: any, now: number) {
    const s = this.s, pid = me.id; this.needNeg(); if (!this.on('abilities')) bad('Gebėjimai atsidarys vėliau.'); if (me.uses < 1) bad('Visus gebėjimo kartus jau panaudojai.'); let msg = '', docId: string | undefined; const extra = 'Tavo gebėjimas';
    switch (me.role) {
      case 'analitikas': { if (this.hasDoc(pid, 'value', x.target)) bad('Šio projekto vertę jau žinai.'); const r = this.makeInfo(pid, 'value', x.target); docId = this.newDoc(pid, 'value', x.target, r.title, r.text); break; }
      case 'detektyvas': { if (this.hasDoc(pid, 'last3', x.target)) bad('Šią ataskaitą jau turi.'); const r = this.makeInfo(pid, 'last3', x.target); docId = this.newDoc(pid, 'last3', x.target, r.title, r.text); break; }
      case 'teisininkas': { const o = this.offer(x.target); if (!o.parties.includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); if (!o.terms.contract) bad('Pirmiausia pasiūlyme pasirink oficialią sutartį.'); if (o.lawyerId === pid) bad('Mokestis jau sumažintas.'); o.lawyerId = pid; return { msg: 'Sutartis nemokama. Gebėjimo kartas nusiskaičiuos tik tada, kai pasirašysite.' }; }
      case 'draudikas': { const q = this.P(x.target); if (q.shieldRound === s.round) bad('Šis žaidėjas jau apdraustas.'); q.shieldRound = s.round; if (q.id !== pid) this.note(q.id, 'ability', 'Tave apdraudė', [`${me.alias} tave apdraudė. Jei projektas šį raundą nepavyks, atgausi 75 % nuostolio.`]); msg = `${q.alias}: apsauga galioja iki raundo pabaigos.`; break; }
      case 'derybininkas': { const o = this.offer(x.target); if (!o.parties.includes(pid)) bad('Šis pasiūlymas skirtas ne tau.'); if (o.expiresAt >= s.endsAt!) bad('Pasiūlymas ir taip galioja iki derybų pabaigos.'); o.expiresAt = Math.min(s.endsAt!, o.expiresAt + 30000); msg = 'Pasiūlymas pratęstas 30 sekundžių.'; break; }
      case 'investuotojas': { const p = this.makeProject(pid, { risk: me.rep >= RISK.high.minRep ? 'high' : 'medium', extra }); msg = `Naujas projektas: „${PROJECT[p.tpl].title}“.`; break; }
      case 'zurnalistas': { const d = s.deals[x.target]; if (!d?.result) bad('Pasirink užbaigtą sandorį.'); const t = `„${PROJECT[s.projects[d.projectId].tpl].title}“, ${d.round} raundas: ${d.terms.contract ? 'partneriai pasirašė oficialią sutartį' : d.result!.betrayers.length ? (d.result!.betrayers.length === d.parties.length ? 'žodžio nesilaikė nė vienas partneris' : 'ne visi partneriai laikėsi žodžio') : 'visi partneriai laikėsi žodžio'}.`; if (s.news.some(n => n.text.endsWith(t))) bad('Apie šį sandorį jau parašyta.'); s.news.push({ round: s.round, at: now, text: 'Žurnalistas patikrino. ' + t }); this.post('reward', 'Žurnalisto honoraras', [['c:' + pid, 40], ['w:rewards', -40]], now); msg = 'Naujieną mato visa klasė. Gavai 40 € honorarą.'; break; }
      case 'auditorius': { const r = this.makeInfo(pid, 'altx', x.target); const q = this.P(x.target); docId = this.newDoc(pid, 'altx', x.target, r.title, `${r.text} Atsarginis pasiūlymas ${q.alt.amount >= 200 ? 'yra 200 € arba daugiau' : 'mažesnis nei 200 €'}.`); break; }
      case 'diplomatas': { const p = this.makeProject(pid, { n: 3, risk: this.progress() > .4 && me.rep >= RISK.high.minRep ? 'high' : 'medium', extra }); msg = `Naujas projektas trims: „${PROJECT[p.tpl].title}“.`; break; }
      case 'strategas': { if (this.hasDoc(pid, 'mission', x.target)) bad('Šią užuominą jau turi.'); const r = this.makeInfo(pid, 'mission', x.target); docId = this.newDoc(pid, 'mission', x.target, r.title, r.text); break; }
      case 'ekonomistas': { if (this.hasDoc(pid, 'event', '')) bad('Šią prognozę jau turi.'); const r = this.makeInfo(pid, 'event', ''); docId = this.newDoc(pid, 'event', '', r.title, r.text); break; }
      case 'tarpininkas': { const [a, b] = [this.P(x.target), this.P(x.target2)]; if (a.id === b.id || a.id === pid || b.id === pid) bad('Pasirink du skirtingus kitus žaidėjus.'); if (this.hasPrimary(a.id) || this.hasPrimary(b.id)) bad('Vienas iš jų jau turi sandorį.'); s.brokerPairs.push({ by: pid, a: a.id, b: b.id, round: s.round }); [a, b].forEach((p, i) => this.note(p.id, 'ability', 'Kažkas nori jus supažindinti', [`${me.alias} siūlo tau pasikalbėti su: ${[b, a][i].alias}.`])); msg = 'Supažindinai. Jei jie šį raundą susitars, gausi atlygį.'; break; }
      case 'konsultantas': { if (this.hasPrimary(pid)) bad('Jau turi sandorį, todėl atsarginio pasiūlymo šį raundą nereikės.'); if (x.used) bad(''); const add = Math.min(150, r10(me.alt.amount * .5)); if (me.alt.text.endsWith('(padidinta)')) bad('Šį raundą jau padidinai.'); me.alt = { ...me.alt, amount: me.alt.amount + add, text: me.alt.text + ' (padidinta)' }; msg = `Tavo atsarginis pasiūlymas dabar ${eur(me.alt.amount)}.`; break; }
      case 'verslininkas': { const g = this.uid('g'); const hi = me.rep >= RISK.high.minRep && this.progress() > .3 ? 'high' : 'medium'; this.makeProject(pid, { risk: 'medium', extra, group: g }); this.makeProject(pid, { risk: hi, extra, group: g }); msg = 'Gavai du naujus projektus. Įgyvendinti galėsi vieną.'; break; }
      case 'vadybininkas': { const p = this.proj(x.target); if (p.ownerId !== pid || p.round !== s.round || p.used) bad('Pasirink savo šio raundo projektą.'); if (p.discounted) bad('Šis projektas jau atpigintas.'); if (Object.values(s.offers).some(o => o.projectId === p.id && o.status === 'open')) bad('Pirmiausia atšauk išsiųstus šio projekto pasiūlymus.'); const cut = Math.min(200, r10(p.invest * .25)); const f = (p.invest - cut) / p.invest; p.invest -= cut; p.discounted = true; if (p.sc) { const S = p.invest * p.n, st = p.sc.stakes.map(z => r10(z * f)); const big = st.indexOf(Math.max(...st)); st[big] += S - sum(st); if (p.sc.max) p.sc.max = p.sc.max.map((z, i) => (i === 0 ? st[0] : S)); p.sc.stakes = st; } msg = `Dabar projektui kartu reikia ${eur(p.invest * p.n)}.`; break; }
      case 'informatorius': { const type = String(x.type ?? ''), tg = String(x.target ?? ''); if (!INFOD[type]) bad('Pasirink, kurį dokumentą nori gauti.'); if (this.hasDoc(pid, type, tg)) bad('Šį dokumentą jau turi.'); const r = this.makeInfo(pid, type, tg); docId = this.newDoc(pid, type, tg, r.title, r.text); me.stats.infoBought++; break; }
    }
    me.uses--; me.stats.abilityUsed++; this.checkMissions(); return { msg, docId };
  }

  /** Suporuoja partnerio ieškančius žaidėjus. everyone – visus, kurie dar neturi sandorio (mokytojo veiksmas). */
  autoMatch(now: number, everyone: boolean): number {
    const s = this.s; const free = this.shuffle(this.active.filter(p => !this.hasPrimary(p.id) && (everyone ? !p.altAccepted : p.wantMatch)).map(p => p.id)); let n = 0; const g = Object.keys(s.groups).length > 0;
    while (free.length >= 2) {
      const a = free.shift()!; let mates: string[]; if (g) { const m = free.filter(z => s.groups[z] === s.groups[a]); if (!m.length) continue; mates = m; m.forEach(z => free.splice(free.indexOf(z), 1)); } else mates = free.splice(0, free.length === 2 ? 2 : 1);
      const grp = [a, ...mates]; let pr = Object.values(s.projects).filter(p => p.round === s.round && !p.used && p.kind === 'once' && grp.includes(p.ownerId) && p.n === grp.length && (!p.only || grp.every(z => p.only!.includes(z))) && grp.every(z => s.players[z].rep >= p.minRep) && this.affords(p, [p.ownerId, ...grp.filter(z => z !== p.ownerId)])).sort((p, q) => q.profit - p.profit).find(p => p.risk !== 'extreme');
      if (!pr) { pr = this.makeProject(a, { risk: grp.every(z => this.cash(z) >= 260) ? 'medium' : 'low', n: grp.length as 2 | 3 }); if (pr.n !== grp.length) continue; }
      const parties = [pr.ownerId, ...grp.filter(z => z !== pr!.ownerId)]; this.makeOffer(pr.ownerId, pr, parties, this.defaultTerms(pr, parties), now, false, true); n++; grp.forEach(z => { s.players[z].wantMatch = false; this.note(z, 'info', 'Radome tau partnerį', [`Pasikalbėk su: ${grp.filter(q => q !== z).map(q => s.players[q].alias).join(', ')}. Jo pasiūlymas jau pas tave.`]); });
    } return n;
  }

  /** Vienam likusiam žaidėjui parenka jau susitarusį partnerį antram sandoriui. */
  matchLone(now: number, only?: string): boolean {
    const s = this.s, a = this.lone(); if (!a || (only && only !== a)) return false; if (Object.values(s.offers).some(o => o.status === 'open' && o.parties.includes(a) && this.isSecond(o.parties))) return true;
    const own = Object.values(s.projects).filter(p => p.round === s.round && !p.used && p.ownerId === a && p.n === 2 && p.kind === 'once' && p.risk !== 'extreme').sort((p, q) => q.profit - p.profit);
    const fits = (p: Project) => { const fee = this.contractFee(p, [a]); return s.players[a].rep >= p.minRep ? this.active.filter(z => z.id !== a && z.connected && this.dealCount(z.id) === 1 && z.rep >= p.minRep && (!p.only || p.only.includes(z.id)) && this.affords(p, [a, z.id], fee)) : []; };
    let pr = own.find(p => fits(p).length); if (!pr) { pr = this.makeProject(a, { risk: 'low', n: 2 }); if (!fits(pr).length) { pr.used = true; return false; } }
    const b = this.pick(fits(pr)).id, parties = [a, b]; this.makeOffer(a, pr, parties, this.termsFor(pr, parties, {}), now, false, true); s.players[a].wantMatch = false;
    this.note(a, 'info', 'Radome tau partnerį', [`Pasikalbėk su: ${s.players[b].alias}. Jo pasiūlymas jau pas tave.`]); this.note(b, 'info', 'Gali sudaryti antrą sandorį', [`${s.players[a].alias} liko be partnerio. Gali sutikti arba pasiūlyti kitaip.`]); return true;
  }

  // ——— Mokytojo veiksmai ———
  private teacher(type: string, x: any, now: number): any {
    const s = this.s;
    switch (type) {
      case 'settings': if (s.phase !== 'lobby') { const c = Game.cleanSettings({ ...s.settings, ...x.settings, mode: s.settings.mode, rounds: s.settings.rounds, startCash: s.settings.startCash, ending: s.settings.ending }); s.settings = c; return; } { const o = s.settings.startCash; s.settings = Game.cleanSettings(x.settings); s.realEnd = s.settings.rounds; const df = s.settings.startCash - o; if (df) this.active.forEach(p => this.post('start', 'Pakeisti pinigai pradžiai', [['c:' + p.id, df], ['w:start', -df]], now)); this.active.forEach(p => { p.uses = ROLE[p.role][s.settings.mode]; }); } return;
      case 'start': return this.startGame(now);
      case 'next': if (s.pausedAt) this.teacher('resume', {}, now); return this.advance(now);
      case 'pause': if (s.pausedAt) return; if (!s.endsAt) bad('Dabar laikas neskaičiuojamas, todėl stabdyti nereikia.'); s.pausedAt = now; return;
      case 'resume': { if (!s.pausedAt) return; const d = now - s.pausedAt; s.pausedAt = null; if (s.endsAt) s.endsAt += d; s.phaseStart += d; s.tips.changedAt += d; if (s.live?.open) { s.live.startedAt += d; if (s.live.endsAt) s.live.endsAt += d; } Object.values(s.offers).forEach(o => { if (o.status === 'open') o.expiresAt += d; }); Object.values(s.sides).forEach(o => { if (o.status === 'open') o.expiresAt += d; }); Object.values(s.auctions).forEach(a => { if (!a.done) a.endsAt += d; }); return; }
      case 'extend': { if (!s.endsAt) bad('Dabar laikas neskaičiuojamas.'); const sec = int(x.sec, -300, 600, 'Laikas'); s.endsAt = Math.max((s.pausedAt ?? now) + 5000, s.endsAt! + sec * 1000); return; }
      case 'autoGroup': this.needNeg(); { const n = this.autoMatch(now, true); return { groups: n || +this.matchLone(now) }; }
      case 'rename': { const p = this.P(x.id); const a = String(x.alias ?? '').replace(/\s+/g, ' ').trim().slice(0, 22); if (!a) bad('Įrašyk vardą.'); if (this.active.some(q => q.id !== p.id && q.alias.toLowerCase() === a.toLowerCase())) bad('Toks vardas jau užimtas.'); p.alias = a; return; }
      case 'remove': { const p = this.P(x.id); if (this.hasPrimary(p.id) && (s.phase === 'negotiate' || s.phase === 'decide')) bad('Žaidėjas šį raundą turi sandorį. Pašalinti galėsite raundui pasibaigus.'); if (Object.values(s.auctions).some(a => !a.done && a.bids.some(b => b.id === p.id))) bad('Žaidėjas dalyvauja aukcione. Palauk, kol jis baigsis.'); Object.values(s.offers).forEach(o => { if (o.status === 'open' && this.signers(o).includes(p.id)) this.closeOffer(o, 'cancelled', 'Žaidėjas paliko žaidimą.'); }); Object.values(s.sides).forEach(o => { if (o.status === 'open' && (o.fromId === p.id || o.toId === p.id)) o.status = 'cancelled'; }); p.removed = true; return; }
      case 'event': { if (x.id && !EVENT[x.id]) bad('Tokios naujienos nėra.'); const r = s.round + 1; if (s.phase === 'lobby') bad('Naujieną galėsite pasirinkti prasidėjus žaidimui.'); if (r > s.settings.rounds) bad('Kito raundo nebebus.'); s.schedule[r] = x.id || null; for (const id in s.docs) { const d = s.docs[id]; if (d.type === 'event' && d.round === s.round) { const t = this.makeInfo('', 'event', ''); d.text = t.text; } } return; }
      case 'tip': { const t = s.tips; if (x.op === 'next') this.nextTip(1, now); if (x.op === 'prev') this.nextTip(-1, now); if (x.op === 'auto') t.auto = !t.auto; if (x.op === 'topic') { t.topic = String(x.topic ?? ''); t.idx = 0; t.queue = []; t.mode = 'tips'; } if (x.op === 'mode' && ['tips', 'example', 'live'].includes(x.mode)) t.mode = x.mode; t.changedAt = now; return; }
      case 'board': s.hideBoard = !!x.hide; return;
      case 'live': {
        if (x.op === 'start') { const q = LIVEQ[x.id]; if (!q) bad('Tokio klausimo nėra.'); if (s.phase === 'lobby') bad('Klausimą galėsi rodyti prasidėjus žaidimui.'); if (!q.when.includes(s.phase)) bad('Šis klausimas šiuo metu netinka. Pasirink kitą.'); const left = s.endsAt ? s.endsAt - now : 1e9; if (left < 15000 && q.kind === 'goal') bad('Raundas tuoj baigsis. Palauk kito raundo.');
          s.live = { id: q.id, round: s.round, startedAt: now, endsAt: q.kind === 'goal' ? null : now + 45000, votes: {}, open: true, show: false, from: q.kind === 'goal' ? this.liveMetric(q.metric!) : 0 }; s.liveUsed = [...(s.liveUsed ?? []), q.id]; return; }
        if (!s.live) return; if (x.op === 'close') { s.live.open = false; s.live.show = LIVEQ[s.live.id].kind !== 'guess'; } if (x.op === 'hide') s.live = null; return;
      }
      case 'reflect': { if (s.phase !== 'reflection') bad('Klausimus aptarsite žaidimo pabaigoje.'); const n = this.final().questions.length; const r = s.reflect ?? { idx: 0, show: false, votes: {} }; if (x.op === 'go') s.reflect = { idx: int(x.idx, 0, n - 1, 'Klausimas'), show: false, votes: {} }; if (x.op === 'show') s.reflect = { ...r, show: true }; if (x.op === 'hide') s.reflect = { ...r, show: false }; return; }
      case 'unlock': { const p = this.P(x.id); p.wantMatch = false; p.altAccepted = false; Object.values(s.offers).forEach(o => { if (o.status === 'open' && this.signers(o).includes(p.id)) this.closeOffer(o, 'cancelled', 'Mokytojas atšaukė pasiūlymą.'); }); return; }
      case 'grant': { const p = this.P(x.id); const amt = int(x.amount, -2000, 2000); this.post('transfer', 'Mokytojo pataisymas', [['c:' + p.id, amt], ['w:teacher', -amt]], now); this.note(p.id, 'money', 'Mokytojas pataisė tavo pinigus', [`Pakeitimas: ${eurS(amt)}.`]); return; }
      default: bad('Nežinomas veiksmas.');
    }
  }
  final() { return computeFinal(this); }
}
