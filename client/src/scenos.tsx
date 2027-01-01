/** Scenos: paruoštas fonas, o veikėjai ant jo nupiešiami iš tikrų žaidėjų avatarų. */
import { useEffect, useRef } from 'react';
import type { Avatar } from '../../shared/types.ts';
import { drawAvatar, SHIRT, SKIN, SUIT, type Look } from './veikejas.ts';
import palepe from './pix/palepe.png'; import palepeK from './pix/palepe-kunas.png'; import kavine from './pix/kavine.png'; import kavineL from './pix/kavine-kaire.png'; import kavineR from './pix/kavine-desine.png'; import laiskas from './pix/laiskas.png';
const cache = new Map<string, Promise<HTMLImageElement>>();
export const img = (u: string) => { let p = cache.get(u); if (!p) cache.set(u, p = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })); return p; };
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Perdažo drabužius ir odą: šviesumas lieka iš piešinio, spalva ateina iš veikėjo. mid – vidutinis drabužio šviesumas pavyzdyje. */
function tint(c: CanvasRenderingContext2D, m: HTMLImageElement, a: Avatar, mid: number) {
  const k = document.createElement('canvas'); k.width = m.width; k.height = m.height; const g = k.getContext('2d', { willReadFrequently: true })!; g.drawImage(m, 0, 0); const im = g.getImageData(0, 0, k.width, k.height), D = im.data; const cl = rgb([3, 7].includes(a.outfit) ? SHIRT[a.shirt] : SUIT[a.suit]), sk = rgb(SKIN[a.skin]);
  for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 128) { D[i + 3] = 0; continue; } const skin = D[i + 1] > 128, L = D[i], t = skin ? L / 196 : L / mid, q = skin ? sk : cl; for (let j = 0; j < 3; j++) { const v = q[j]; D[i + j] = t < 1 ? v * (.22 + .78 * t) + [6, 2, 16][j] * (1 - t) : v + ([255, 236, 190][j] - v) * Math.min(.5, (t - 1) * .5); } D[i + 3] = 255; }
  g.putImageData(im, 0, 0); c.drawImage(k, 0, 0);
}
function head(c: CanvasRenderingContext2D, a: Avatar, N: number, x: number, y: number, o: Look) { const k = drawAvatar(a, N, { head: true, bare: true, ...o }); c.save(); if (a.hair === 14) { c.beginPath(); c.rect(x, y, N, N * .66); c.ellipse(x + N * .5, y + N * .66, N * .42, N * .19, 0, 0, 7); c.clip(); } c.drawImage(k, x, y); c.restore(); }
type Draw = (c: CanvasRenderingContext2D) => Promise<void>;
/** Piešinys su pikseliais: drobės dydis – piešinio tinklelis, o ekrane ji didinama be glotninimo. */
function Canvas({ w, h, draw, dep, className = '', label }: { w: number; h: number; draw: Draw; dep: string; className?: string; label: string }) {
  const r = useRef<HTMLCanvasElement>(null); useEffect(() => { let on = true; const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d')!; c.imageSmoothingEnabled = false; void draw(c).then(() => { const g = on && r.current?.getContext('2d'); if (g) { g.clearRect(0, 0, w, h); g.drawImage(k, 0, 0); } }); return () => { on = false; }; }, [dep]);
  return <canvas ref={r} width={w} height={h} className={'pix ' + className} role="img" aria-label={label} />;
}
/** Taurė ant stalo už kiekvieną pasiektą kabineto lygį. */
const CUP = ['.ooooooooo.', 'oohmmmmddoo', 'o.ohmmmdo.o', 'o.ohmmmdo.o', 'oo.ohmdo.oo', '.oo.omo.oo.', '....omo....', '....omo....', '..ooooooo..', '..obbbbbo..', '..obbbbbo..', '..ooooooo..'];
const CUPC = [['#F2B98C', '#C9783C', '#8A4716'], ['#F4F8FF', '#AEBEDD', '#6F80AC'], ['#FFF0B0', '#FFD15C', '#C4761E'], ['#D6FFE6', '#61EFA0', '#1F9A66']];
function cup(c: CanvasRenderingContext2D, x: number, y: number, i: number) { const [h, m, d] = CUPC[(i - 1) % 4]; c.fillStyle = 'rgba(20,6,10,.45)'; c.fillRect(x + 1, y + 23, 22, 3); CUP.forEach((r, j) => [...r].forEach((q, k) => { if (q === '.') return; c.fillStyle = { o: '#1B0E1E', h, m, d, b: '#3B2B52' }[q]!; c.fillRect(x + k * 2, y + j * 2, 2, 2); })); }
/** Palėpė. Vokas kompiuteryje šviečia tik gavus pasiūlymą, kitu metu ekrane matyti turto kreivė. */
export function Loft({ a, mail, hist, level = 1, className = '' }: { a: Avatar; mail: boolean; hist: number[]; level?: number; className?: string }) {
  return <div className={'scena ' + className}><div className="scena-in" style={{ ['--ar' as string]: 455 / 370, ['--py' as string]: '62%' }}><img src={palepe} alt="" className="pix bg" /><Canvas w={455} h={370} label="Tavo palėpė su vaizdu į miestą" dep={JSON.stringify([a, hist, mail, level])} draw={async c => {
    const [p, k] = await Promise.all([img(palepe), img(palepeK)]); c.drawImage(p, 0, 0); tint(c, k, a, 48); head(c, a, 98, 93, 129, { rim: 'r' });
    // Ranka lieka prieš smakrą
    const t = document.createElement('canvas'); t.width = 455; t.height = 370; const g = t.getContext('2d')!; tint(g, k, a, 48); c.drawImage(t, 156, 203, 30, 30, 156, 203, 30, 30);
    for (let i = 1; i < level; i++) cup(c, 78 + i * 21, 318 - (i % 2) * 7, i);
    if (!mail && hist.length > 1) { const lo = Math.min(...hist), hi = Math.max(...hist); c.fillStyle = '#61EFA0'; let py = 0; hist.forEach((v, i) => { const x = Math.round(212 + i * 42 / (hist.length - 1)), y = Math.round(212 - (v - lo) / (hi - lo || 1) * 30); if (i) { const x0 = Math.round(212 + (i - 1) * 42 / (hist.length - 1)); for (let q = x0; q <= x; q++) c.fillRect(q, Math.round(py + (y - py) * (q - x0) / (x - x0)), 2, 2); } py = y; }); c.fillStyle = '#FFD15C'; c.fillRect(252, py - 1, 4, 4); }
  }} />{mail && <img src={laiskas} alt="" className="pix laiskas" style={{ left: `${210 / 4.55}%`, top: `${172 / 3.7}%`, width: `${48 / 4.55}%` }} />}</div></div>;
}
/** Vaza, žvakė ir stalas: tai, kas lieka prieš trečią žmogų. */
function fore(p: HTMLImageElement) { const k = document.createElement('canvas'); k.width = 455; k.height = 268; const g = k.getContext('2d')!; g.beginPath(); for (const [x, y, rx, ry] of [[222, 139, 31, 12], [219, 172, 14, 27], [248, 181, 17, 20], [229, 265, 180, 74]]) { g.moveTo(x + rx, y); g.ellipse(x, y, rx, ry, 0, 0, 7); } g.clip(); g.imageSmoothingEnabled = false; g.drawImage(p, 0, 0); return k; }
/** Kavinė: tu kairėje, partneris dešinėje, trečias žmogus už stalo. */
export function Cafe({ me, them, mood = 'nerimas', className = '' }: { me: Avatar; them: Avatar[]; mood?: Look['mood']; className?: string }) {
  return <div className={'scena ' + className}><div className="scena-in" style={{ ['--ar' as string]: 455 / 268, ['--py' as string]: '28%' }}><img src={kavine} alt="" className="pix bg" /><Canvas w={455} h={268} label="Tu ir partneris kavinėje prie stalo" dep={JSON.stringify([me, them, mood])} draw={async c => {
    const [p, l, r] = await Promise.all([img(kavine), img(kavineL), img(kavineR)]); c.drawImage(p, 0, 0);
    if (them[1]) { const t = drawAvatar(them[1], 118, { bare: true, mood, flip: true }); c.drawImage(t, 0, 0, 118, 118, 170, 34, 118, 118); c.drawImage(fore(p), 0, 0); }
    const t = document.createElement('canvas'); t.width = 455; t.height = 268; const g = t.getContext('2d')!; g.drawImage(p, 0, 0); tint(g, l, me, 52); tint(g, r, them[0], 176);
    c.drawImage(g.canvas, 0, 0, 200, 268, 0, 0, 200, 268); c.drawImage(g.canvas, 284, 0, 171, 268, 284, 0, 171, 268); head(c, me, 124, 72, 34, { mood, rim: 'r' }); head(c, them[0], 112, 289, 56, { mood, flip: true, rim: 'l' });
    g.clearRect(0, 0, 455, 268); tint(g, l, me, 52); tint(g, r, them[0], 176); c.drawImage(t, 142, 124, 30, 40, 142, 124, 30, 40); c.drawImage(t, 300, 128, 28, 30, 300, 128, 28, 30);
  }} /></div></div>;
}
/** Paprastas fono piešinys, kuris užpildo jam skirtą vietą. */
export const Pic = ({ src, className = '', pos = '50% 50%', alt = '' }: { src: string; className?: string; pos?: string; alt?: string }) => <img src={src} alt={alt} className={'pix object-cover w-full h-full ' + className} style={{ objectPosition: pos }} draggable={false} />;
