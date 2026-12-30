import type { PlayerView } from '../../shared/view.ts';
import { eur } from '../../shared/util.ts';
export const ASK: Record<string, string> = { share: 'Noriu didesnės pelno dalies', stake: 'Noriu investuoti mažiau', contract: 'Noriu oficialios sutarties', deposit: 'Noriu užstato', talk: 'Prieik, pasikalbėkime' };
export const REASON: Record<string, string> = { share: 'Netinka pelno dalis', risk: 'Per didelė rizika', trust: 'Trūksta garantijų', alt: 'Turiu geresnę alternatyvą', later: 'Gal kitą raundą' };
export const PROMISE: Record<string, string> = { none: 'Be papildomo pažado', next: 'Kitą raundą dirbsime kartu', info: 'Pasidalysiu informacija', exclusive: 'Šį raundą su kitais nesitarsiu' };
export const STATUS: Record<string, string> = { open: 'Galioja', signed: 'Pasirašyta', rejected: 'Atsisakyta', expired: 'Nebegalioja', cancelled: 'Atšaukta' };
export const pendingFor = (v: PlayerView) => v.offers.filter(o => o.status === 'open' && !o.accepted.includes(v.me.id)).length + v.sides.filter(s => s.status === 'open' && s.toId === v.me.id).length;
export function todo(v: PlayerView): { t: string; go?: string; cta?: string; urgent?: boolean } {
  if (v.pausedAt) return { t: 'Žaidimas pristabdytas. Pažiūrėk į mokytoją.' };
  switch (v.phase) {
    case 'negotiate': { const p = pendingFor(v); if (v.me.primary && !v.mech.invest) return { t: 'Sandoris pasirašytas. Lauk derybų pabaigos.' }; if (v.me.primary) return { t: v.trade ? 'Susitarimas pasirašytas. Dar gali investuoti.' : 'Sandoris pasirašytas. Dar gali investuoti.', go: 'investicijos', cta: 'Investuoti' }; if (p) return { t: p === 1 ? 'Tavo atsakymo laukia pasiūlymas.' : `Tavo atsakymo laukia pasiūlymai: ${p}.`, go: 'pasiulymai', cta: 'Atsakyti', urgent: true }; if (v.offers.some(o => o.status === 'open')) return { t: 'Pasiūlymas išsiųstas. Prieik ir derėkis gyvai.', go: 'pasiulymai', cta: 'Peržiūrėti' }; if (v.me.altAccepted) return { t: `Pasirinkai garantuotus ${eur(v.me.alt.amount)}. Dar gali persigalvoti.`, go: 'projektai', cta: 'Keisti' }; if (v.me.wantMatch) return { t: 'Ieškome tau partnerio. Kol kas pakalbėk su klasiokais.' }; return { t: 'Susirask partnerį ir susitarkite dėl sandorio.', go: 'projektai', cta: 'Projektai' }; }
    case 'reveal': return { t: 'Raundas baigėsi. Aptarkite rezultatus.', go: 'sutartys', cta: 'Rezultatas' }; case 'decide': return { t: 'Partneriai priima slaptus sprendimus.' }; case 'midbreak': return { t: 'Pertrauka: aptariame pirmąją žaidimo pusę.' }; default: return { t: '' };
  }
}
