import type { Sector } from '../types.ts';
export interface EventDef {
  id: string; title: string; text: string; tone: 'good' | 'bad' | 'mixed'; dur: number; sectors?: Partial<Record<Sector, number>>; all?: number;
  contract?: number; insurance?: number; alt?: number; repBetray?: number; hideRep?: boolean; showRep?: boolean; liquidity?: number; bankRate?: number; infoPrice?: number;
  investPrice?: number; repeatBonus?: number; leak?: boolean; extra?: boolean; value?: Partial<Record<Sector, number>>; rules?: string[];
}
export const EVENTS: EventDef[] = [
  { id: 'pakilimas', title: 'Mieste daugiau pinigų', text: 'Atsidarė naujų darboviečių, todėl žmonės perka daugiau.', tone: 'good', dur: 2, all: 1.1 },
  { id: 'nuosmukis', title: 'Žmonės taupo', text: 'Gyventojai perka mažiau, todėl visi verslai uždirba mažiau.', tone: 'bad', dur: 2, all: .88, alt: 1.15, rules: ['Atsarginiai pasiūlymai +15 %'] },
  { id: 'krize', title: 'Visi tikrina partnerius', text: 'Po garsios apgavystės įmonės atidžiau renkasi, su kuo dirbti.', tone: 'mixed', dur: 1, contract: .5, repBetray: 1.5, rules: ['Oficialios sutartys −50 %', 'Sulaužytas pažadas reputacijai kainuoja 1,5 karto daugiau'] },
  { id: 'auditas', title: 'Reputacija matoma visiems', text: 'Miesto taryba paskelbė visų verslininkų reputaciją.', tone: 'mixed', dur: 1, showRep: true, repBetray: 1.25, rules: ['Visų reputacija matoma', 'Sulaužytas pažadas reputacijai kainuoja 25 % daugiau'] },
  { id: 'anonimai', title: 'Dingo reputacijos sąrašas', text: 'Šį raundą kitų reputacijos nematysi. Teks klausti jų pačių.', tone: 'mixed', dur: 1, hideRep: true, rules: ['Kitų žaidėjų reputacija nerodoma'] },
  { id: 'parama', title: 'Miestas padeda investuoti', text: 'Miesto valdžia prideda pinigų tiems, kas perka verslus.', tone: 'good', dur: 1, investPrice: .85, bankRate: .5, rules: ['Investicijos −15 %', 'Banko palūkanos perpus mažesnės'] },
  { id: 'draudimas', title: 'Brangsta draudimas', text: 'Po audrų draudimo bendrovės pakėlė kainas.', tone: 'bad', dur: 2, insurance: 1.5, rules: ['Draudimas +50 %'] },
  { id: 'techno', title: 'Visi nori programėlių', text: 'Investuotojai varžosi dėl naujų technologijų idėjų.', tone: 'good', dur: 2, sectors: { technologijos: 1.3, menas: 1.1 }, value: { technologijos: 1.15 } },
  { id: 'turizmasM', title: 'Atšaukti skrydžiai', text: 'Turistų atvyksta mažiau, viešbučiai pustuščiai.', tone: 'bad', dur: 2, sectors: { turizmas: .7, maistas: .9 } },
  { id: 'turizmasP', title: 'Atvyko turistai', text: 'Viešbučiai pilni, prie kavinių eilės.', tone: 'good', dur: 2, sectors: { turizmas: 1.3, maistas: 1.2, pramogos: 1.1 } },
  { id: 'nuomaB', title: 'Brangsta patalpų nuoma', text: 'Kas patalpas nuomoja, tas uždirba. Kavinėms ir parduotuvėms sunkiau.', tone: 'mixed', dur: 2, sectors: { nt: 1.2, maistas: .85, prekyba: .85 }, value: { nt: 1.1 } },
  { id: 'energija', title: 'Brangsta elektra', text: 'Elektrinės uždirba daugiau, o gamykloms ir kepykloms sunkiau.', tone: 'mixed', dur: 2, sectors: { energetika: 1.35, gamyba: .8, maistas: .9 }, value: { gamyba: 1.12 } },
  { id: 'paklausa', title: 'Prieš šventes perkama daugiau', text: 'Žmonės ieško dovanų ir skanėstų.', tone: 'good', dur: 1, sectors: { prekyba: 1.25, maistas: 1.1, pramogos: 1.1 } },
  { id: 'konkurentai', title: 'Atvyko didelis prekybos tinklas', text: 'Mažoms parduotuvėms bus sunkiau pritraukti pirkėjų.', tone: 'bad', dur: 2, sectors: { prekyba: .75, paslaugos: .9 } },
  { id: 'nutekejimas', title: 'Nutekėjo dokumentai', text: 'Kažkas paviešino vieno projekto tikrą pelną.', tone: 'mixed', dur: 1, leak: true, infoPrice: .7, rules: ['Vieno projekto pelnas matomas visiems', 'Dokumentai biržoje −30 %'] },
  { id: 'proga', title: 'Daugiau investicijų', text: 'Šį raundą atsirado papildomų investicijų. Jų nedaug.', tone: 'good', dur: 1, extra: true, rules: ['Daugiau pasirinkimų investicijų skiltyje'] },
  { id: 'partneryste', title: 'Premija seniems partneriams', text: 'Miestas apdovanoja tuos, kurie dirba kartu ne pirmą kartą.', tone: 'good', dur: 2, repeatBonus: .15, rules: ['Jei su partneriu jau laikėtės žodžio, pelnas +15 %'] },
  { id: 'palukanos', title: 'Brangsta paskolos', text: 'Bankas padidino palūkanas, todėl skolintis brangiau.', tone: 'bad', dur: 3, bankRate: 2, sectors: { nt: .85 }, value: { nt: .92 }, rules: ['Banko palūkanos dvigubos'] },
  { id: 'likvidumas', title: 'Sunku parduoti', text: 'Daug kas nori parduoti, bet mažai kas perka.', tone: 'bad', dur: 1, liquidity: .75, rules: ['Parduodamas bankui gausi 25 % mažiau'] },
  { id: 'tiekimas', title: 'Vėluoja prekės', text: 'Laivai įstrigo uostuose, sandėliai tuštėja.', tone: 'bad', dur: 2, sectors: { gamyba: .75, prekyba: .85, paslaugos: 1.1 }, value: { gamyba: 1.15 } },
  { id: 'pramoga', title: 'Visi nori į koncertus', text: 'Po ilgos žiemos bilietai dingsta per dieną.', tone: 'good', dur: 2, sectors: { pramogos: 1.35, menas: 1.15 } },
  { id: 'menasB', title: 'Perkami jaunų menininkų darbai', text: 'Kolekcininkai ieško naujų vardų.', tone: 'good', dur: 1, sectors: { menas: 1.3 }, value: { menas: 1.25 } },
  { id: 'zalioji', title: 'Miestas remia saulę ir vėją', text: 'Švari energija uždirba daugiau.', tone: 'good', dur: 3, sectors: { energetika: 1.2 }, value: { energetika: 1.1 } },
  { id: 'darborinka', title: 'Trūksta darbuotojų', text: 'Už laikinus darbus dabar mokama daugiau.', tone: 'mixed', dur: 1, alt: 1.35, sectors: { paslaugos: .9 }, rules: ['Atsarginiai pasiūlymai +35 %'] },
  { id: 'kiberataka', title: 'Įsilaužimas į sistemas', text: 'Kelios programėlės neveikė dvi dienas.', tone: 'bad', dur: 1, sectors: { technologijos: .7 }, infoPrice: 1.3, rules: ['Dokumentai biržoje +30 %'] },
  { id: 'statybos', title: 'Statoma daug namų', text: 'Dirba visi miesto kranai.', tone: 'good', dur: 2, sectors: { nt: 1.25, gamyba: 1.2 }, value: { nt: 1.08, gamyba: 1.05 } },
  { id: 'teisevalst', title: 'Pigios sutartys', text: 'Šią savaitę teisininkai dirba pigiau.', tone: 'good', dur: 1, contract: .4, insurance: .8, rules: ['Oficialios sutartys −60 %', 'Draudimas −20 %'] },
  { id: 'lietus', title: 'Visą savaitę lyja', text: 'Lauko kavinės tuščios, kino salės pilnos.', tone: 'mixed', dur: 1, sectors: { turizmas: .8, pramogos: 1.15, energetika: .9 } },
];
export const EVENT: Record<string, EventDef> = Object.fromEntries(EVENTS.map(e => [e.id, e]));
