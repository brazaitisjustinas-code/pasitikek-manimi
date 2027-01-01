import type { Avatar } from '../../shared/types.ts';
import { drawAvatar } from './veikejas.ts';
export { BG, EYE, HAIR, SHIRT, SKIN, SUIT } from './veikejas.ts';
const memo = new Map<string, string>();
/** Portretas nupiešiamas vieną kartą ir laikomas atmintyje: 32 žaidėjų sąrašas telefono neapkrauna. Mažam langeliui yra retesnis tinklelis. */
function url(a: Avatar, N: number) { const k = N + JSON.stringify(a); let u = memo.get(k); if (!u) { if (memo.size > 400) memo.clear(); u = drawAvatar(a, N).toDataURL(); memo.set(k, u); } return u; }
export function AvatarSvg({ a, className = '', title, big }: { a: Avatar; className?: string; title?: string; round?: boolean; big?: boolean }) { return <img src={url(a, big ? 96 : 64)} alt={title ?? ''} className={'pix portretas ' + className} draggable={false} />; }
const p = (skin: number, face: number, eyes: number, eyeColor: number, brows: number, nose: number, mouth: number, hair: number, hairColor: number, beard: number, glasses: number, outfit: number, suit: number, shirt: number, accessory: number, bg: number): Avatar => ({ skin, face, eyes, eyeColor, brows, nose, mouth, hair, hairColor, beard, glasses, outfit, suit, shirt, accessory, bg });
export const PRESETS: Avatar[] = [
  p(0, 1, 0, 4, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0), p(1, 0, 1, 1, 2, 3, 1, 8, 2, 0, 0, 5, 1, 0, 1, 7), p(6, 1, 0, 0, 1, 1, 1, 1, 0, 2, 0, 1, 4, 0, 0, 5), p(5, 0, 1, 0, 0, 3, 3, 5, 0, 0, 0, 7, 0, 5, 1, 2), p(3, 3, 2, 0, 0, 0, 0, 14, 5, 0, 0, 1, 1, 0, 0, 3), p(1, 2, 2, 0, 3, 3, 0, 15, 0, 0, 1, 2, 2, 0, 0, 4),
  p(0, 3, 1, 3, 2, 2, 3, 7, 5, 0, 0, 0, 0, 1, 0, 6), p(2, 1, 0, 1, 1, 0, 2, 13, 1, 5, 0, 1, 3, 0, 0, 1), p(7, 0, 0, 0, 0, 1, 1, 16, 0, 0, 2, 4, 5, 0, 0, 7), p(4, 0, 3, 0, 4, 3, 1, 10, 0, 0, 0, 5, 7, 0, 3, 0), p(0, 2, 0, 2, 0, 1, 0, 4, 7, 1, 4, 3, 0, 1, 0, 2), p(1, 3, 1, 5, 2, 3, 0, 6, 8, 0, 2, 1, 8, 0, 1, 5),
  p(2, 1, 0, 0, 1, 2, 0, 3, 0, 1, 0, 6, 0, 1, 0, 3), p(0, 0, 3, 4, 0, 3, 1, 12, 4, 0, 0, 2, 6, 0, 1, 1), p(5, 1, 4, 0, 3, 1, 2, 0, 0, 4, 3, 0, 2, 0, 0, 4), p(6, 3, 1, 0, 2, 3, 3, 11, 0, 0, 0, 5, 4, 0, 3, 7), p(1, 1, 0, 3, 1, 0, 4, 17, 3, 0, 0, 3, 0, 5, 4, 0), p(3, 0, 1, 1, 4, 2, 1, 9, 1, 0, 0, 4, 1, 0, 0, 5),
  p(0, 1, 4, 5, 3, 1, 2, 13, 8, 2, 1, 0, 2, 1, 2, 2), p(4, 1, 0, 0, 0, 0, 1, 4, 0, 3, 0, 1, 7, 0, 0, 1), p(2, 3, 3, 0, 0, 3, 0, 7, 0, 0, 1, 3, 0, 2, 0, 6), p(1, 0, 0, 4, 2, 0, 1, 14, 9, 0, 2, 2, 3, 0, 0, 7), p(7, 2, 0, 0, 1, 1, 0, 1, 0, 0, 0, 5, 1, 0, 2, 3), p(0, 0, 1, 2, 0, 2, 3, 9, 7, 0, 3, 6, 5, 0, 1, 4),
  p(0, 1, 1, 2, 0, 1, 0, 4, 2, 0, 3, 8, 5, 0, 0, 0), p(0, 0, 1, 0, 2, 3, 0, 6, 0, 0, 0, 7, 0, 0, 1, 0), p(1, 1, 0, 0, 0, 2, 0, 15, 10, 0, 0, 8, 10, 0, 4, 1), p(0, 0, 3, 2, 0, 3, 1, 8, 1, 0, 0, 8, 5, 0, 8, 0),
  p(5, 2, 2, 0, 0, 1, 4, 3, 0, 0, 0, 2, 7, 0, 3, 0), p(1, 1, 2, 0, 1, 0, 0, 2, 0, 1, 0, 1, 0, 3, 0, 5), p(3, 3, 1, 2, 2, 3, 1, 8, 9, 0, 0, 7, 0, 4, 3, 2), p(6, 0, 4, 0, 4, 1, 0, 10, 0, 0, 4, 0, 1, 2, 0, 1),
];
