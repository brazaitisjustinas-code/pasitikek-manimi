import type { AssetKind, Risk, Sector } from '../types.ts';
export interface InvTpl { id: string; title: string; sector: Sector; kind: AssetKind; risk: Risk; icon: string; cost: number; income: number; term: number | null; desc: string; liq: string; }
/** Vieno investuotojo pirkiniai rinkoje. Pajamos – prieš rinkos įvykius, po priežiūros išlaidų. */
export const INVESTMENTS: InvTpl[] = [
  { id: 'kavosaut', title: 'Karšto šokolado automatai', sector: 'maistas', kind: 'fixed', risk: 'low', icon: 'Coffee', cost: 600, income: 220, term: 4, desc: 'Keturi automatai stotyje. Kai baigsis sutartis, juos išveš.', liq: 'Parduoti vidutiniškai lengva' },
  { id: 'paspirtukai', title: 'Paspirtukų nuoma', sector: 'turizmas', kind: 'fixed', risk: 'medium', icon: 'Bike', cost: 400, income: 185, term: 3, desc: 'Pinigus atgauni greitai, bet paspirtukai greitai susidėvi.', liq: 'Parduoti sunku' },
  { id: 'plakatai', title: 'Reklamos stendai', sector: 'paslaugos', kind: 'fixed', risk: 'low', icon: 'Megaphone', cost: 300, income: 115, term: 4, desc: 'Du stendai prie didelės sankryžos. Nuomininkas jau sutaręs mokėti.', liq: 'Parduoti vidutiniškai lengva' },
  { id: 'obligacija', title: 'Paskola miestui', sector: 'nt', kind: 'fixed', risk: 'low', icon: 'Landmark', cost: 500, income: 150, term: 4, desc: 'Skolini miestui pinigus sporto aikštynui. Miestas grąžina dalimis ir sumoka daugiau, nei pasiskolino.', liq: 'Parduoti lengva' },
  { id: 'skalbykla', title: 'Savitarnos skalbykla', sector: 'paslaugos', kind: 'permanent', risk: 'low', icon: 'WashingMachine', cost: 700, income: 150, term: null, desc: 'Žmonės skalbia visada, todėl pajamos beveik nesikeičia.', liq: 'Parduoti sunku' },
  { id: 'garazai', title: 'Garažų nuoma', sector: 'nt', kind: 'permanent', risk: 'low', icon: 'Warehouse', cost: 800, income: 160, term: null, desc: 'Šeši garažai. Nuomininkai keičiasi retai.', liq: 'Parduoti sunku' },
  { id: 'kepyklele', title: 'Dalis kepyklos', sector: 'maistas', kind: 'permanent', risk: 'medium', icon: 'Croissant', cost: 900, income: 210, term: null, desc: 'Kepykla jau veikia, tu perki dalį jos pajamų.', liq: 'Parduoti sunku' },
  { id: 'startuolis2', title: 'Dalis naujos programėlės', sector: 'technologijos', kind: 'variable', risk: 'high', icon: 'Rocket', cost: 500, income: 160, term: null, desc: 'Vieną raundą gali gauti dvigubai, kitą beveik nieko.', liq: 'Parduoti vidutiniškai lengva' },
  { id: 'turizmoag', title: 'Ekskursijų įmonė', sector: 'turizmas', kind: 'variable', risk: 'medium', icon: 'Compass', cost: 600, income: 170, term: null, desc: 'Vasarą autobusai pilni, rudenį ramiau.', liq: 'Parduoti vidutiniškai lengva' },
  { id: 'drabuzinv', title: 'Marškinėlių parduotuvė', sector: 'prekyba', kind: 'variable', risk: 'medium', icon: 'Shirt', cost: 450, income: 135, term: null, desc: 'Pajamos priklauso nuo to, kas tuo metu madinga.', liq: 'Parduoti vidutiniškai lengva' },
  { id: 'vejas', title: 'Vėjo malūno dalis', sector: 'energetika', kind: 'variable', risk: 'medium', icon: 'Wind', cost: 700, income: 180, term: null, desc: 'Kai pučia vėjas ir brangsta elektra, gauni daugiau.', liq: 'Parduoti sunku' },
  { id: 'butas', title: 'Butas nuomai', sector: 'nt', kind: 'alternative', risk: 'low', icon: 'KeyRound', cost: 1000, income: 110, term: null, desc: 'Nuoma nedidelė, bet butas gali pabrangti. Greitai jo neparduosi.', liq: 'Parduoti sunku' },
  { id: 'paveikslas', title: 'Jauno menininko paveikslas', sector: 'menas', kind: 'alternative', risk: 'high', icon: 'Palette', cost: 400, income: 0, term: null, desc: 'Pajamų neduoda. Uždirbsi tik tada, jei paveikslas pabrangs.', liq: 'Parduoti labai sunku' },
  { id: 'monetos', title: 'Senų monetų rinkinys', sector: 'menas', kind: 'alternative', risk: 'medium', icon: 'Coins', cost: 300, income: 0, term: null, desc: 'Pajamų neduoda. Vertė keičiasi kiekvieną raundą.', liq: 'Parduoti labai sunku' },
  { id: 'varis', title: 'Vario ritės', sector: 'gamyba', kind: 'alternative', risk: 'medium', icon: 'Layers', cost: 500, income: 0, term: null, desc: 'Pajamų neduoda. Varis brangsta, kai gamykloms jo reikia daugiau.', liq: 'Parduoti lengva' },
  { id: 'telkimas', title: 'Naujas stalo žaidimas', sector: 'technologijos', kind: 'fixed', risk: 'medium', icon: 'Users', cost: 200, income: 85, term: 3, desc: 'Kartu su daugeliu žmonių finansuoji žaidimo leidybą ir gauni dalį pajamų.', liq: 'Parduoti sunku' },
  { id: 'muzika', title: 'Dainų teisės', sector: 'menas', kind: 'permanent', risk: 'medium', icon: 'Disc3', cost: 550, income: 130, term: null, desc: 'Kaskart, kai daina suskamba reklamoje, gauni pinigų.', liq: 'Parduoti vidutiniškai lengva' },
];
export const INVEST: Record<string, InvTpl> = Object.fromEntries(INVESTMENTS.map(i => [i.id, i]));
export const KIND_NAME: Record<AssetKind, string> = { fixed: 'Baigiasi po kelių raundų', permanent: 'Moka kiekvieną raundą', variable: 'Pajamos keičiasi', alternative: 'Gali pabrangti arba atpigti' };
/** Aukcionų objektai */
export const LOTS: InvTpl[] = [
  { id: 'l-kioskas', title: 'Vienintelis kioskas oro uoste', sector: 'prekyba', kind: 'permanent', risk: 'medium', icon: 'Plane', cost: 900, income: 270, term: null, desc: 'Kito tokio nėra, todėl pirkėjai ateina patys.', liq: '' },
  { id: 'l-licencija', title: 'Teisė prekiauti parkuose', sector: 'maistas', kind: 'fixed', risk: 'low', icon: 'BadgeCheck', cost: 700, income: 290, term: 4, desc: 'Keturis raundus gali prekiauti visuose miesto parkuose.', liq: '' },
  { id: 'l-programa', title: 'Populiari programėlė', sector: 'technologijos', kind: 'variable', risk: 'high', icon: 'Smartphone', cost: 800, income: 280, term: null, desc: 'Kūrėjai parduoda programėlę, nes kuria kitą.', liq: '' },
  { id: 'l-prieplauka', title: 'Prieplauka', sector: 'turizmas', kind: 'permanent', risk: 'medium', icon: 'Anchor', cost: 1000, income: 300, term: null, desc: 'Laivai moka už kiekvieną sustojimą.', liq: '' },
  { id: 'l-elektrine', title: 'Saulės elektrinė', sector: 'energetika', kind: 'permanent', risk: 'low', icon: 'Sun', cost: 850, income: 230, term: null, desc: 'Jau veikia ir turi nuolatinį pirkėją.', liq: '' },
  { id: 'l-arena', title: 'Kavinės arenoje', sector: 'pramogos', kind: 'fixed', risk: 'medium', icon: 'Ticket', cost: 750, income: 320, term: 4, desc: 'Kai vyksta koncertas, eilės ilgos.', liq: '' },
];
export const LOT: Record<string, InvTpl> = Object.fromEntries(LOTS.map(i => [i.id, i]));
