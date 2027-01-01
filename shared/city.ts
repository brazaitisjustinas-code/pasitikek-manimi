import type { Game } from './engine.ts';
import type { Sector } from './types.ts';
import { EVENT } from './content/events.ts';
import { PROJECT } from './content/projects.ts';
import { eur, kiek, sum } from './util.ts';
/** Miesto rajonai. Pastatai sujungiami į grupes, todėl vaizdas nesunkėja ir didelėje klasėje. */
export type District = 'tech' | 'shops' | 'food' | 'fun' | 'homes' | 'factory' | 'energy' | 'services';
export const DISTRICT: Record<Sector, District> = { technologijos: 'tech', prekyba: 'shops', maistas: 'food', pramogos: 'fun', menas: 'fun', turizmas: 'fun', nt: 'homes', gamyba: 'factory', energetika: 'energy', paslaugos: 'services' };
const CAP = 7;
const NEW: Record<District, string> = { tech: 'technologijų įmonė', shops: 'parduotuvė', food: 'maisto vieta', fun: 'pramogų vieta', homes: 'nuomojamas pastatas', factory: 'gamykla', energy: 'jėgainė', services: 'paslaugų įmonė' };
/** Tik suvestinės pagal rajonus: be savininkų ir be vardų. */
export function cityView(g: Game) {
  const s = g.s; const ds = {} as Record<District, { n: number; fresh: number; closed: number; joint: number; work: number; mood: number; income: number; hot: boolean }>;
  for (const k of new Set(Object.values(DISTRICT))) ds[k] = { n: 0, fresh: 0, closed: 0, joint: 0, work: 0, mood: 1, income: 0, hot: false };
  for (const a of Object.values(s.assets)) { const d = ds[DISTRICT[a.sector]]; if (a.active) { d.n++; if (a.bought === s.round) d.fresh++; if (a.owners.length > 1) d.joint++; if (a.bought < s.round) d.income += a.lastIncome; } }
  // Vienkartiniai projektai: kol dirbama, rajone matomos statybos ar palapinės. Nepavykusių šviesos užgęsta tik parodžius rezultatus.
  for (const x of Object.values(s.deals)) if (x.round === s.round && s.projects[x.projectId].kind === 'once') { const d = ds[DISTRICT[sec(g, x.projectId)]]; d.work++; if (x.result?.failed && s.phase !== 'negotiate') d.closed++; }
  const evs = s.events.filter(e => e.from <= s.round && e.to >= s.round).map(e => EVENT[e.id]);
  for (const e of evs) { if (e.all) for (const k in ds) ds[k as District].mood *= e.all; for (const k in e.sectors ?? {}) { const d = ds[DISTRICT[k as Sector]]; d.mood *= (e.sectors as Record<string, number>)[k]; d.hot = true; } }
  const list = (Object.keys(ds) as District[]).map(k => ({ id: k, ...ds[k], shown: Math.min(CAP, ds[k].n), mood: Math.round(ds[k].mood * 100) / 100, income: Math.round(ds[k].income) }));
  // Paros laikas priklauso tik nuo raundo numerio, todėl neišduoda žaidimo pabaigos.
  /* Para trunka keturis raundus abiem režimais, kad vakaras neišduotų paskutinio raundo. */ const light = s.round < 1 ? 0 : [.1, .4, .7, 1][(s.round - 1) % 4];
  const signed = Object.values(s.deals).filter(d => d.round === s.round).length + Object.values(s.trades).filter(t => t.round === s.round).length; const free = g.active.filter(p => !g.hasPrimary(p.id) && !p.altAccepted).length; const inc = sum(list.map(d => d.income));
  const t: string[] = []; for (const d of list) if (d.fresh) t.push(d.n === 1 ? `Mieste atsirado pirma ${NEW[d.id]}.`.replace('pirma nuomojamas', 'pirmas nuomojamas') : `Mieste jau ${kiek(d.n, 'verslas', 'verslai', 'verslų')} šiame rajone: ${LABEL[d.id].toLowerCase()}.`);
  if (signed) t.push(`Šį raundą jau ${kiek(signed, 'sandoris', 'sandoriai', 'sandorių')}.`); if (inc && s.phase === 'negotiate') t.push(`Raundo pradžioje verslai klasei atnešė ${eur(inc)}.`); if (free && s.phase === 'negotiate') t.push(`Partnerio dar ieško ${kiek(free, 'žaidėjas', 'žaidėjai', 'žaidėjų')}.`);
  for (const n of s.news.filter(n => n.round === s.round).slice(-3)) t.push(n.text); for (const e of evs) t.push(`${e.title}. ${e.text}`);
  return { districts: list, light: Math.round(light * 100) / 100, ticker: t.slice(0, 8), signed, joint: Object.values(s.deals).filter(d => d.round === s.round).length };
}
export const LABEL: Record<District, string> = { tech: 'Technologijos', shops: 'Parduotuvės', food: 'Kavinės ir maistas', fun: 'Pramogos', homes: 'Būstas', factory: 'Gamyklos', energy: 'Energija', services: 'Paslaugos' };
const sec = (g: Game, id: string): Sector => PROJECT[g.s.projects[id].tpl].sector;
export type CityView = ReturnType<typeof cityView>;
