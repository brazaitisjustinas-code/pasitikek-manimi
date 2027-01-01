import { Fragment } from 'react';
import type { PlayerView } from '../../shared/view.ts';
import { eur, kiek } from '../../shared/util.ts';
import { Loft } from './scenos.tsx';
import { Icon, useAct } from './ui.tsx';
import { nm } from './derybos.tsx';
import { incoming, todo } from './teksto.ts';
import { levelOf, LEVELS } from './kabinetas.ts';
const store0 = (id: string) => { try { return localStorage.getItem('pm-misija-' + id) === '1'; } catch { return true; } };
const ir = (l: string[]) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ir ' + l.at(-1);

/** Viena antraštė, vienas sakinys ir vienas pagrindinis mygtukas pagal tai, kas dabar vyksta. */
function now$(v: PlayerView, pending: number, left: number): { h: string; t: string; cta?: string; go?: string; alt?: [string, string] } {
  const inc = incoming(v), t = todo(v, left), out = v.offers.filter(o => o.status === 'open' && o.accepted.includes(v.me.id)); const from = [...new Set(inc.map(o => nm(v, o.lastBy)))]; const P: [string, string] = ['Mano projektai', 'projektai'];
  if (v.pausedAt) return { h: 'Pertraukėlė', t: t.t }; if (v.phase === 'midbreak') return { h: 'Pertrauka', t: t.t }; if (v.phase !== 'negotiate') return { h: 'Raundas baigėsi', t: t.t, cta: t.cta, go: t.go };
  if (pending > 1) return { h: `Gavai ${kiek(pending, 'pasiūlymą', 'pasiūlymus', 'pasiūlymų')}`, t: from.length && from.length < 4 && ir(from).length < 40 ? `${ir(from)} ${from.length > 1 ? 'laukia' : 'laukia tavo'} atsakymo.` : 'Klasės draugai laukia atsakymo.', cta: 'Palyginti pasiūlymus', go: 'pasiulymai', alt: P };
  if (pending) return { h: 'Gavai pasiūlymą', t: inc[0]?.prev ? t.t : from.length ? `${from[0]} laukia tavo atsakymo.` : 'Klasės draugas laukia atsakymo.', cta: 'Peržiūrėti pasiūlymą', go: 'pasiulymai', alt: P };
  if (v.me.primary) return { h: 'Jau susitarta', t: left <= 30 ? t.t : 'Kol kiti derasi, gali nuveikti dar ką nors.', cta: 'Ką dar nuveikti?', go: 'laisva', alt: ['Mano sutartis', 'sutartys'] };
  if (v.me.altAccepted) return { h: 'Dirbi be partnerio', t: `Gausi ${eur(v.me.alt.amount)}. Dar gali persigalvoti.`, cta: 'Ką dar nuveikti?', go: 'laisva', alt: ['Rinktis projektą', 'projektai'] };
  if (left <= 30) return { h: 'Liko pusė minutės', t: `Nesusitarus gausi ${eur(v.me.alt.amount)}.`, cta: 'Rinktis projektą', go: 'projektai', alt: out.length ? ['Mano pasiūlymas', 'pasiulymai'] : undefined };
  if (out.length) return { h: 'Pasiūlymas išsiųstas', t: 'Prieik prie partnerio ir pasitarkite gyvai.', cta: 'Peržiūrėti pasiūlymą', go: 'pasiulymai', alt: P };
  if (v.card) return { h: 'Turi derybų kortelę', t: 'Susirask žmogų su priešinga kortele.', cta: 'Atidaryti kortelę', go: 'kortele', alt: P };
  return { h: v.me.lone ? 'Gali derėtis dar kartą' : 'Susirask partnerį', t: v.me.lone ? 'Visi kiti jau susitarė. Siūlyk antrą sandorį bet kam.' : v.me.wantMatch ? 'Ieškome tau partnerio. Kol kas pakalbink klasės draugus.' : 'Pasiūlymų kol kas negavai. Pirma pasirink projektą.', cta: 'Rinktis projektą', go: 'projektai' };
}
export function Desk({ v, go, pending, left }: { v: PlayerView; go: (s: string) => void; pending: number; left: number }) {
  const n = now$(v, pending, left); const { run, busy } = useAct(); const hist = v.me.nwHistory.length > 1 ? [...v.me.nwHistory, v.money.total] : [v.settings.startCash, v.money.total]; const act = v.deals.filter(d => d.status === 'active').length; const lvl = levelOf(v);
  const lock = (m: 'info' | 'abilities') => v.mech[m] ? undefined : v.opens[m] ? `nuo ${v.opens[m]} raundo` : undefined;
  const more: [string, string, string, number?, string?][] = [['ChartLine', 'Verslai', 'investicijos'], ['Coins', 'Pinigai', 'finansai'], ['Newspaper', 'Naujienos', 'naujienos', v.events.filter(e => e.fresh).length], ['MailOpen', 'Misija', 'misija', v.me.mission && !store0(v.id) ? 1 : 0], ['Briefcase', 'Gebėjimas', 'gebejimas', v.mech.abilities && v.phase === 'negotiate' ? v.me.uses : 0, lock('abilities')], ['FileSignature', 'Sutartys', 'sutartys', act], ['Gem', 'Informacija', 'birza', 0, lock('info')], ['IdCard', 'Profilis', 'profilis']];
  return <div className="h-full min-h-fit flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-3 lg:p-3 lg:max-w-[1500px] lg:mx-auto"><div className="relative flex-1 min-h-28 [@media(min-height:700px)]:min-h-44 lg:min-h-0"><Loft a={v.me.avatar} mail={pending > 0} hist={hist} level={lvl} className="absolute inset-0" /><span className="absolute left-2 top-2 bg-[#07142F]/80 px-2 py-0.5 text-sm font-semibold">{LEVELS[lvl - 1].name}</span></div>
    <section className="paper shrink-0 px-2 pt-1 pb-1 mx-1 lg:mx-0 lg:self-stretch lg:flex lg:flex-col lg:justify-center lg:px-5"><div className="text-center" aria-live="polite"><h1 className="text-[1.7rem] min-[390px]:text-[1.95rem] lg:text-4xl leading-none inline-block pb-1.5 border-b-3 border-[#E08A1E]">{n.h}</h1><p className="text-[1.0625rem] lg:text-lg leading-snug mt-2 break-words">{n.t}</p></div>
      <div className="mt-2.5 lg:mt-6 space-y-1.5">{n.cta && <button className="btn btn-gold w-full !min-h-14 !text-xl" onClick={() => go(n.go!)}>{n.cta}</button>}{n.alt && <button className="btn w-full" onClick={() => go(n.alt![1])}>{n.alt[0]}</button>}{!n.alt && v.phase === 'negotiate' && !v.me.wantMatch && !v.me.primary && !v.me.lone && !v.card && <button className="btn w-full" disabled={busy} onClick={() => run('match', { on: true })}>Surask man partnerį</button>}</div>
      <div className="grid grid-cols-4 gap-1 mt-2 lg:mt-6 lg:gap-2">{more.map(([ic, l, to, b, lk]) => <Fragment key={to}><button onClick={() => go(to)} className="relative flex flex-col items-center justify-center gap-0.5 min-h-13 px-0.5 py-1 text-center text-[.9rem] leading-tight font-medium bg-[#102349]" aria-label={`${l}${b ? `, naujų: ${b}` : ''}${lk ? `, ${lk}` : ''}`}><Icon n={lk ? 'Lock' : ic} className={`size-5 ${lk ? 'text-dim' : 'text-gold'}`} /><span className="break-words min-w-0">{l}</span>{!!b && <span className="badge !min-w-5 !h-5 !text-sm" style={{ top: 3, right: 4 }}>{b}</span>}</button></Fragment>)}</div></section></div>;
}
