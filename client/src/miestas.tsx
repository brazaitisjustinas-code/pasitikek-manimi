import type { CityView, District } from '../../shared/city.ts';
import { LABEL } from '../../shared/city.ts';
import { kiek } from '../../shared/util.ts';
import { Pikseliai } from './scenos.tsx';
import { ORDER, street, streetX, WIDTH, type St } from './pikseliai.ts';
/** Klasės miestas. Kiekvienas pastatas yra viena verslo sritis: kol joje nėra verslų, langinės uždarytos ir tamsu, atsiradus verslui jos atsiveria ir lieka atvertos kituose raunduose.
 *  Savininkų vardų, sumų ir pažadų sulaužymų čia nėra. Tą patį pasako ir užrašas po pastatu. */
const say = (d: CityView['districts'][0]) => d.n ? kiek(d.n, 'verslas', 'verslai', 'verslų') : d.work ? 'Dirbama' : 'Dar uždaryta';
export function City({ v, className = '' }: { v: CityView; className?: string }) {
  const by = Object.fromEntries(v.districts.map(d => [d.id, d])) as Record<District, CityView['districts'][0]>; const night = v.light >= 1, sky = v.light > .5 ? 2 : 0, n = v.districts.reduce((s, d) => s + d.n, 0); const anim = ORDER.some(k => by[k].fresh > 0) || by.food.n > by.food.fresh;
  return <div className={'miestas ' + className}><Pikseliai className="flex-1 min-h-0" minW={ORDER.reduce((a, k) => a + WIDTH[k] - 1, 0)} dep={ORDER.map(k => `${by[k].n}.${by[k].fresh}.${by[k].work}`).join() + night + sky} ms={anim ? 1800 : 0} label={`Mūsų miestas. ${n ? `Veikia ${kiek(n, 'verslas', 'verslai', 'verslų')}.` : 'Verslų dar nėra.'}`}
    draw={(r, w, h, t) => street(r, w, h, Object.fromEntries(ORDER.map(k => { const d = by[k], old = d.n - d.fresh > 0; return [k, { night, lit: d.n > 0 && (old || t > .5), open: old ? 1 : d.fresh ? Math.min(1, t * 1.15) : 0, work: d.work > 0, give: k === 'food' && old ? (t < .75 ? t * 1.2 : 1) : undefined } satisfies St]; })), night, sky)}
    foot={w => <div className="relative h-[3.1em] shrink-0">{streetX(w).map((x, j) => { const k = ORDER[j], d = by[k]; return <div key={k} className="absolute top-[.3em] -translate-x-1/2 text-center leading-[1.15] whitespace-nowrap" style={{ left: `${(x + WIDTH[k] / 2) / w * 100}%` }}><b className="block">{k === 'food' ? 'Maistas' : LABEL[k]}</b><span className={d.n ? 'text-accent font-bold' : 'text-dim'}>{say(d)}</span></div>; })}</div>} /></div>;
}
