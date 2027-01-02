import type { Avatar, Mech, PlayerStats, Settings } from './types.ts';
export const UNLOCK: Record<'short' | 'long', Record<Mech, number>> = {
  short: { shares: 2, invest: 2, abilities: 3, events: 3, info: 4, contracts: 5, insurance: 5, deposits: 5, guarantor: 5, threeWay: 5, auctions: 5, loans: 5, equity: 5, broker: 5, price: 3, salary: 4, styles: 5, missions: 1 },
  long: { shares: 2, invest: 2, abilities: 3, events: 3, info: 5, contracts: 6, insurance: 6, deposits: 6, guarantor: 6, threeWay: 7, auctions: 8, loans: 9, equity: 10, broker: 11, price: 2, salary: 4, styles: 7, missions: 1 },
};
export const MECH_NAME: Record<Mech, string> = {
  shares: 'Pelną dalijatės, kaip norite', invest: 'Investicijos', abilities: 'Vaidmenų gebėjimai', events: 'Miesto naujienos', info: 'Informacijos birža', contracts: 'Oficialios sutartys', insurance: 'Draudimas', deposits: 'Užstatai', guarantor: 'Garantai',
  threeWay: 'Daugiau projektų trims', auctions: 'Aukcionai', loans: 'Paskolos tarp žaidėjų', equity: 'Verslo dalių prekyba', broker: 'Atlygis už tarpininkavimą', price: 'Derybos dėl kainos', salary: 'Derybos dėl atlyginimo', styles: 'Užsakovų įpročiai', missions: 'Slaptos misijos',
};
const all = (v: boolean) => Object.fromEntries(Object.keys(MECH_NAME).map(k => [k, v])) as Record<Mech, boolean>;
export function defaultSettings(mode: 'short' | 'long', veteran = false): Settings {
  const base = { mode, startCash: 2000, decideSec: 25, revealSec: 25, offerTtlSec: 90, leaderboard: 'partial', reputation: 'public', ending: 'fixed', pairing: 'free', pace: true, veteran } as const;
  // Jau žaidusiai klasei įvadas trumpesnis, o sutaupytos 3 minutės atitenka raundams.
  const tut = veteran ? 120 : 300;
  return mode === 'short'
    ? { ...base, rounds: 6, roundSec: veteran ? [270, 270, 330, 330, 330, 330] : [240, 240, 300, 300, 300, 300], tutorialSec: tut, midBreakAfter: 0, midBreakSec: 0, finalSec: 180, reflectionSec: 360, mech: { ...all(true), auctions: false, loans: false, equity: false, broker: false, price: false, salary: false, styles: false } }
    : { ...base, rounds: 12, roundSec: veteran ? [300, 330, 330, 330, 330, 300, 360, 360, 360, 360, 360, 360] : [240, 300, 300, 300, 300, 300, 360, 360, 360, 360, 360, 360], tutorialSec: tut, midBreakAfter: 6, midBreakSec: 300, finalSec: 180, reflectionSec: 420, mech: all(true) };
}
/** Balanso konstantos. Pakeitimai aprašyti docs/BALANSAS.md */
export const BAL = {
  contractPct: .10, contractMin: 20, lowRepContract: 1.5, lowRep: 50, lawyerCap: 200,
  insurancePct: .15, insuranceCover: .75,
  repCoop: 5, repRepeat: 3, repBetray: -20, repBetrayTwo: -30, repMutual: -10, repCompensate: 5, repPromise: 2, repDefault: -10,
  /** Garantuotos alternatyvos priklausomybė nuo reputacijos */
  altRep: (rep: number) => Math.max(.6, Math.min(1.15, .55 + (rep / 70) * .45)),
  giftPerRound: 200, bankMax: 500, bankRate: 10, maxRate: 50, bankRounds: 2,
};
export const emptyStats = (): PlayerStats => ({ coop: 0, betray: 0, betrayed: 0, mutualBetray: 0, protectedDeals: 0, dealsDone: 0, partners: [], coopPartners: [], highWins: 0, threeDeals: 0, infoEarned: 0, infoBought: 0, docsSold: 0, maxShare: 0, coopWithLeader: 0, betrayedKnown: 0, restored: 0, batnaRatio: 0, passive: 0, sharesSold: 0, shareProfit: 0, brokerEarned: 0, sectors: [], repMax: 70, repMin: 70, recurringMax: 0, contractFees: 0, insuranceFees: 0, insurancePaid: 0, insuredDeals: 0, loansGiven: 0, loansRepaid: 0, abilityUsed: 0, altTaken: 0, lossRounds: 0, valueCreated: 0, auctionsWon: 0, tradesDone: 0, counters: 0, compensated: 0, dealProfit: 0, maxDealProfit: 0, payback: 0 });

export const AV_MAX: Avatar = { skin: 8, face: 4, eyes: 5, eyeColor: 6, brows: 5, nose: 4, mouth: 5, hair: 18, hairColor: 12, beard: 6, glasses: 5, outfit: 9, suit: 13, shirt: 7, accessory: 9, bg: 8 };
export const cleanAvatar = (a: any): Avatar => Object.fromEntries(Object.entries(AV_MAX).map(([k, m]) => [k, Math.max(0, Math.min(m - 1, Math.floor(Number(a?.[k]) || 0)))])) as unknown as Avatar;
export const randomAvatar = (rnd: () => number): Avatar => {
  const a = Object.fromEntries(Object.entries(AV_MAX).map(([k, m]) => [k, Math.floor(rnd() * m)])) as unknown as Avatar;
  if (a.hairColor > 8 && rnd() < .65) a.hairColor = Math.floor(rnd() * 8);
  if (rnd() < .6) a.beard = 0; if (rnd() < .6) a.glasses = 0; if (rnd() < .4) a.accessory = 0;
  return a;
};
export const ALIAS_A = ['Kapitonas', 'Direktorius', 'Meistras', 'Strategas', 'Magnatas', 'Bankininkas', 'Steigėjas', 'Partneris'];
export const ALIASES = ['Gintaro krantas', 'Šiaurės vėjas', 'Ąžuolo grupė', 'Žaibo projektai', 'Mėlynasis uostas', 'Trečias aukštas', 'Varinis raktas', 'Ryto biržos', 'Pilies partneriai', 'Baltijos ratas', 'Naktinis ekspresas', 'Auksinis pjūvis', 'Tylusis investuotojas', 'Penktadienio klubas', 'Granito namai', 'Vilko akis', 'Senasis paštas', 'Keturi vėjai', 'Raudona plyta', 'Kopų horizontas', 'Laivo varpas', 'Stiklo bokštas', 'Dvylika kėdžių', 'Šviesos linija', 'Upės vingis', 'Geležinis žodis', 'Molo gatvė', 'Skaidrus vanduo', 'Pirmas traukinys', 'Medaus fondas', 'Smėlio laikrodis', 'Užrakto namai', 'Debesų kontora', 'Juodasis rašalas', 'Vasaros terasa', 'Plieno tiltas'];
