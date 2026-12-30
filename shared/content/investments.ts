import type { AssetKind, Risk, Sector } from '../types.ts';
export interface InvTpl { id: string; title: string; sector: Sector; kind: AssetKind; risk: Risk; icon: string; cost: number; income: number; term: number | null; desc: string; liq: string; }
/** Vieno investuotojo pirkiniai rinkoje. Pajamos – prieš rinkos įvykius, po priežiūros išlaidų. */
export const INVESTMENTS: InvTpl[] = [
  { id: 'kavosaut', title: 'Kavos automatai', sector: 'maistas', kind: 'fixed', risk: 'low', icon: 'Coffee', cost: 600, income: 220, term: 4, desc: 'Keturi automatai stotyje. Sutartis baigiasi po nustatyto laiko.', liq: 'Vidutinis likvidumas' },
  { id: 'paspirtukai', title: 'Paspirtukų parkas', sector: 'turizmas', kind: 'fixed', risk: 'medium', icon: 'Bike', cost: 400, income: 185, term: 3, desc: 'Greitai atsiperka, bet greitai ir susidėvi.', liq: 'Mažas likvidumas' },
  { id: 'plakatai', title: 'Reklamos stendų nuoma', sector: 'paslaugos', kind: 'fixed', risk: 'low', icon: 'Megaphone', cost: 300, income: 115, term: 4, desc: 'Du stendai prie žiedinės sankryžos ir iš anksto pasirašyta nuomos sutartis.', liq: 'Vidutinis likvidumas' },
  { id: 'obligacija', title: 'Miesto obligacijos', sector: 'nt', kind: 'fixed', risk: 'low', icon: 'Landmark', cost: 500, income: 150, term: 4, desc: 'Skolini pinigus miestui, o jis grąžina dalimis su palūkanomis.', liq: 'Didelis likvidumas' },
  { id: 'skalbykla', title: 'Savitarnos skalbykla', sector: 'paslaugos', kind: 'permanent', risk: 'low', icon: 'WashingMachine', cost: 700, income: 150, term: null, desc: 'Nuobodu, bet pajamos ateina kiekvieną raundą.', liq: 'Mažas likvidumas' },
  { id: 'garazai', title: 'Garažų nuoma', sector: 'nt', kind: 'permanent', risk: 'low', icon: 'Warehouse', cost: 800, income: 160, term: null, desc: 'Šeši garažai miegamajame rajone. Nuomininkai keičiasi retai.', liq: 'Mažas likvidumas' },
  { id: 'kepyklele', title: 'Kepyklėlės dalis', sector: 'maistas', kind: 'permanent', risk: 'medium', icon: 'Croissant', cost: 900, income: 210, term: null, desc: 'Perki pajamų dalį iš veikiančios kepyklos.', liq: 'Mažas likvidumas' },
  { id: 'startuolis2', title: 'Startuolio akcijos', sector: 'technologijos', kind: 'variable', risk: 'high', icon: 'Rocket', cost: 500, income: 160, term: null, desc: 'Pajamos svyruoja: vieną raundą dvigubos, kitą – beveik jokių.', liq: 'Vidutinis likvidumas' },
  { id: 'turizmoag', title: 'Kelionių agentūra', sector: 'turizmas', kind: 'variable', risk: 'medium', icon: 'Compass', cost: 600, income: 170, term: null, desc: 'Sezono metu telefonas nenustoja skambėti.', liq: 'Vidutinis likvidumas' },
  { id: 'drabuzinv', title: 'Drabužių linija', sector: 'prekyba', kind: 'variable', risk: 'medium', icon: 'Shirt', cost: 450, income: 135, term: null, desc: 'Pajamos priklauso nuo mados ir pirkėjų nuotaikos.', liq: 'Vidutinis likvidumas' },
  { id: 'vejas', title: 'Vėjo energijos projektas', sector: 'energetika', kind: 'variable', risk: 'medium', icon: 'Wind', cost: 700, income: 180, term: null, desc: 'Kai vėjas pučia ir energija brangsta, uždirbi daugiau.', liq: 'Mažas likvidumas' },
  { id: 'butas', title: 'Butas nuomai', sector: 'nt', kind: 'alternative', risk: 'low', icon: 'KeyRound', cost: 1000, income: 110, term: null, desc: 'Nedidelė nuoma ir galimybė, kad butas pabrangs. Greitai parduoti sunku.', liq: 'Mažas likvidumas' },
  { id: 'paveikslas', title: 'Jauno menininko paveikslas', sector: 'menas', kind: 'alternative', risk: 'high', icon: 'Palette', cost: 400, income: 0, term: null, desc: 'Pajamų neneša. Uždirbsi tik tada, jei vertė kils.', liq: 'Labai mažas likvidumas' },
  { id: 'monetos', title: 'Kolekcinės monetos', sector: 'menas', kind: 'alternative', risk: 'medium', icon: 'Coins', cost: 300, income: 0, term: null, desc: 'Reta serija. Pirkėjų nedaug, bet jie moka dosniai.', liq: 'Labai mažas likvidumas' },
  { id: 'varis', title: 'Vario atsargos', sector: 'gamyba', kind: 'alternative', risk: 'medium', icon: 'Layers', cost: 500, income: 0, term: null, desc: 'Žaliavos kaina juda kartu su gamybos poreikiu.', liq: 'Didelis likvidumas' },
  { id: 'telkimas', title: 'Sutelktinis finansavimas', sector: 'technologijos', kind: 'fixed', risk: 'medium', icon: 'Users', cost: 200, income: 85, term: 3, desc: 'Kartu su šimtais žmonių finansuoji naują produktą.', liq: 'Mažas likvidumas' },
  { id: 'muzika', title: 'Muzikos katalogo teisės', sector: 'menas', kind: 'permanent', risk: 'medium', icon: 'Disc3', cost: 550, income: 130, term: null, desc: 'Kaskart, kai daina suskamba reklamoje, gauni autorinį atlyginimą.', liq: 'Vidutinis likvidumas' },
];
export const INVEST: Record<string, InvTpl> = Object.fromEntries(INVESTMENTS.map(i => [i.id, i]));
export const KIND_NAME: Record<AssetKind, string> = { fixed: 'Terminuota investicija', permanent: 'Nuolatinis verslas', variable: 'Kintamos grąžos investicija', alternative: 'Alternatyvi investicija' };
/** Aukcionų objektai */
export const LOTS: InvTpl[] = [
  { id: 'l-kioskas', title: 'Vienintelis kioskas oro uoste', sector: 'prekyba', kind: 'permanent', risk: 'medium', icon: 'Plane', cost: 900, income: 270, term: null, desc: 'Išskirtinė vieta, kurios antros tokios nėra.', liq: '' },
  { id: 'l-licencija', title: 'Miesto kavinių licencija', sector: 'maistas', kind: 'fixed', risk: 'low', icon: 'BadgeCheck', cost: 700, income: 290, term: 4, desc: 'Ketverių raundų teisė prekiauti visuose miesto parkuose.', liq: '' },
  { id: 'l-programa', title: 'Populiarios programėlės teisės', sector: 'technologijos', kind: 'variable', risk: 'high', icon: 'Smartphone', cost: 800, income: 280, term: null, desc: 'Kūrėjai parduoda viską, nes kuria kitą projektą.', liq: '' },
  { id: 'l-prieplauka', title: 'Prieplaukos nuomos teisė', sector: 'turizmas', kind: 'permanent', risk: 'medium', icon: 'Anchor', cost: 1000, income: 300, term: null, desc: 'Laivai moka už kiekvieną sustojimą.', liq: '' },
  { id: 'l-elektrine', title: 'Saulės modulių parkas', sector: 'energetika', kind: 'permanent', risk: 'low', icon: 'Sun', cost: 850, income: 230, term: null, desc: 'Veikiantis parkas su ilgalaike elektros pirkimo sutartimi.', liq: '' },
  { id: 'l-arena', title: 'Arenos kavinės', sector: 'pramogos', kind: 'fixed', risk: 'medium', icon: 'Ticket', cost: 750, income: 320, term: 4, desc: 'Kai arenoje koncertas, eilės nesibaigia.', liq: '' },
];
export const LOT: Record<string, InvTpl> = Object.fromEntries(LOTS.map(i => [i.id, i]));
