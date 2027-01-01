import type { Phase } from '../types.ts';
/** Klausimai klasei. Balsuojama telefonuose, projektoriuje rodomos tik sumos. */
export interface LiveQ { id: string; kind: 'poll' | 'guess' | 'goal'; title: string; q: string; opts: string[]; after: string; when: Phase[]; metric?: 'coop' | 'equal' | 'failed' | 'unequal' | 'counters' | 'newpairs' | 'business' | 'safe'; target?: (n: number) => number; }
export const LIVE: LiveQ[] = [
  { id: 'dabar', kind: 'poll', title: 'Ką rinktumeisi?', q: 'Kada norėtum gauti pinigus?', opts: ['150 € dabar', 'Po 60 € per kitus tris raundus'], after: '3 × 60 € = 180 €. Tai 30 € daugiau, bet reikia palaukti. Kada verta pinigus gauti anksčiau?', when: ['negotiate', 'tutorial', 'midbreak'] },
  { id: 'saugu', kind: 'poll', title: 'Ką rinktumeisi?', q: 'Kuris pasiūlymas geresnis?', opts: ['150 € tikrai', '300 €, bet pavyksta tik kas antrą kartą'], after: 'Vidutiniškai abu duoda po 150 €. Skiriasi tik rizika.', when: ['negotiate', 'midbreak'] },
  { id: 'ideja', kind: 'poll', title: 'Kaip dalytum?', q: 'Vienas sugalvojo idėją, kitas įdėjo 500 €. Kas turėtų gauti daugiau?', opts: ['Tas, kas sugalvojo', 'Tas, kas įdėjo pinigų', 'Po lygiai'], after: 'Vieno teisingo atsakymo nėra. Todėl dėl to ir derimasi.', when: ['negotiate', 'midbreak', 'reflection'] },
  { id: 'zodis', kind: 'poll', title: 'Kaip elgtumeisi?', q: 'Partneris prieš tris raundus sulaužė pažadą. Dabar siūlo gerą sandorį. Ką darytum?', opts: ['Sutikčiau', 'Sutikčiau tik su sutartimi', 'Atsisakyčiau'], after: 'Sutartis kainuoja, bet leidžia dirbti ir su tuo, kuriuo dar nepasitiki.', when: ['negotiate', 'midbreak', 'reflection'] },
  { id: 'pirmas', kind: 'poll', title: 'Derybų klausimas', q: 'Kas turėtų pirmas pasakyti kainą?', opts: ['Aš', 'Kitas žmogus'], after: 'Jei gerai žinai, kiek daiktas vertas, verta pradėti pačiam. Jei nežinai, geriau pirma paklausyti.', when: ['negotiate', 'midbreak'] },
  { id: 'sutartis', kind: 'poll', title: 'Verta ar ne?', q: 'Sutartis kainuotų 60 €. Prarasti galėtum 400 €. Ar pasirašytum?', opts: ['Taip, visada', 'Tik su nepažįstamu', 'Ne, pasitikėčiau'], after: 'Jei partneris žodžio nesilaiko dažniau nei vieną kartą iš septynių, sutartis apsimoka.', when: ['negotiate', 'midbreak'] },
  { id: 'reikia', kind: 'poll', title: 'Ką sakysi?', q: 'Tau siūlo 300 €, bet žinai, kad partneriui tavęs labai reikia. Ką sakysi?', opts: ['Sutinku, ačiū', 'Už 400 € sutikčiau iš karto', 'O ką dar galėtum pasiūlyti?', 'Turiu pagalvoti, grįšiu po minutės'], after: 'Pirmas atsakymas greičiausias, antras aiškiausias, trečias duoda daugiau žinių, ketvirtas laiko palyginti.', when: ['negotiate', 'midbreak'] },
  { id: 'prasytojas', kind: 'poll', title: 'Ką sakysi?', q: 'Partneris sako: „Arba per pusę, arba nieko.“ Tu įdedi dvigubai daugiau pinigų. Ką sakysi?', opts: ['Gerai, per pusę', 'Paaiškinu, kodėl noriu daugiau', 'Siūlau įdėti po lygiai', 'Einu pas kitą'], after: 'Antras ir trečias atsakymai tęsia derybas. Ketvirtas veikia tik tada, kai tikrai turi kitą partnerį.', when: ['negotiate', 'midbreak'] },
  { id: 'spejimas', kind: 'guess', title: 'Spėk', q: 'Kiek žaidėjų šį raundą laikysis žodžio?', opts: ['Mažiau nei pusė', 'Nuo 50 iki 74 %', 'Nuo 75 iki 94 %', 'Beveik visi'], after: '', when: ['negotiate', 'decide'], metric: 'coop' },
  { id: 'lygu', kind: 'guess', title: 'Spėk', q: 'Kiek šio raundo sandorių pelną dalijasi lygiai per pusę?', opts: ['Mažiau nei ketvirtadalis', 'Nuo 25 iki 49 %', 'Nuo 50 iki 74 %', '75 % arba daugiau'], after: '', when: ['negotiate', 'decide'], metric: 'equal' },
  { id: 'nesekme', kind: 'guess', title: 'Spėk', q: 'Kiek šio raundo projektų nepavyks?', opts: ['Nė vienas', 'Vienas arba du', 'Trys arba daugiau'], after: '', when: ['negotiate', 'decide'], metric: 'failed' },
  { id: 'verslai', kind: 'guess', title: 'Spėk', q: 'Kiek naujų verslų šį raundą atsiras mieste?', opts: ['Mažiau nei 3', 'Nuo 3 iki 5', '6 arba daugiau'], after: '', when: ['negotiate', 'decide'], metric: 'business' },
  { id: 'apsauga', kind: 'guess', title: 'Spėk', q: 'Kiek šio raundo sandorių bus apsaugoti sutartimi, užstatu arba draudimu?', opts: ['Nė vienas', 'Mažiau nei pusė', 'Pusė arba daugiau'], after: '', when: ['negotiate', 'decide'], metric: 'safe' },
  { id: 'nelygiai', kind: 'goal', title: 'Klasės užduotis', q: 'Sudarykite kelis sandorius, kuriuose pelnas dalijamas ne po lygiai ir abu partneriai su tuo sutinka.', opts: [], after: '', when: ['negotiate'], metric: 'unequal', target: n => Math.max(2, Math.round(n / 6)) },
  { id: 'kitaip', kind: 'goal', title: 'Klasės užduotis', q: 'Nesutikite iš pirmo karto. Atsakykite „Siūlyti kitaip“ ir paaiškinkite kodėl.', opts: [], after: '', when: ['negotiate'], metric: 'counters', target: n => Math.max(2, Math.round(n / 4)) },
  { id: 'nauji', kind: 'goal', title: 'Klasės užduotis', q: 'Šį raundą susitarkite su žmogumi, su kuriuo dar nedirbote.', opts: [], after: '', when: ['negotiate'], metric: 'newpairs', target: n => Math.max(2, Math.round(n / 5)) },
];
export const LIVEQ = Object.fromEntries(LIVE.map(l => [l.id, l]));
/** Trumpi uždaviniai, kai sandoris jau sudarytas. Daugiausia vienas per raundą, premija MINI_PAY. */
export const MINI_PAY = 15;
export interface Mini { id: string; q: string; opts: string[]; ok: number; why: string; }
export const MINIS: Mini[] = [
  { id: 'm1', q: 'Įdėjai 300 € ir gavai 420 €. Kiek uždirbai?', opts: ['120 €', '420 €', '300 €'], ok: 0, why: '420 € minus tavo 300 € yra 120 €.' },
  { id: 'm2', q: 'Pelnas 800 €. Tavo dalis 45 %. Kiek gausi?', opts: ['360 €', '400 €', '450 €'], ok: 0, why: '800 € padaugink iš 0,45 ir gausi 360 €.' },
  { id: 'm3', q: 'Verslas kainuoja 600 € ir kas raundą moka 150 €. Per kiek raundų atgausi pinigus?', opts: ['3', '4', '6'], ok: 1, why: '600 € padalyk iš 150 €. Išeina 4 raundai.' },
  { id: 'm4', q: 'Atsarginis pasiūlymas 180 €. Sandoris duotų 210 €, bet už sutartį sumokėtum 50 €. Kas geriau?', opts: ['Sandoris', 'Atsarginis pasiūlymas', 'Vienodai'], ok: 1, why: 'Iš sandorio liktų 160 €. Tai mažiau nei 180 €.' },
  { id: 'm5', q: 'Kas yra pelnas?', opts: ['Visi gauti pinigai', 'Tai, kas lieka atėmus išlaidas', 'Pinigai banke'], ok: 1, why: 'Iš gautų pinigų atimk viską, ką išleidai.' },
  { id: 'm6', q: 'Pasiskolinai 400 € su 10 % palūkanomis. Kiek grąžinsi?', opts: ['410 €', '440 €', '500 €'], ok: 1, why: '10 % nuo 400 € yra 40 €.' },
  { id: 'm7', q: 'Kuris sandoris rizikingesnis?', opts: ['Gali prarasti 100 €', 'Gali prarasti 600 €'], ok: 1, why: 'Kuo daugiau gali prarasti, tuo didesnė rizika.' },
  { id: 'm8', q: 'Partneris prašo didesnės dalies. Ką verta padaryti pirmiausia?', opts: ['Iškart sutikti', 'Paklausti kodėl', 'Nutraukti pokalbį'], ok: 1, why: 'Išgirdęs priežastį gali pasiūlyti ką nors kita.' },
  { id: 'm9', q: 'Įdėjai 100 €, partneris 300 €. Pelną dalijatės pagal įdėtus pinigus. Kokia tavo dalis?', opts: ['25 %', '33 %', '50 %'], ok: 0, why: 'Iš viso įdėta 400 €. Tavo 100 € yra ketvirtadalis.' },
  { id: 'm10', q: 'Projektas pavyksta kas antrą kartą ir tada duoda 400 €. Kiek vidutiniškai uždirbtum?', opts: ['400 €', '200 €', '100 €'], ok: 1, why: 'Pusę kartų 400 €, pusę kartų 0 €. Vidutiniškai 200 €.' },
  { id: 'm11', q: 'Turi 1 500 € pinigų, 900 € vertės verslą ir 400 € skolą. Kiek vertas tavo turtas?', opts: ['2 800 €', '2 000 €', '2 400 €'], ok: 1, why: '1 500 € plius 900 € minus 400 € yra 2 000 €.' },
  { id: 'm12', q: 'Kada draudimas tikrai padeda?', opts: ['Kai projektas nepavyksta', 'Kai partneris sulaužo pažadą', 'Visada'], ok: 0, why: 'Nuo sulaužyto pažado saugo sutartis arba užstatas.' },
];
export const MINIQ = Object.fromEntries(MINIS.map(m => [m.id, m]));
