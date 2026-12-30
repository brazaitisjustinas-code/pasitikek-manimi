import type { Game } from './engine.ts';
import { MISSION } from './content/missions.ts';
import { SECTOR } from './content/projects.ts';
import { eur, median, sum } from './util.ts';
export interface Award { id: string; title: string; icon: string; playerId: string; text: string; }
const cl = (n: number) => Math.round(n);

export function classStats(g: Game) {
  const s = g.s, ds = Object.values(s.deals).filter(d => d.result); const verbal = ds.filter(d => !d.terms.contract); const choices = verbal.flatMap(d => d.parties.map(p => !d.result!.betrayers.includes(p)));
  const once = ds.filter(d => s.projects[d.projectId].kind === 'once'); const broken = ds.filter(d => d.result!.betrayers.length); const w = (a: string) => s.bal[a] ?? 0;
  const value = sum(once.map(d => d.result!.total)) + sum(Object.values(s.trades).filter(t => t.net).map(t => t.actual - t.cost));
  const taken = sum(broken.map(d => sum(d.parties.filter(p => !d.result!.betrayers.includes(p) && d.result!.net[p] < 0).map(p => -d.result!.net[p]))).filter(Boolean));
  const mutual = once.filter(d => d.result!.betrayers.length === d.parties.length); const lostByMutual = sum(mutual.map(d => d.result!.coopTotal - d.result!.total));
  const oneShares = ds.map(d => Math.max(...Object.values(d.terms.shares))); const sect: Record<string, number> = {}; Object.values(s.assets).forEach(a => (sect[a.sector] = (sect[a.sector] ?? 0) + 1)); const top = Object.entries(sect).sort((a, b) => b[1] - a[1])[0];
  const opp = sum(ds.map(d => sum(Object.values(d.alts)))); const passive = -w('w:income');
  const act = g.active.filter(p => p.stats.dealsDone); const coopers = act.filter(p => p.stats.betray + p.stats.mutualBetray === 0), betr = act.filter(p => p.stats.betray + p.stats.mutualBetray > 0); const avg = (l: typeof act) => (l.length ? cl(sum(l.map(p => g.nw(p.id))) / l.length) : null);
  const invested = sum(Object.values(s.assets).flatMap(a => a.owners.filter(o => o.id !== 'bank').map(o => o.cost))); const invValue = sum(Object.values(s.assets).flatMap(a => a.owners.filter(o => o.id !== 'bank').map(o => o.received + g.assetValue(a) * o.pct / 100)));
  return {
    created: cl(value + passive), dealsValue: cl(value), passive: cl(passive), coopRate: choices.length ? Math.round(choices.filter(Boolean).length / choices.length * 100) : null, betrayRate: choices.length ? Math.round(choices.filter(c => !c).length / choices.length * 100) : null,
    success: ds.filter(d => !d.result!.betrayers.length && !d.result!.failed).length, failed: ds.filter(d => d.result!.betrayers.length || d.result!.failed).length, broken: broken.length, deals: ds.length, contracts: ds.filter(d => d.terms.contract).length,
    contractCost: cl(w('w:contracts')), insuranceCost: cl(sum(g.active.map(p => p.stats.insuranceFees))), insurancePaid: cl(sum(g.active.map(p => p.stats.insurancePaid))), marketLoss: cl(sum(once.filter(d => d.result!.failed).map(d => -d.result!.actual))),
    avgTopShare: oneShares.length ? Math.round(sum(oneShares) / oneShares.length) : null, equalPct: ds.length ? Math.round(oneShares.filter((x, i) => x <= Math.ceil(100 / ds[i].parties.length) + 1).length / ds.length * 100) : null, topSector: top ? SECTOR[top[0] as never] as string : null,
    opportunity: cl(opp), transferred: cl(taken), destroyed: cl(lostByMutual), counterfactual: cl(value + lostByMutual), avgCoop: avg(coopers), avgBetray: avg(betr), invested: cl(invested), investValue: cl(invValue), median: cl(median(g.active.map(p => g.nw(p.id)))), infoCost: cl(w('w:info')),
  };
}
export type ClassStats = ReturnType<typeof classStats>;

export function computeFinal(g: Game) {
  const s = g.s, ps = g.active, rank = g.ranking(), nm = (i: string) => s.players[i].alias, st = classStats(g); const awards: Award[] = [];
  const invProfit = (id: string) => sum(Object.values(s.assets).flatMap(a => a.owners.filter(o => o.id === id).map(o => o.received + Math.round(g.assetValue(a) * o.pct / 100) - o.cost))) + s.players[id].stats.shareProfit;
  const give = (id: string, title: string, icon: string, f: (p: typeof ps[0]) => number, txt: (p: typeof ps[0], v: number) => string, min = 1) => { const b = [...ps].map(p => [p, f(p)] as const).sort((a, b) => b[1] - a[1])[0]; if (b && b[1] >= min) awards.push({ id, title, icon, playerId: b[0].id, text: txt(b[0], b[1]) }); };
  give('magnatas', 'Verslo magnatas', 'Crown', p => g.nw(p.id), (_p, v) => `Didžiausia grynoji vertė: ${eur(v)}`);
  give('patikimas', 'Patikimiausias partneris', 'Handshake', p => p.stats.coop ? p.rep * 100 + p.stats.coop : 0, p => `Reputacija ${p.rep}, savanoriškai bendradarbiavo: ${p.stats.coop}`);
  give('derybos', 'Derybų meistras', 'MessagesSquare', p => p.stats.batnaRatio * 10 + p.stats.counters, p => `Geriausias sandoris – ${p.stats.batnaRatio.toFixed(1).replace('.', ',')} karto vertingesnis už alternatyvą`);
  give('rizika', 'Rizikos valdymo ekspertas', 'ShieldCheck', p => p.stats.dealsDone >= 2 ? 10 + p.stats.dealsDone + 2 * p.stats.insuredDeals + p.stats.protectedDeals - 6 * p.stats.lossRounds : 0, p => `Sandorių: ${p.stats.dealsDone}, nuostolingų: ${p.stats.lossRounds}`);
  give('investuotojas', 'Metų investuotojas', 'TrendingUp', p => invProfit(p.id), (_p, v) => `Investicijų pelnas: ${eur(v)}`);
  give('rysiai', 'Ryšių meistras', 'Waypoints', p => p.stats.partners.length, (_p, v) => `Skirtingų partnerių: ${v}`, 2);
  give('diplomatas', 'Diplomatas', 'Globe', p => p.stats.threeDeals * 3 + p.stats.restored * 4 + p.stats.compensated * 3 + p.stats.counters, p => `Trijų žmonių projektų: ${p.stats.threeDeals}, priešinių pasiūlymų: ${p.stats.counters}`, 2);
  give('informacija', 'Informacijos ekspertas', 'FileSearch', p => p.stats.infoBought * 50 + p.stats.infoEarned, p => `Įsigyta dokumentų: ${p.stats.infoBought}, uždirbta juos parduodant: ${eur(p.stats.infoEarned)}`);
  give('pasyvios', 'Pasyvių pajamų meistras', 'Repeat', p => p.stats.passive, (_p, v) => `Periodinės pajamos: ${eur(v)}`);
  give('verte', 'Didžiausią vertę sukūręs verslininkas', 'Gem', p => p.stats.valueCreated, (_p, v) => `Kartu su partneriais sukurta ${eur(v)} pelno`);
  const achievements: Record<string, { title: string; text: string; icon: string }[]> = {};
  for (const p of ps) {
    const a: { title: string; text: string; icon: string }[] = [], t = p.stats; const add = (c: boolean, title: string, text: string, icon: string) => { if (c) a.push({ title, text, icon }); };
    add(p.missionDone, 'Misija įvykdyta', MISSION[p.missionId]?.title ?? '', 'MailOpen'); add(t.dealsDone >= 1, 'Pirmas parašas', 'Užbaigtas bent vienas sandoris.', 'PenLine'); add(t.coop >= 3, 'Laikosi žodžio', `Savanoriškai bendradarbiauta: ${t.coop}`, 'Handshake'); add(t.counters >= 2, 'Neskuba sutikti', `Priešinių pasiūlymų: ${t.counters}`, 'ArrowLeftRight');
    add(t.payback >= 1, 'Investicija atsipirko', 'Pajamos padengė visą pradinę kainą.', 'Repeat'); add(t.recurringMax >= 2, 'Keli pajamų šaltiniai', `Vienu metu: ${t.recurringMax}`, 'Layers'); add(t.threeDeals >= 1, 'Trijų komanda', 'Sėkmingas trijų žmonių projektas.', 'Users'); add(t.restored >= 1, 'Antras šansas', 'Atkurta partnerystė po išdavystės.', 'HeartHandshake'); add(t.compensated >= 1, 'Ištaisyta klaida', 'Atlygintas partnerio nuostolis.', 'Undo2');
    add(t.insuredDeals >= 1, 'Pasiruošęs netikėtumams', 'Bent kartą apsidrausta.', 'Umbrella'); add(t.infoBought >= 2, 'Pirma – faktai', 'Sprendimai paremti duomenimis.', 'FileSearch'); add(t.highWins >= 1, 'Drąsus žingsnis', 'Pelningas didelės rizikos projektas.', 'Mountain'); add(t.auctionsWon >= 1, 'Plaktukas krito', 'Laimėtas aukcionas.', 'Gavel'); add(t.repMin < 60 && p.rep >= 70, 'Susigrąžinta reputacija', 'Pasitikėjimas atkurtas.', 'Sunrise');
    const start = s.settings.startCash; add(g.nw(p.id) > start * 1.5, 'Kapitalas auga', `Grynoji vertė išaugo ${(g.nw(p.id) / start).toFixed(1).replace('.', ',')} karto.`, 'ChartLine'); if (!a.length) a.push({ title: 'Savarankiškas kelias', text: 'Pajamos iš garantuotų alternatyvų.', icon: 'Compass' }); achievements[p.id] = a;
  }
  // Klausimai aptarimui pagal tikrus klasės duomenis
  const q: { q: string; data: string }[] = []; const repTop = [...ps].sort((a, b) => b.rep - a.rep)[0], win = rank[0];
  q.push({ q: 'Ar daugiausia uždirbęs žaidėjas buvo patikimiausias?', data: win === repTop?.id || s.players[win]?.rep === repTop?.rep ? `Šį kartą – taip: nugalėtojo reputacija siekė ${s.players[win].rep} taškus.` : `Nugalėtojo reputacija – ${s.players[win].rep}, o aukščiausia klasėje – ${repTop.rep}.` });
  q.push({ q: 'Kiek pinigų klasė išleido nepasitikėjimui suvaldyti?', data: `Sutartims – ${eur(st.contractCost)}, informacijai – ${eur(st.infoCost)}, draudimui – ${eur(st.insuranceCost)}.` });
  if (st.avgCoop !== null && st.avgBetray !== null) q.push({ q: 'Ar išduoti apsimokėjo?', data: `Nė karto neišdavusiųjų vidutinė grynoji vertė – ${eur(st.avgCoop)}, bent kartą išdavusiųjų – ${eur(st.avgBetray)}.` });
  if (st.invested > 0) q.push({ q: 'Ar ilgalaikės investicijos buvo pelningesnės už trumpalaikius sandorius?', data: `Už investicijas sumokėta ${eur(st.invested)}, jos atnešė ir dar yra vertos ${eur(st.investValue)}. Vienkartiniai sandoriai sukūrė ${eur(st.dealsValue)}.` });
  if (st.destroyed > 0 || st.transferred > 0) q.push({ q: 'Kuo skiriasi pinigų perėmimas nuo vertės sunaikinimo?', data: `Išdavę partnerius žaidėjai perėmė ${eur(st.transferred)} jų investicijų. Dėl abipusių išdavysčių visai nesukurta ${eur(st.destroyed)} vertės.` });
  if (st.equalPct !== null) q.push({ q: 'Kas turėjo stipriausią derybinę poziciją ir kodėl?', data: `Po lygiai pelnas padalytas ${st.equalPct} % sandorių. Vidutinė didžiausia dalis – ${st.avgTopShare} %.` });
  q.push({ q: 'Kada verta atsisakyti sandorio?', data: `Pasirašydami sandorius žaidėjai atsisakė ${eur(st.opportunity)} garantuotų pajamų. Nuostolingų ar sulaužytų susitarimų buvo ${st.failed}.` });
  q.push({ q: 'Kaip pasikeistų tavo strategija, jeigu žaidimas tęstųsi dar dešimt raundų?', data: `Klasė bendradarbiavo ${st.coopRate ?? '–'} % atvejų. Pagalvok, kas vyko paskutiniame raunde.` });
  return { rank, names: Object.fromEntries(ps.map(p => [p.id, nm(p.id)])), awards, achievements, stats: st, questions: q, nw: s.finalNw ?? {} };
}
