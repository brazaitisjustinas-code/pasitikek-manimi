export type Risk = 'low' | 'medium' | 'high' | 'extreme';
export type Sector = 'maistas' | 'technologijos' | 'turizmas' | 'pramogos' | 'prekyba' | 'paslaugos' | 'nt' | 'energetika' | 'gamyba' | 'menas';
export type Phase = 'lobby' | 'tutorial' | 'negotiate' | 'decide' | 'reveal' | 'midbreak' | 'final' | 'reflection';
export type RoleId = 'analitikas' | 'detektyvas' | 'teisininkas' | 'draudikas' | 'derybininkas' | 'investuotojas' | 'zurnalistas' | 'auditorius' | 'diplomatas' | 'strategas' | 'ekonomistas' | 'tarpininkas' | 'konsultantas' | 'verslininkas' | 'vadybininkas' | 'informatorius';
export type Mech = 'shares' | 'invest' | 'abilities' | 'events' | 'info' | 'contracts' | 'insurance' | 'deposits' | 'guarantor' | 'threeWay' | 'auctions' | 'loans' | 'equity' | 'broker' | 'price' | 'salary' | 'styles' | 'missions';
export type Trait = 'sezonas' | 'stabilus' | 'prestizas' | 'imlus' | 'skaidrus';
export type StyleId = 'rastas' | 'rysys' | 'lygybe' | 'uzuomina' | 'greitis';

export interface Settings {
  mode: 'short' | 'long';
  startCash: number;
  rounds: number;
  roundSec: number[];
  decideSec: number;
  revealSec: number;
  tutorialSec: number;
  midBreakAfter: number;
  midBreakSec: number;
  finalSec: number;
  reflectionSec: number;
  offerTtlSec: number;
  mech: Record<Mech, boolean>;
  leaderboard: 'public' | 'partial' | 'hidden';
  reputation: 'public' | 'partial';
  ending: 'fixed' | 'uncertain';
  pairing: 'free' | 'assigned' | 'mixed';
  /** Automatiškai trumpinti raundus, jei pamoka vėluoja. */
  pace: boolean;
  /** Klasė jau yra žaidusi: trumpesnis įvadas, ilgesni raundai. */
  veteran: boolean;
}

export interface Avatar {
  skin: number; face: number; eyes: number; eyeColor: number; brows: number; nose: number; mouth: number;
  hair: number; hairColor: number; beard: number; glasses: number; outfit: number; suit: number; shirt: number; accessory: number; bg: number;
}

export interface PlayerStats {
  coop: number; betray: number; betrayed: number; mutualBetray: number; protectedDeals: number; dealsDone: number;
  partners: string[]; coopPartners: string[]; highWins: number; threeDeals: number; infoEarned: number; infoBought: number; docsSold: number;
  maxShare: number; coopWithLeader: number; betrayedKnown: number; restored: number; batnaRatio: number; passive: number;
  sharesSold: number; shareProfit: number; brokerEarned: number; sectors: string[]; repMax: number; repMin: number; recurringMax: number; contractFees: number;
  insuranceFees: number; insurancePaid: number; loansGiven: number; loansRepaid: number; abilityUsed: number; altTaken: number; lossRounds: number;
  valueCreated: number; auctionsWon: number; tradesDone: number; counters: number; compensated: number; dealProfit: number; maxDealProfit: number; payback: number; insuredDeals: number;
}

export interface Player {
  id: string; alias: string; realName: string; avatar: Avatar; role: RoleId; roleShown: boolean; bot?: string;
  ready: boolean; tutorialDone: boolean; connected: boolean; lastSeen: number; removed?: boolean;
  rep: number; missionId: string; missionDone: boolean;
  alt: Alt; altAccepted: boolean; wantMatch: boolean; investedRound: number; paidOut: number;
  uses: number; shieldRound: number; freeInfo: number; stats: PlayerStats;
  batnaQ: number; nwHistory: number[]; docs: string[];
  mini?: { round: number; id: string; rot: number; answer?: number; right?: boolean }; sharesGot?: number[]; rejects?: number; firsts?: number; bestOf?: number;
}
export interface Alt { title: string; text: string; amount: number; }

/** Derybų situacija. stakes ir shares – pradinis pasiūlymas: pirmas skaičius savininko. max – kiek daugiausia gali įdėti kiekvienas. */
export interface ProjectSc {
  type: import('./content/scenarios.ts').ScId; v: number; stakes: number[]; shares: number[]; max?: number[]; min?: number[]; pay?: { dir: 'toOwner' | 'fromOwner'; amount: number };
  roles?: RoleId[]; need?: { amount: number; bonus: number }; est?: [number, number]; secret?: [string, string]; follow?: boolean; only?: string[];
}
export interface Project {
  id: string; tpl: string; ownerId: string; round: number; n: number; risk: Risk; kind: 'once' | 'recurring';
  invest: number;           // vieno dalyvio bazinė investicija
  profit: number;           // skelbiamas bendras grynasis pelnas (arba numatomas visos trukmės pelnas)
  income: number;           // bendros pajamos per raundą (tik recurring)
  term: number | null;      // raundų skaičius; null – iki pabaigos
  minRep: number; style?: StyleId; hint: { good: boolean; text: string; sure: boolean };
  truth: { fail: boolean; factor: number; lossFrac: number };   // slapta
  used: boolean; discounted?: boolean; extra?: string; choiceGroup?: string; sc?: ProjectSc; only?: string[];
}

export interface Terms {
  stakes: Record<string, number>; shares: Record<string, number>;
  contract: boolean; contractPayer: string; deposit: number;
  broker: { id: string; amount: number } | null;
  guarantor: { id: string; forId: string; amount: number; fee: number } | null;
  promise: 'none' | 'next' | 'info' | 'exclusive';
  managerId: string | null; buyout: number; exitFee: number;
  /** Mokėjimas pasirašant: vienas partneris iš karto sumoka kitam. */
  pay?: { from: string; to: string; amount: number } | null;
}
export type OfferStatus = 'open' | 'signed' | 'rejected' | 'expired' | 'cancelled';
export interface Offer {
  id: string; projectId: string; fromId: string; parties: string[]; terms: Terms; version: number; lastBy: string;
  accepted: Record<string, boolean>; insure: Record<string, boolean>; status: OfferStatus; createdAt: number; expiresAt: number; round: number;
  asks: { by: string; ask: string }[]; lawyerId?: string; auto?: boolean; closedBy?: string; closeNote?: string; counters: number; prev?: Terms;
}
export interface Deal {
  id: string; offerId: string; projectId: string; round: number; parties: string[]; terms: Terms; insured: string[];
  fee: number; feeShare: Record<string, number>; choices: Record<string, 'c' | 'b'>; auto: Record<string, boolean>; status: 'active' | 'settled';
  signedAt: number; styleMult: number; alts: Record<string, number>;
  result?: { net: Record<string, number>; insurance: Record<string, number>; deposit: Record<string, number>; actual: number; failed: boolean; betrayers: string[]; assetId?: string; coopTotal: number; total: number; eventMult: number; bonus: number; why?: { t: string; d: number }[]; };
  compensated?: string[]; prem?: Record<string, number>; mults?: { k: string; m: number }[]; needBonus?: number;
}

export interface Listing {
  id: string; tpl: string; round: number; cost: number; income: number; term: number | null; stock: number; initial: number; quality: number; risk: Risk;
}
export interface Asset {
  id: string; name: string; tpl: string; kind: AssetKind; sector: Sector; risk: Risk; income: number; upkeep: number; term: number | null; paid: number;
  bought: number; ref: number; valueIdx: number; quality: number; owners: { id: string; pct: number; cost: number; received: number }[];
  managerId: string | null; manage: 'stable' | 'normal' | 'growth'; buyout: number; exitFee: number; lastIncome: number; active: boolean; history: number[];
}
export type AssetKind = 'fixed' | 'permanent' | 'variable' | 'alternative';

export interface Loan {
  id: string; lenderId: string; borrowerId: string; principal: number; rate: number; due: number; dueRound: number; startRound: number;
  collateral: string | null; left: number; status: 'active' | 'overdue' | 'repaid' | 'defaulted';
}
export interface Auction {
  id: string; type: 'open' | 'sealed'; tpl: string; name: string; sector: Sector; income: number; term: number | null; ref: number; start: number; quality: number; kind: AssetKind; risk: Risk;
  bids: { id: string; amount: number; at: number }[]; endsAt: number; done: boolean; winnerId?: string; price?: number; round: number;
}
export interface SideOffer {
  id: string; kind: 'equity' | 'loan' | 'doc' | 'gift' | 'trade'; fromId: string; toId: string; round: number; expiresAt: number; status: OfferStatus; counters: number;
  data: { assetId?: string; sellerId?: string; pct?: number; price?: number; principal?: number; rate?: number; dueRound?: number; collateral?: string | null; lenderId?: string; docId?: string; amount?: number; fixed?: number; bonusPct?: number; payerId?: string };
}
export interface TradeCard { side: 'payer' | 'seller'; kind: 'price' | 'salary'; value: number; limit: number; target: number; alt: number; item: string; }
export interface TradeDeal { id: string; kind: 'price' | 'salary'; payerId: string; sellerId: string; fixed: number; bonusPct: number; value: number; cost: number; round: number; net?: Record<string, number>; actual: number; }
export interface Doc { id: string; type: string; subject: string; title: string; text: string; round: number; key: string; }
export interface ActiveEvent { id: string; from: number; to: number; }

export interface Tx { id: number; round: number; at: number; kind: TxKind; memo: string; ref?: string; p: { a: string; d: number }[]; }
export type TxKind = 'start' | 'reserve' | 'release' | 'principal' | 'profit' | 'loss' | 'income' | 'expense' | 'invest' | 'sale' | 'loan' | 'interest' | 'transfer' | 'insurance' | 'deposit' | 'reward' | 'alt' | 'wage';

/** Klausimas klasei. votes niekada nesiunčiami kitiems, tik jų sumos. */
export interface LiveState { id: string; round: number; startedAt: number; endsAt: number | null; votes: Record<string, number>; open: boolean; show: boolean; from: number; done?: boolean; }
export interface TipState { idx: number; auto: boolean; topic: string; changedAt: number; mode: 'tips' | 'example' | 'live'; queue: string[]; }
export interface GameState {
  v: 1; id: string; pin: string; demo: boolean; rng: number; seq: number; settings: Settings; phase: Phase; round: number; realEnd: number;
  phaseStart: number; endsAt: number | null; pausedAt: number | null; createdAt: number;
  players: Record<string, Player>; order: string[];
  projects: Record<string, Project>; offers: Record<string, Offer>; deals: Record<string, Deal>; listings: Record<string, Listing>; assets: Record<string, Asset>;
  loans: Record<string, Loan>; auctions: Record<string, Auction>; sides: Record<string, SideOffer>; docs: Record<string, Doc>;
  cards: Record<string, TradeCard>; trades: Record<string, TradeDeal>;
  schedule: (string | null)[]; events: ActiveEvent[]; news: { round: number; text: string; at: number }[];
  groups: Record<string, string>; brokerPairs: { by: string; a: string; b: string; round: number }[];
  bal: Record<string, number>; ledger: Tx[]; repLog: { id: string; round: number; d: number; why: string }[];
  notes: Record<string, { id: number; kind: string; title: string; lines: string[]; round: number }[]>;
  tips: TipState; hideBoard: boolean; done: Record<string, string[]>;
  finalNw?: Record<string, FinalBreakdown>;
  live?: LiveState | null; follow?: { owner: string; only: string[] }[]; goalsPaid?: number; liveUsed?: string[]; scDeck?: string[]; scVar?: Record<string, number>; startedAt?: number; pausedMs?: number; reflect?: { idx: number; show: boolean; votes: Record<string, number> };
}
export interface FinalBreakdown { cash: number; business: number; receivable: number; debt: number; mission: number; total: number; }
export type Actor = { kind: 'player'; id: string } | { kind: 'teacher' };
export class GameError extends Error {}
