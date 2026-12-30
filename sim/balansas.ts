import { runGame, audit } from './lib.ts';
import { DEMO_MIX, type Strategy } from '../shared/bots.ts';
// npx tsx sim/balansas.ts [žaidimų] [žaidėjų] [režimas|abu] [sėkla] [tik,šios,strategijos]
const N = Number(process.argv[2] ?? 40), size = Number(process.argv[3] ?? 24), only = process.argv[4] ?? 'abu', off = Number(process.argv[5] ?? 0);
const tested: Strategy[] = process.argv[6] ? process.argv[6].split(',') as Strategy[] : ['bendradarbis', 'visadaB', 'abipusis', 'istikimas', 'atsitiktinis', 'atsargus', 'rizika', 'tikSutartis', 'informacija', 'saugus', 'koalicija', 'ankstiInv', 'oportunistas', 'agresyvus', 'pasyvus', 'tikInvest', 'visadaPer2', 'beInvest'];
for (const mode of ['short', 'long'] as const) {
  if (only !== 'abu' && only !== mode) continue;
  const acc: Record<string, { rel: number[]; top: number; rank: number[]; rep: number[] }> = {}; let meds = 0, alts = 0, prim = 0, betr = 0, cho = 0, miss = 0, pl = 0, gini = 0, corr = 0, eq = 0, dl = 0, ctr = 0, con = 0, insd = 0, late = 0; const sc: Record<string, number> = {};
  for (let i = 0; i < N; i++) {
    const bots = Array.from({ length: size }, (_, j) => (j < 6 ? tested[(i * 6 + j) % tested.length] : DEMO_MIX[(i + j) % DEMO_MIX.length])); const g = runGame({ seed: 1000 + off + i, mode, bots }); audit(g);
    const r = g.ranking(), nw = r.map(x => g.nw(x)), med = nw[size >> 1]; meds += med; gini += (nw[0] / med); corr += nw[0] - med;
    for (const d of Object.values(g.s.deals)) { if (d.round < 2) continue; dl++; const v = Object.values(d.terms.shares); if (Math.max(...v) - Math.min(...v) <= 1) eq++; if (g.s.offers[d.offerId].counters) ctr++; const t = g.s.projects[d.projectId].sc?.type ?? 'įprastas'; sc[t] = (sc[t] ?? 0) + 1; if (d.round >= (mode === 'short' ? 5 : 6)) { late++; if (d.terms.contract) con++; if (d.insured.length) insd++; } }
    g.active.forEach((p, j) => { alts += p.stats.altTaken; prim += p.stats.dealsDone + p.stats.tradesDone; miss += +p.missionDone; pl++; cho += p.stats.coop + p.stats.betray + p.stats.mutualBetray; betr += p.stats.betray + p.stats.mutualBetray; const k = p.bot!; const a = (acc[k] ??= { rel: [], top: 0, rank: [], rep: [] }); a.rel.push(g.nw(p.id) / med); a.rank.push(r.indexOf(p.id) / (size - 1)); a.rep.push(p.rep); if (r.indexOf(p.id) < 3) a.top++; void j; });
  }
  const av = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
  console.log(`\nLygių dalių ${(eq / dl * 100).toFixed(0)} % | su priešiniu pasiūlymu ${(ctr / dl * 100).toFixed(0)} % | sutarčių (kai jau galima) ${(con / late * 100).toFixed(0)} % | apdrausta rizikingų ${(insd / late * 100).toFixed(0)} % | situacijos ${Object.entries(sc).map(([k, v]) => k + ' ' + (v / dl * 100).toFixed(0)).join(', ')}`);
  console.log(`== ${mode}: ${N} žaidimų po ${size} žaidėjų | mediana ${Math.round(meds / N)} € | 1 vieta/mediana ${(gini / N).toFixed(2)} | sandorių ${(prim / pl).toFixed(2)}, alternatyvų ${(alts / pl).toFixed(2)} žaidėjui | išdavysčių ${(betr / cho * 100).toFixed(0)} % | misijos ${(miss / pl * 100).toFixed(0)} %`);
  for (const [k, a] of Object.entries(acc).sort((x, y) => av(y[1].rel) - av(x[1].rel))) console.log(k.padEnd(14), 'vertė/mediana', av(a.rel).toFixed(2), '| vid. vieta', (av(a.rank) * 100).toFixed(0).padStart(3) + ' %', '| top3', (a.top / a.rel.length * 100).toFixed(0).padStart(3) + ' %', '| rep', av(a.rep).toFixed(0), '| n', a.rel.length);
}
