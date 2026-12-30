import type { RoleId } from '../types.ts';
/** Derybų situacijos. Tekstai aprašo tik tai, ką variklis tikrai skaičiuoja (žr. Game.applyScenario). own mato projekto savininkas, other – pakviesti partneriai. */
export type ScId = 'ideja' | 'pardavejas' | 'poreikiai' | 'geba' | 'skubu' | 'zinios' | 'garantija' | 'trise' | 'ilgalaikis' | 'pirkimas';
export interface Scenario { id: ScId; name: string; n: 2 | 3; from: number; open?: boolean; kind?: 'recurring'; rule: string; after: string; vars: [own: string, other: string][]; }
export const SCENARIOS: Scenario[] = [
  { id: 'ideja', name: 'Tavo idėja, kito pinigai', n: 2, from: 2, rule: 'Idėjos autorius gali įdėti tik {max}. Likusius pinigus įdeda partneris.', after: 'Vienas davė idėją, kitas pinigus. Kiek verta idėja, nusprendžia tik derybos.', vars: [
    ['Sugalvojai, kaip uždirbti, bet turi tam skyręs tik {max}. Partneris įdės daugiau. Paaiškink, kodėl tavo idėja verta pinigų.', 'Tau siūlo prisidėti prie kito idėjos. Didžiąją dalį pinigų įdėsi tu. Ar pelną dalytum per pusę?'],
    ['Jau radai pirmus klientus. Trūksta tik pinigų. Tavo įnašas gali būti iki {max}.', 'Klientai jau yra, trūksta pinigų. Be tavęs projektas neprasidės. Kiek prašysi?'],
    ['Šį projektą kūrei visą mėnesį. Partneris duos pinigų ir norės didesnės dalies. Kur sustosi?', 'Autorius įdėjo mėnesį darbo, tu įdėsi beveik visus pinigus. Kas prisidėjo daugiau?'],
    ['Turi planą ir {max}. Jei partneris prašys per daug, gali nueiti pas kitą.', 'Planas geras, bet autorius pinigų beveik neturi. Prieš sutikdamas paklausk, kam dar jis siūlė.'] ] },
  { id: 'pardavejas', name: 'Vienas parduoda, daug kas nori', n: 2, from: 2, open: true, rule: 'Šį projektą mato visa klasė. Pasiūlymą savininkui gali siųsti bet kas.', after: 'Kai pirkėjų daug, pardavėjas gali prašyti daugiau. Kai pirkėjas vienas, daugiau gali prašyti jis.', vars: [
    ['Tavo projektą mato visa klasė. Palauk kelių pasiūlymų ir palygink juos.', 'Šiuo projektu gali domėtis ir kiti. Pasiūlyk tiek, kad savininkas pasirinktų tave, bet nepermokėk.'],
    ['Visi mato, ką turi. Kuris pasiūlys daugiau, su tuo ir susitarsi. Tik neužtruk, nes pirkėjai gali rasti ką kita.', 'Savininkas renkasi iš kelių pirkėjų. Paklausk, kas jam svarbu be pinigų.'],
    ['Gali tartis su keliais pirkėjais iš karto. Pasakyk kiekvienam, kad jis ne vienintelis.', 'Konkuruoji su kitais. Nuspręsk, kiek daugiausia mokėsi, prieš pradėdamas kalbėtis.'] ] },
  { id: 'poreikiai', name: 'Vienam reikia dabar, kitam vėliau', n: 2, from: 2, rule: 'Pasirašydamas vienas partneris gali iš karto sumokėti kitam.', after: 'Kai žmonėms svarbūs skirtingi dalykai, abu gali laimėti. Vienas gauna pinigų dabar, kitas didesnę dalį vėliau.', vars: [
    ['Tau skubiai reikia pinigų. Jei pasirašydamas gausi bent {need}, spėsi pasinaudoti nuolaida ir uždirbsi dar {bonus}. Dėl to verta sutikti su mažesne dalimi.', 'Paklausk, ko savininkui labiausiai reikia. Gal jam svarbiau gauti pinigų dabar, o tau liks didesnė dalis.'],
    ['Šiandien baigiasi išpardavimas. Gavęs bent {need} iš karto, sutaupysi {bonus}. Partneriui to sakyti neprivalai.', 'Gali pasiūlyti dalį pinigų iš karto ir už tai prašyti didesnės pelno dalies.'],
    ['Turi sumokėti už įrangą iki vakaro. Jei gausi bent {need} dabar, išvengsi {bonus} baudos.', 'Savininkas skuba. Sužinok kodėl ir pasiūlyk tai, ko jam reikia.'],
    ['Pinigai dabar tau vertesni už pinigus vėliau: gavęs bent {need}, uždirbsi papildomus {bonus}.', 'Turi laisvų pinigų. Pagalvok, ką gautum mainais, jei dalį sumokėtum iš karto.'] ] },
  { id: 'geba', name: 'Reikia žmogaus, kuris moka', n: 2, from: 2, rule: 'Jei projekte dalyvauja {roles}, pelnas bus 20 % didesnis. Be jo projektas irgi veiks.', after: 'Kas moka tai, ko kiti nemoka, gali prašyti daugiau. Bet jei prašys per daug, partneris apsieis be jo.', vars: [
    ['Ieškok žaidėjo, kurio vaidmuo tinka. Jis žinos, kad yra naudingas, ir gali prašyti daugiau.', 'Jei tavo vaidmuo tinka, projektas uždirbs daugiau. Parodyk savo vaidmenį ir prašyk didesnės dalies.'],
    ['Su tinkamu žmogumi uždirbtum daugiau. Paskaičiuok, kiek jam verta duoti už papildomą pelną.', 'Savininkas ieško tam tikro vaidmens. Jei tai tu, esi jam vertingesnis už kitus.'],
    ['Specialistas padidins pelną, bet norės dalies. Kitas partneris bus pigesnis.', 'Tavo vaidmuo gali padidinti pelną. Kiek iš to turėtų atitekti tau?'] ] },
  { id: 'skubu', name: 'Skubus užsakymas', n: 2, from: 2, open: true, rule: 'Susitarus per pirmą raundo pusę pelnas 15 % didesnis, vėliau 10 % mažesnis.', after: 'Skubėdami žmonės dažniau sutinka su prastesnėmis sąlygomis. Bet kartais laukti irgi kainuoja.', vars: [
    ['Užsakovas nori atsakymo greitai. Kiekviena derybų minutė kainuoja jums abiem.', 'Savininkas skuba. Tai gera proga prašyti daugiau, tik neužtruk per ilgai.'],
    ['Projektą mato visa klasė, o laikas bėga. Nuspręsk, ar laukti geresnio pasiūlymo.', 'Jei susitarsite greitai, uždirbsite daugiau. Kas nusileis pirmas?'],
    ['Po pusės raundo dalis klientų nueis kitur. Susitark, kol jie laukia.', 'Laikas spaudžia abu. Pasiūlyk aiškias sąlygas iš karto.'] ] },
  { id: 'zinios', name: 'Tu žinai viena, partneris kita', n: 2, from: 3, rule: 'Savininkas žino, ar projektas pavyks. Partneris žino, ar bus daug pirkėjų.', after: 'Kiekvienas žinojo tik pusę tiesos. Verta paklausti, ką žino kitas, ir pagalvoti, ar jis sako viską.', vars: [
    ['{secret} Partneris žino, ar bus pirkėjų. Paklausk jo prieš pasirašydamas.', '{secret} Savininkas žino, ar projektas pavyks. Paklausk jo prieš pasirašydamas.'],
    ['{secret} Nuspręsk, ar pasakysi tai partneriui.', '{secret} Nuspręsk, ar pasakysi tai savininkui.'],
    ['{secret} Gali pasikeisti žiniomis: tu pasakai savo, jis savo.', '{secret} Ši žinia verta pinigų. Už ją gali paprašyti didesnės dalies.'] ] },
  { id: 'garantija', name: 'Tikri pinigai ar dalis pelno?', n: 2, from: 3, rule: 'Partneris gali gauti sutartą sumą iš karto arba didesnę pelno dalį. Suma iš karto nedingsta, net jei projektas nepavyks.', after: 'Vieniems svarbiau ramybė, kitiems didesnis pelnas. Dėl to jie gali susitarti ir abu būti patenkinti.', vars: [
    ['Pasiūlyk partneriui sumokėti iš karto, o didesnę pelno dalį pasilik sau. Jei projektas nepavyks, rizikuoji tu.', 'Gali rinktis: tikri pinigai dabar arba didesnė dalis, jei projektas pavyks.'],
    ['Jei tiki projektu, duok partneriui tikrą sumą ir pasiimk didesnę dalį. Jei netiki, dalykitės rizika.', 'Savininkas nori sumokėti iš karto. Galbūt jis labai tiki projektu. O gal ne?'],
    ['Partneris nenori rizikuoti. Kiek jam sumokėtum, kad sutiktų su maža dalimi?', 'Prieš pasirinkdamas paskaičiuok: tikra suma ar dalis pelno, kuri gali ir nepavykti.'] ] },
  { id: 'trise', name: 'Idėja, pinigai ir darbas', n: 3, from: 3, rule: 'Savininkas duoda idėją ir gali įdėti tik {max}. Antras duoda daugiausia pinigų, trečias daugiausia dirba.', after: 'Kai prisidedama skirtingai, sunku pasakyti, kieno indėlis didžiausias. Todėl verta tartis prieš pradedant.', vars: [
    ['Idėja tavo. Suburk du žmones: vieną su pinigais, kitą, kuris padarys darbą.', 'Jūs trys prisidedate skirtingai. Pasakyk, kodėl tavo indėlis svarbus.'],
    ['Be tavęs nebūtų idėjos, be jų nebūtų projekto. Paklausk abiejų, kokia dalis jiems tiktų.', 'Saugokis, kad kiti du nesusitartų be tavęs. Pakalbėk su abiem.'],
    ['Pradėk nuo klausimo, kas jiems svarbiausia. Tada siūlyk, kaip dalytis.', 'Paskaičiuok, kiek įdedi tu ir kiek kiti. Tada nuspręsk, kiek prašyti.'] ] },
  { id: 'ilgalaikis', name: 'Mažas darbas, vėliau didelis', n: 2, from: 2, rule: 'Jei visi laikysis žodžio ir žaidimas tęsis, savininkas kitą raundą gaus didesnį užsakymą. Jis galios tik šiems partneriams.', after: 'Pirmas sandoris buvo mažas, bet nuo jo priklausė antras. Kartais geras santykis vertas daugiau nei vieno karto pelnas.', vars: [
    ['Užsakovas nori jus išbandyti. Jei viskas pavyks sąžiningai, kitą raundą gausite didesnį darbą.', 'Pelnas nedidelis. Bet jei abu laikysitės žodžio, kitą raundą jūsų laukia didesnis darbas.'],
    ['Ieškok žmogaus, su kuriuo norėtum dirbti ir kitą raundą.', 'Savininkas ieško partnerio ilgesniam laikui. Gali susitarti ir dėl kito raundo.'],
    ['Šis darbas mažas, kitas bus didesnis. Verta nusileisti dabar, kad laimėtum vėliau?', 'Savininkas gali prašyti nuolaidos dabar ir žadėti daugiau vėliau. Ar tai tau tinka?'] ] },
  { id: 'pirkimas', name: 'Perkamas verslas', n: 2, from: 2, kind: 'recurring', rule: 'Pirkėjas sumoka savininkui sutartą kainą ir įdeda pinigų į verslą. Už tai gauna didžiąją dalį pajamų.', after: 'Pirkėjas ir pardavėjas verslą vertino skirtingai. Kaina atsirado tik derantis.', vars: [
    ['Nori parduoti savo verslą. Tavo vertinimu, jis kas raundą uždirbs apie {est}. Pirkėjas turi savo skaičių.', 'Gali nusipirkti verslą. Tavo vertinimu, jis kas raundą uždirbs apie {est}. Paklausk, ką žino savininkas.'],
    ['Verslas geras, bet tau atsibodo. Skaičiuoji, kad jis uždirba apie {est} per raundą. Nesakyk savo mažiausios kainos pirmas.', 'Savininkas parduoda verslą. Tau atrodo, kad jis uždirbs apie {est} per raundą. Per kiek raundų atsipirktų kaina?'],
    ['Gali parduoti beveik visą verslą arba pasilikti didesnę dalį. Tikiesi apie {est} per raundą.', 'Derėkis ne tik dėl kainos. Gali prašyti ir didesnės dalies. Tikėtinos pajamos apie {est} per raundą.'] ] },
];
export const SCENARIO = Object.fromEntries(SCENARIOS.map(s => [s.id, s])) as Record<ScId, Scenario>;
/** Vaidmenys, tinkantys pagal projekto sritį. Po tris, kad klasėje visada būtų alternatyvų. */
export const SECTOR_ROLES: Record<string, RoleId[]> = {
  maistas: ['vadybininkas', 'derybininkas', 'ekonomistas'], technologijos: ['analitikas', 'informatorius', 'strategas'], turizmas: ['diplomatas', 'zurnalistas', 'tarpininkas'], pramogos: ['zurnalistas', 'diplomatas', 'vadybininkas'], prekyba: ['derybininkas', 'verslininkas', 'ekonomistas'],
  paslaugos: ['konsultantas', 'teisininkas', 'tarpininkas'], nt: ['teisininkas', 'investuotojas', 'draudikas'], energetika: ['auditorius', 'investuotojas', 'analitikas'], gamyba: ['vadybininkas', 'auditorius', 'draudikas'], menas: ['zurnalistas', 'strategas', 'verslininkas'],
};
