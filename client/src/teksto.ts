import type { PlayerView } from '../../shared/view.ts';
import type { Mech } from '../../shared/types.ts';
import { eur, kiek } from '../../shared/util.ts';
export const ASK: Record<string, string> = { share: 'Noriu didesnės pelno dalies', stake: 'Noriu investuoti mažiau', contract: 'Noriu oficialios sutarties', deposit: 'Noriu užstato', talk: 'Prieik, pasikalbėkime gyvai' };
export const REASON: Record<string, string> = { share: 'Netinka pelno dalis', risk: 'Per didelė rizika', trust: 'Noriu saugesnio susitarimo', alt: 'Turiu geresnį pasiūlymą', later: 'Gal kitą raundą' };
export const PROMISE: Record<string, string> = { none: 'Be papildomo pažado', next: 'Kitą raundą dirbsime kartu', info: 'Pasidalysiu informacija', exclusive: 'Šį raundą su kitais nesitarsiu' };
/** Klausimas sandorio ekrano viršuje pagal projektą. */
export const KL: Record<string, string> = { knygos: 'Surengiam vadovėlių mugę?', limonadas: 'Pardavinėjam limonadą parke?', plovykla: 'Plaunam automobilius?', augalai: 'Surengiam augalų turgelį?', remontas: 'Atidarom dviračių dirbtuvėlę?', skrajutes: 'Spausdinam šventės plakatus?', kepykla: 'Atidarom kepyklėlę?', vertimai: 'Išverčiam svetainę?', drabuziai: 'Kuriam klasės džemperius?', nuoma: 'Nuomojam dviračius?', fotostudija: 'Fotografuojam išleistuves?', turnyras: 'Rengiam krepšinio turnyrą?', agentura: 'Kuriam reklamą kebabinei?', pristatymas: 'Vežam pietus į biurus?', baldai: 'Gaminam rašomuosius stalus?', renginiai: 'Rengiam gimtadienį 200 svečių?', eparduotuve: 'Parduodam telefonų dėklus?', zygiai: 'Vedam naktinį žygį?', kursai: 'Rengiam žaidimų kūrimo stovyklą?', kioskas: 'Vežam ledus į pajūrį?', spausdinimas: 'Spausdinam daiktus 3D?', muge: 'Atidarom namelį Kalėdų mugėje?', tinklalaide: 'Įrašom tinklalaidę?', stogai: 'Rodom kiną ant stogo?', programele: 'Kuriam tvarkaraščio programėlę?', festivalis: 'Rengiam festivalį prie ežero?', zaidimas: 'Kuriam žaidimą apie miestą?', startuolis: 'Kuriam programą parduotuvėms?', filmas: 'Filmuojam konkursui?', importas: 'Perkam konteinerį kavos?', mados: 'Rengiam drabužių šou?', dronai: 'Rengiam dronų šou?', robotai: 'Kuriam robotą valgyklai?', koncertas: 'Rengiam koncertą?', burlaivis: 'Plaukiam burlaiviu?', namukai: 'Statom namelius medžiuose?', parodos: 'Rengiam šviesų parodą?', dangoraizis: 'Statom aukščiausią namą mieste?', vaistai: 'Kuriam greitą gripo testą?', kosmosas: 'Paleidžiam palydovą?', lenktynes: 'Rengiam kartingų lenktynes?', aukso: 'Perkam retas korteles?', kavine: 'Atidarom antrą kebabinę?', restoranas: 'Atidarom piceriją?', sportoklubas: 'Atidarom laipiojimo salę?', viesbutis: 'Atidarom nakvynės namus?', kinas: 'Atidarom mažą kino salę?', saule: 'Statom saulės elektrinę?', bendradarbystes: 'Atidarom vietą mokytis?', mokymai: 'Kuriam kalbų programėlę?', patentas: 'Gaminam kuprinę, kuri krauna telefoną?', daina: 'Įrašom dainą?', automatai: 'Statom užkandžių automatus?', ukis: 'Statom vėjo malūną?' };
const BEN: Record<string, string> = { Surengiam: 'surengti', Pardavinėjam: 'pardavinėti', Plaunam: 'plauti', Atidarom: 'atidaryti', Spausdinam: 'spausdinti', Išverčiam: 'išversti', Kuriam: 'kurti', Nuomojam: 'nuomoti', Fotografuojam: 'fotografuoti', Rengiam: 'rengti', Vežam: 'vežti', Gaminam: 'gaminti', Parduodam: 'parduoti', Vedam: 'vesti', Įrašom: 'įrašyti', Rodom: 'rodyti', Perkam: 'pirkti', Filmuojam: 'filmuoti', Plaukiam: 'plaukti', Statom: 'statyti', Paleidžiam: 'paleisti' };
/** Tas pats klausimas kaip veiksmas: „Atidarom kepyklėlę?“ tampa „atidaryti kepyklėlę“. */
export const kaDaryti = (tpl: string) => { const q = (KL[tpl] ?? 'Atidarom verslą?').slice(0, -1).split(' '); return [BEN[q[0]] ?? q[0], ...q.slice(1)].join(' '); };
export const STATUS: Record<string, string> = { open: 'Galioja', signed: 'Pasirašyta', rejected: 'Atsisakyta', expired: 'Laikas baigėsi', cancelled: 'Atšaukta' };

/** Trumpi paaiškinimai prie „?“ mygtukų: sakinys, pavyzdys ir kaip tai vadina ekonomistai. */
export const TERMS = {
  turtas: { t: 'Kiek vertas tavo turtas', x: 'Sudėk turimus pinigus, verslų vertę ir tai, ką tau skolingi kiti. Tada atimk savo skolas.', e: 'Turi 1 500 €, verslą už 900 € ir 400 € skolą. Turtas vertas 2 000 €.', n: 'grynoji vertė' },
  atideta: { t: 'Pinigai atidėti sandoriui', x: 'Kai pasirašai, tavo įdedami pinigai atidedami. Jei viskas pavyks, raundo pabaigoje jie sugrįš.', e: 'Turėjai 2 000 €, į projektą įdėjai 200 €. Kol raundas nesibaigė, gali leisti 1 800 €.', n: 'rezervuota investicija' },
  atsarga: { t: 'Atsarginis pasiūlymas', x: 'Tiek tikrai gausi, jei šį raundą su niekuo nesusitarsi. Sudaręs sandorį šių pinigų negausi.', e: 'Atsarginis pasiūlymas yra 180 €. Sandoris, kuris duoda 150 €, tau neapsimoka.', n: 'Atsarginis pasiūlymas' },
  dalis: { t: 'Kokia verslo dalis priklauso tau', x: 'Kiek procentų verslo turi, tiek procentų pajamų ir gauni.', e: 'Tau priklauso 40 %. Verslas uždirbo 300 €, tu gavai 120 €.', n: 'nuosavybės dalis' },
  verte: { t: 'Kiek verslas vertas dabar', x: 'Ilgai naudojamas verslas dažniausiai pamažu pinga. Ši suma įskaičiuojama į tavo turtą.', e: 'Už skalbyklą sumokėjai 700 €. Po trijų raundų ji verta 520 €, bet tuo metu jau gavai 450 € pajamų.', n: 'likutinė vertė' },
  parduoti: { t: 'Kaip greitai galėsi atgauti pinigus', x: 'Verslą gali bet kada parduoti bankui. Bankas moka mažiau, nei verslas vertas, nes perka iš karto.', e: 'Verslas vertas 600 €, bankas už jį duoda 510 €.', n: 'likvidumas' },
  graza: { t: 'Kiek uždirbai iš investuotų pinigų', x: 'Sudėk gautas pajamas ir dabartinę vertę, tada atimk kainą. Rezultatą palygink su kaina.', e: 'Sumokėjai 500 €, gavai 350 €, verslas dar vertas 300 €. Uždirbai 150 €, tai yra 30 %.', n: 'investicijos grąža arba ROI' },
  sutartis: { t: 'Oficiali sutartis', x: 'Su sutartimi pažado sulaužyti negalima. Bet ji kainuoja ir nesaugo nuo nepavykusio projekto.', e: 'Sutartis kainuoja 40 €. Pasidaliję mokate po 20 €.', n: 'sutartis' },
  uzstatas: { t: 'Užstatas', x: 'Abu atidedate vienodą sumą. Kas sulaužys pažadą, savo užstatą praras.', e: 'Užstatas 100 €. Laikeisi žodžio, tad jį atgauni.', n: 'užstatas' },
  draudimas: { t: 'Draudimas', x: 'Jei projektas nepavyks, atgausi 75 % to, ką praradai. Nuo sulaužyto pažado draudimas nesaugo.', e: 'Praradai 200 €, draudimas grąžino 150 €.', n: 'draudimas' },
  garantas: { t: 'Garantas', x: 'Trečias žmogus pažada savo pinigais: jei partneris sulaužys pažadą, sumokės jis.', e: 'Garantas atsako 100 €. Už tai jam sumoki 20 €.', n: 'garantija' },
  reputacija: { t: 'Reputacija', x: 'Ji auga, kai laikaisi žodžio, ir krinta, kai jį sulaužai. Nuo jos priklauso atsarginis pasiūlymas ir sutarčių kaina.', e: 'Laikeisi žodžio: +5. Sulaužei pažadą: −20.', n: 'reputacija' },
  tarpininkas: { t: 'Atlygis už pagalbą susitarti', x: 'Jei kas nors jus supažindino, galite jam sumokėti.', e: 'Klasės draugas surado tau partnerį. Abu jam sumokate po 25 €.', n: 'tarpininkavimas' },
  istart: { t: 'Pinigai iš karto', x: 'Vienas partneris kitam sumoka pasirašydamas. Šie pinigai nebegrįžta, net jei projektas nepavyks.', e: 'Gauni 100 € dabar, bet sutinki su mažesne pelno dalimi.', n: 'išankstinis mokėjimas' },
  palukanos: { t: 'Palūkanos', x: 'Tai kaina už pasiskolintus pinigus.', e: 'Pasiskolinai 400 € su 10 % palūkanomis. Grąžinsi 440 €.', n: 'palūkanos' },
} as const;
export type TermId = keyof typeof TERMS;

export const opensAt = (v: PlayerView, m: Mech) => (v.mech[m] ? '' : v.opens[m] ? `Atsidarys ${v.opens[m]} raunde.` : 'Šiame žaidime to nebus.');
export const incoming = (v: PlayerView) => v.offers.filter(o => o.status === 'open' && !o.accepted.includes(v.me.id));
export const pendingFor = (v: PlayerView) => incoming(v).length + v.sides.filter(s => s.status === 'open' && s.toId === v.me.id).length;
export const freeNow = (v: PlayerView) => v.phase === 'negotiate' && (v.me.primary || v.me.altAccepted);

export interface Todo { t: string; go?: string; cta?: string; urgent?: boolean }
/** Viena aiški užduotis: ką daryti dabar. left – kiek sekundžių liko derėtis. */
export function todo(v: PlayerView, left = 999): Todo {
  if (v.pausedAt) return { t: 'Žaidimas pristabdytas. Pažiūrėk į mokytoją.' };
  if (v.phase === 'reveal') return { t: 'Raundas baigėsi. Pasižiūrėk, kaip sekėsi.', go: 'sutartys', cta: 'Rezultatas' };
  if (v.phase === 'midbreak') return { t: 'Pertrauka. Klasėje aptariate, kaip sekėsi iki šiol.' };
  if (v.phase !== 'negotiate') return { t: '' };
  const inc = incoming(v), n = pendingFor(v), side = n - inc.length;
  if (v.me.primary) {
    if (inc.length) return { t: inc.some(o => o.second) ? 'Tau siūlo antrą sandorį. Atsakyk.' : 'Turi pasiūlymą, į kurį dar neatsakei.', go: 'pasiulymai', cta: 'Atsakyti', urgent: true };
    if (side) return { t: 'Kažkas siūlo tau atskirą sandorį.', go: 'pasiulymai', cta: 'Pažiūrėti', urgent: true };
    if (left <= 30) return { t: 'Tuoj baigsis derybos. Pasiruošk slaptam sprendimui.' };
    return { t: 'Jau susitarėte. Pažiūrėk, ką dar gali nuveikti.', go: 'laisva', cta: 'Ką daryti?' };
  }
  if (inc.length) {
    const o = inc[0], me = v.me.id;
    if (inc.length > 1) return { t: `Gavai ${kiek(inc.length, 'pasiūlymą', 'pasiūlymus', 'pasiūlymų')}. Palygink juos.`, go: 'pasiulymai', cta: 'Palyginti', urgent: true };
    if (o.prev && o.terms.shares[me] < o.prev.shares[me]) return { t: 'Partneris pasiūlė tau mažesnę pelno dalį. Sutinki?', go: 'pasiulymai', cta: 'Atsakyti', urgent: true };
    if (o.prev) return { t: 'Partneris pakeitė sąlygas. Pažiūrėk, ar tinka.', go: 'pasiulymai', cta: 'Atsakyti', urgent: true };
    return { t: 'Gavai pasiūlymą. Pažiūrėk, ar tau apsimoka.', go: 'pasiulymai', cta: 'Peržiūrėti', urgent: true };
  }
  if (side) return { t: 'Tavo atsakymo laukia pasiūlymas.', go: 'pasiulymai', cta: 'Atsakyti', urgent: true };
  if (left <= 30) return { t: `Liko pusė minutės. Nesusitaręs gausi ${eur(v.me.alt.amount)}.`, go: 'projektai', cta: 'Projektai', urgent: true };
  const mine = v.offers.filter(o => o.status === 'open').length;
  if (mine) return { t: 'Pasiūlymas išsiųstas. Prieik prie partnerio ir pasitarkite.', go: 'pasiulymai', cta: 'Pažiūrėti' };
  if (v.me.lone) return { t: 'Visi kiti jau susitarė. Gali pasiūlyti antrą sandorį bet kam.', go: 'projektai', cta: 'Siūlyti', urgent: true };
  if (v.me.altAccepted) return { t: `Pasirinkai atsarginį pasiūlymą: ${eur(v.me.alt.amount)}. Dar gali persigalvoti.`, go: 'laisva', cta: 'Ką daryti?' };
  if (v.me.wantMatch) return { t: 'Ieškome tau partnerio. Kol kas pakalbink klasės draugus.' };
  if (v.card) return { t: 'Turi derybų kortelę. Susirask žmogų su priešinga kortele.', go: 'kortele', cta: 'Atidaryti' };
  return { t: 'Susirask žmogų, su kuriuo norėtum pradėti verslą.', go: 'projektai', cta: 'Projektai' };
}

/** Kiek laiko nuo raundo rezultatų fazės pradžios telefonas ir projektorius laukia, kol kartu parodo rezultatus. */
export const REVEAL_MS = 7000;

/** Po vieną derybų frazę kiekvienam raundui. Rodoma projektoriuje ir mokytojo skyde. */
export const PHRASES = ['Ką tu galėtum įdėti ir ko už tai norėtum?', 'Jei aš sumokėsiu už sutartį, ar dalysimės po lygiai?', 'Dar noriu pasikalbėti su dviem žmonėmis. Grįšiu po minutės.', 'Galiu įdėti daugiau, jei gausiu 60 % pelno.', 'Kas tau svarbiau: didesnė dalis ar mažesnė rizika?', 'Praeitą raundą žodžio laikiausi. Ar šįkart užteks susitarti žodžiu?', 'Man siūlo 200 €. Ką gali pasiūlyti tu?', 'Jei bijai rizikuoti, abu palikime po 50 € užstato.', 'Kodėl prašai būtent tiek?', 'Sutinku su mažesne dalimi, jei 100 € gausiu iš karto.', 'Ko mums trūksta, kad susitartume?', 'Apibendrinkime: kas ką įdeda ir kas kiek gauna?'];
