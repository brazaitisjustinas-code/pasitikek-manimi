import type { PlayerView } from '../../shared/view.ts';
/** Kabineto lygiai. Tik vaizdas: žaidimo skaičių jie nekeičia, o pasiektas lygis neprarandamas. */
export const LEVELS = [{ name: 'Pirmasis kabinetas', k: 0 }, { name: 'Augantis verslas', k: 1.25 }, { name: 'Nuosavas biuras', k: 1.7 }, { name: 'Vadovo kabinetas', k: 2.3 }, { name: 'Miesto panorama', k: 3 }];
const mul = (v: PlayerView) => (v.mode === 'long' ? 1.35 : 1);
const need = (v: PlayerView, i: number) => (i ? Math.round(v.settings.startCash * LEVELS[i].k * mul(v) / 100) * 100 : 0);
export const levelOf = (v: PlayerView) => { const top = Math.max(v.money.total, ...v.me.nwHistory); let l = 1; LEVELS.forEach((_, i) => { if (top >= need(v, i)) l = i + 1; }); return l; };
export const nextLevel = (v: PlayerView) => { const l = levelOf(v); return l < LEVELS.length ? need(v, l) : null; };
