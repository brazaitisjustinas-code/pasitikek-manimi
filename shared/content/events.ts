import type { Sector } from '../types.ts';
export interface EventDef {
  id: string; title: string; text: string; tone: 'good' | 'bad' | 'mixed'; dur: number; sectors?: Partial<Record<Sector, number>>; all?: number;
  contract?: number; insurance?: number; alt?: number; repBetray?: number; hideRep?: boolean; showRep?: boolean; liquidity?: number; bankRate?: number; infoPrice?: number;
  investPrice?: number; repeatBonus?: number; leak?: boolean; extra?: boolean; value?: Partial<Record<Sector, number>>; rules?: string[];
}
export const EVENTS: EventDef[] = [
  { id: 'pakilimas', title: 'Ekonomikos pakilimas', text: 'Mieste atidaromos naujos įmonės, žmonės perka daugiau.', tone: 'good', dur: 2, all: 1.1 },
  { id: 'nuosmukis', title: 'Ekonomikos nuosmukis', text: 'Gyventojai taupo, todėl visi verslai uždirba mažiau.', tone: 'bad', dur: 2, all: .88, alt: 1.15, rules: ['Garantuotos alternatyvos +15 %'] },
  { id: 'krize', title: 'Pasitikėjimo krizė', text: 'Po garsios bylos įmonės atidžiau tikrina partnerius.', tone: 'mixed', dur: 1, contract: .5, repBetray: 1.5, rules: ['Oficialios sutartys −50 %', 'Išdavystė reputacijai kainuoja 1,5 karto daugiau'] },
  { id: 'auditas', title: 'Viešas auditas', text: 'Miesto taryba paskelbė visų verslininkų reputacijos duomenis.', tone: 'mixed', dur: 1, showRep: true, repBetray: 1.25, rules: ['Visų reputacija vieša', 'Išdavystė reputacijai kainuoja 25 % daugiau'] },
  { id: 'anonimai', title: 'Anoniminė rinka', text: 'Reputacijos registras laikinai neveikia. Teks klausti ir klausytis.', tone: 'mixed', dur: 1, hideRep: true, rules: ['Kitų žaidėjų reputacija nerodoma'] },
  { id: 'parama', title: 'Lengvatinis finansavimas', text: 'Savivaldybė remia ilgalaikes investicijas.', tone: 'good', dur: 1, investPrice: .85, bankRate: .5, rules: ['Rinkos investicijos −15 %', 'Banko palūkanos perpus mažesnės'] },
  { id: 'draudimas', title: 'Brangsta draudimas', text: 'Po audrų sezono draudikai kelia kainas.', tone: 'bad', dur: 2, insurance: 1.5, rules: ['Draudimo įmokos +50 %'] },
  { id: 'techno', title: 'Technologijų bumas', text: 'Investuotojai varžosi dėl skaitmeninių idėjų.', tone: 'good', dur: 2, sectors: { technologijos: 1.3, menas: 1.1 }, value: { technologijos: 1.15 } },
  { id: 'turizmasM', title: 'Turizmo nuosmukis', text: 'Atšaukti skrydžiai ištuštino viešbučius.', tone: 'bad', dur: 2, sectors: { turizmas: .7, maistas: .9 } },
  { id: 'turizmasP', title: 'Prasidėjo turizmo sezonas', text: 'Gatvėse skamba dešimt kalbų, o viešbučiai pilni.', tone: 'good', dur: 2, sectors: { turizmas: 1.3, maistas: 1.2, pramogos: 1.1 } },
  { id: 'nuomaB', title: 'Brangsta patalpų nuoma', text: 'Savininkai kelia komercinių patalpų kainas.', tone: 'mixed', dur: 2, sectors: { nt: 1.2, maistas: .85, prekyba: .85 }, value: { nt: 1.1 } },
  { id: 'energija', title: 'Šoktelėjo energijos kaina', text: 'Elektra brangi: gamintojams – našta, elektrinėms – aukso amžius.', tone: 'mixed', dur: 2, sectors: { energetika: 1.35, gamyba: .8, maistas: .9 }, value: { gamyba: 1.12 } },
  { id: 'paklausa', title: 'Auga vartotojų paklausa', text: 'Prieš šventes pirkėjai nešykšti pinigų.', tone: 'good', dur: 1, sectors: { prekyba: 1.25, maistas: 1.1, pramogos: 1.1 } },
  { id: 'konkurentai', title: 'Nauji konkurentai', text: 'Į miestą atėjo tarptautinis prekybos tinklas.', tone: 'bad', dur: 2, sectors: { prekyba: .75, paslaugos: .9 } },
  { id: 'nutekejimas', title: 'Informacijos nutekėjimas', text: 'Paslaptingas šaltinis paviešino vieno projekto tikrąją vertę.', tone: 'mixed', dur: 1, leak: true, infoPrice: .7, rules: ['Vieno projekto vertė vieša', 'Dokumentai biržoje −30 %'] },
  { id: 'proga', title: 'Ribota investavimo proga', text: 'Rinkoje atsirado papildomų investicinių pasiūlymų, bet jų nedaug.', tone: 'good', dur: 1, extra: true, rules: ['Daugiau investicijų rinkoje šį raundą'] },
  { id: 'partneryste', title: 'Partnerystės premija', text: 'Verslo rūmai apdovanoja ilgalaikes partnerystes.', tone: 'good', dur: 2, repeatBonus: .15, rules: ['Pakartotinai bendradarbiaujantys partneriai gauna +15 % pelno'] },
  { id: 'palukanos', title: 'Kyla palūkanos', text: 'Centrinis bankas didina palūkanas, skolintis brangiau.', tone: 'bad', dur: 3, bankRate: 2, sectors: { nt: .85 }, value: { nt: .92 }, rules: ['Banko palūkanos dvigubos'] },
  { id: 'likvidumas', title: 'Likvidumo krizė', text: 'Visi nori parduoti, niekas nenori pirkti.', tone: 'bad', dur: 1, liquidity: .75, rules: ['Parduodant turtą bankui gaunama 25 % mažiau'] },
  { id: 'tiekimas', title: 'Sutriko tiekimas', text: 'Laivai įstrigo uostuose, sandėliai tuštėja.', tone: 'bad', dur: 2, sectors: { gamyba: .75, prekyba: .85, paslaugos: 1.1 }, value: { gamyba: 1.15 } },
  { id: 'pramoga', title: 'Pramogų karštinė', text: 'Po ilgos žiemos visi nori koncertų ir festivalių.', tone: 'good', dur: 2, sectors: { pramogos: 1.35, menas: 1.15 } },
  { id: 'menasB', title: 'Meno rinkos pakilimas', text: 'Kolekcininkai medžioja jaunus kūrėjus.', tone: 'good', dur: 1, sectors: { menas: 1.3 }, value: { menas: 1.25 } },
  { id: 'zalioji', title: 'Žalioji pertvarka', text: 'Miestas skatina atsinaujinančią energiją.', tone: 'good', dur: 3, sectors: { energetika: 1.2 }, value: { energetika: 1.1 } },
  { id: 'darborinka', title: 'Trūksta darbuotojų', text: 'Darbdaviai varžosi dėl žmonių, todėl vienkartiniai darbai apmokami geriau.', tone: 'mixed', dur: 1, alt: 1.35, sectors: { paslaugos: .9 }, rules: ['Garantuotos alternatyvos +35 %'] },
  { id: 'kiberataka', title: 'Kibernetinė ataka', text: 'Kelios platformos neveikė dvi dienas.', tone: 'bad', dur: 1, sectors: { technologijos: .7 }, infoPrice: 1.3, rules: ['Dokumentai biržoje +30 %'] },
  { id: 'statybos', title: 'Statybų bumas', text: 'Virš miesto – daugiau kranų nei bokštų.', tone: 'good', dur: 2, sectors: { nt: 1.25, gamyba: 1.2 }, value: { nt: 1.08, gamyba: 1.05 } },
  { id: 'teisevalst', title: 'Nemokamų teisinių konsultacijų savaitė', text: 'Notarai mažina sutarčių kainas.', tone: 'good', dur: 1, contract: .4, insurance: .8, rules: ['Oficialios sutartys −60 %', 'Draudimo įmokos −20 %'] },
  { id: 'lietus', title: 'Lietinga savaitė', text: 'Lauko verslai tuštėja, o kino salės pilnos.', tone: 'mixed', dur: 1, sectors: { turizmas: .8, pramogos: 1.15, energetika: .9 } },
];
export const EVENT: Record<string, EventDef> = Object.fromEntries(EVENTS.map(e => [e.id, e]));
