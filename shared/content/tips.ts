export type TipCat = 'DERYBŲ PATARIMAS' | 'FINANSŲ FAKTAS' | 'DAŽNA KLAIDA' | 'PAGALVOK' | 'NAUDINGA FRAZĖ' | 'INVESTAVIMO PRINCIPAS' | 'RIZIKOS VALDYMAS' | 'VERSLO STRATEGIJA';
export interface Tip { id: string; cat: TipCat; topic: Topic; title: string; text: string; phrase?: string; example?: string; }
export const TOPICS = {
  pasitikejimas: 'Pasitikėjimas ir bendradarbiavimas', derybos: 'Kainos ir pelno derybos', batna: 'BATNA ir alternatyvieji kaštai', informacija: 'Informacija ir blefas', investavimas: 'Investavimas ir pasyvios pajamos',
  rizika: 'Rizika ir draudimas', sutartys: 'Sutartys ir užstatai', koalicijos: 'Koalicijos ir trijų žmonių derybos', atlyginimas: 'Atlyginimo derybos', aukcionai: 'Aukcionai', paskolos: 'Paskolos ir palūkanos',
  nuosavybe: 'Verslo dalys ir partnerystė', etika: 'Etika ir bendravimo stiliai', finansai: 'Finansų pagrindai',
} as const;
export type Topic = keyof typeof TOPICS;
const D: TipCat = 'DERYBŲ PATARIMAS', F: TipCat = 'FINANSŲ FAKTAS', K: TipCat = 'DAŽNA KLAIDA', P: TipCat = 'PAGALVOK', N: TipCat = 'NAUDINGA FRAZĖ', I: TipCat = 'INVESTAVIMO PRINCIPAS', R: TipCat = 'RIZIKOS VALDYMAS', V: TipCat = 'VERSLO STRATEGIJA';
type Row = [Topic, TipCat, string, string, string?, string?];
const T: Row[] = [
  // Pasitikėjimas
  ['pasitikejimas', P, 'Kiek kainuoja tavo pažadas?', 'Jei partneris tavimi tiki, jam nereikia mokėti už sutartį. Geras vardas taupo pinigus abiem.', '„Pažadu bendradarbiauti. O ką pažadi tu?“', 'Sutartis kainuoja 120 €. Du pasitikintys partneriai tuos 120 € pasidalija.'],
  ['pasitikejimas', V, 'Pradėk nuo bendradarbiavimo', 'Kai su tuo pačiu žmogumi susitinki ne kartą, sąžininga pradžia dažnai atsiperka.', '„Pradėkime sąžiningai ir pažiūrėkime, kur nueisime.“'],
  ['pasitikejimas', F, 'Kalinio dilema', 'Kiekvienam atskirai gali atrodyti, kad išduoti pelningiau. Bet jei taip pagalvos abu, praras abu.', undefined, 'Abu bendradarbiauja: +650 € ir +550 €. Abu išduoda: po −200 €.'],
  ['pasitikejimas', P, 'O kas bus kitą raundą?', 'Šiandienos partneris rytoj gali būti vienintelis, turintis tau reikalingą projektą.'],
  ['pasitikejimas', K, 'Pasitikėti aklai', 'Pasitikėjimas nėra tikėjimas viskuo. Paklausk, kaip žmogus elgėsi anksčiau.', '„Su kuo dirbai praėjusį raundą? Ar galiu jo paklausti?“'],
  ['pasitikejimas', V, 'Atsakyk tuo pačiu', 'Strategija „kaip tu man, taip aš tau“ paprasta ir aiški: bendradarbiauji, kol bendradarbiauja kitas.'],
  // Derybos
  ['derybos', D, 'Neskubėk sutikti', 'Pirmasis pasiūlymas retai būna geriausias.', '„Ar galėtum pasiūlyti geresnes sąlygas?“', 'Siūlo 50 %. Paklausi – ir gauni 55 %. Prie 1 200 € pelno tai papildomi 60 €.'],
  ['derybos', F, 'Pirmojo skaičiaus galia', 'Pirmasis pasakytas skaičius tampa atskaitos tašku. Derybose tai vadinama inkaravimu.', '„Mano pradinis pasiūlymas – 60 ir 40.“'],
  ['derybos', D, 'Derėkis ne tik dėl kainos', 'Partneris nenori mokėti daugiau? Gal sutiks padengti sutarties mokestį arba įnešti didesnį užstatą.', '„Priimu 45 %, jei sutarties mokestį sumokėsi tu.“'],
  ['derybos', D, 'Leisk nutilti', 'Pateik pasiūlymą ir palauk. Tyla dažnai priverčia kitą pasakyti daugiau, nei planavo.'],
  ['derybos', D, 'Klausk atvirai', 'Jūsų poreikiai gali skirtis – tada laimėti gali abu.', '„Kas tau šiame sandoryje svarbiausia?“'],
  ['derybos', N, 'Pagrįsk skaičių', 'Skaičius be priežasties skamba kaip užgaida. Skaičius su priežastimi – kaip pasiūlymas.', '„Prašau 55 %, nes projektą radau aš ir įnešu didesnę dalį.“'],
  ['derybos', K, 'Nusileisti veltui', 'Kiekviena nuolaida turi vertę. Už ją paprašyk ko nors mainais.', '„Galiu sutikti su 50 %, jei kitą raundą vėl dirbsime kartu.“'],
  ['derybos', P, 'Lygiai nebūtinai teisinga', 'Jei vienas įnešė daugiau pinigų ar informacijos, ar pelną tikrai reikia dalyti po lygiai?'],
  ['derybos', F, 'Pirkėjas ir pardavėjas', 'Pirkėjas nori mokėti mažiau, pardavėjas – gauti daugiau. Sandoris įmanomas, jei jų ribos persidengia.', undefined, 'Pardavėjas sutinka nuo 400 €, pirkėjas moka iki 700 €. Susitarimo zona: 400–700 €.'],
  ['derybos', D, 'Žinok savo ribą iš anksto', 'Prieš derybas užsirašyk blogiausią sąlygą, su kuria dar sutiktum.', '„Mažiau nei 40 % man neapsimoka.“'],
  ['derybos', N, 'Kai nori pagalvoti', 'Paprašyti laiko – normalu. Skubinimas dažnai yra spaudimo būdas.', '„Pasiūlymas įdomus. Duok man minutę paskaičiuoti.“'],
  // BATNA
  ['batna', F, 'BATNA', 'Tai geriausia tavo alternatyva, jeigu susitarti nepavyks. Kuo ji geresnė, tuo stipresnė tavo pozicija.', undefined, 'Turi garantuotus 250 €. Sandoris, žadantis 200 €, tau neapsimoka.'],
  ['batna', F, 'Alternatyvieji kaštai', 'Pasirinkęs vieną galimybę atsisakai kitos. Tai, ko atsisakei, ir yra tikroji pasirinkimo kaina.', '„Kiek uždirbčiau, jei vietoj to…?“'],
  ['batna', K, 'Lyginti su nuliu', 'Klausk ne „ar uždirbsiu?“, o „ar uždirbsiu daugiau nei kitur?“'],
  ['batna', D, 'Pagerink alternatyvą', 'Pakalbėk su keliais žmonėmis, prieš sutikdamas su vienu. Antras pasiūlymas sustiprina derybas dėl pirmojo.', '„Turiu dar vieną pasiūlymą, bet mieliau dirbčiau su tavimi.“'],
  ['batna', P, 'Atskleisti ar nutylėti?', 'Gerą alternatyvą kartais verta parodyti. Silpną – dažniau verta nutylėti.'],
  ['batna', V, 'Mokėk atsisakyti', 'Atsisakyti blogo sandorio – taip pat uždirbti. Ne kiekvienas susitarimas geresnis už jokį.', '„Ačiū, bet šį kartą man labiau apsimoka mano planas B.“'],
  ['batna', D, 'Derybinė galia', 'Stipresnis tas, kuriam sandorio reikia mažiau. Pagalvok: kam šis susitarimas reikalingesnis?'],
  // Informacija
  ['informacija', F, 'Informacijos asimetrija', 'Viena pusė žino daugiau už kitą. Automobilio pardavėjas žino jo trūkumus, pirkėjas – ne visada.'],
  ['informacija', P, 'Kodėl jis man tai siūlo?', 'Jei projektas toks puikus, kodėl juo dalijamasi? Kartais priežastis gera. Paklausk.', '„Kas tau kelia abejonių dėl šio projekto?“'],
  ['informacija', D, 'Tikrink, o ne spėliok', 'Už 100 € sužinota tikroji projekto vertė gali apsaugoti nuo 400 € nuostolio.'],
  ['informacija', F, 'Blefas', 'Blefuoti – sudaryti įspūdį, kad tavo padėtis stipresnė. Rizika: jei blefą atskleis, kitą kartą nebetikės.'],
  ['informacija', N, 'Kaip atpažinti blefą', 'Prašyk konkrečių dalykų: skaičių, vardų, dokumentų.', '„Parodyk patvirtintą dokumentą – tada tikrai sutiksiu.“'],
  ['informacija', V, 'Informacija – prekė', 'Tą pačią žinią gali parduoti keliems pirkėjams, bet kiekvienas pardavimas mažina jos retumą.'],
  ['informacija', K, 'Pasakyti per daug', 'Jei iš karto atskleidi mažiausią tinkamą sumą, būtent ją ir gausi.'],
  // Investavimas
  ['investavimas', I, 'Atsipirkimo laikas', 'Padalyk investiciją iš vieno raundo pajamų – sužinosi, kada susigrąžinsi pinigus.', undefined, 'Investuoji 600 €, gauni 200 € kas raundą. Atsipirks po 3 raundų, jei pajamos nesikeis.'],
  ['investavimas', F, 'Pasyvios pajamos', 'Tai pajamos, kurios ateina ir tada, kai nedirbi. Bet pirmiausia joms reikia kapitalo arba darbo.'],
  ['investavimas', F, 'Investicijų grąža (ROI)', 'Grynąjį pelną padalyk iš investicijos ir padaugink iš 100 %.', undefined, 'Investavai 500 €, atgavai 650 €. Pelnas 150 €, ROI – 30 %.'],
  ['investavimas', I, 'Laikas – investuotojo draugas', 'Anksti įsigytas verslas sumokės daugiau kartų nei toks pats, įsigytas žaidimo pabaigoje.'],
  ['investavimas', K, 'Investuoti viską', 'Jei visi pinigai investuoti, neturėsi už ką pasinaudoti kita proga.'],
  ['investavimas', F, 'Likvidumas', 'Turtingas verslininkas gali neturėti laisvų pinigų. Butą parduoti sunkiau nei išleisti banknotą.'],
  ['investavimas', I, 'Alternatyvios investicijos', 'Galima investuoti ir į meną, monetas ar nekilnojamąjį turtą. Tokį turtą sunkiau greitai parduoti.'],
  ['investavimas', P, 'Dabar ar vėliau?', 'Ką rinktumeisi: 200 € šiandien ar po 100 € tris raundus iš eilės?'],
  ['investavimas', I, 'Diversifikavimas', 'Keli skirtingi verslai apsaugo geriau nei vienas didelis. Jiems retai nesiseka tuo pačiu metu.', undefined, 'Jei turizmas smunka 30 %, energetikos projektas gali net uždirbti daugiau.'],
  // Rizika
  ['rizika', F, 'Rizika ir grąža', 'Didesnė galima grąža dažniausiai reiškia didesnę riziką. Bet didesnė rizika negarantuoja didesnio uždarbio.'],
  ['rizika', R, 'Kiek gali sau leisti prarasti?', 'Prieš rizikuodamas įsivaizduok blogiausią baigtį. Jei po jos dar gali žaisti toliau – rizika valdoma.'],
  ['rizika', F, 'Draudimas', 'Sumoki mažą įmoką, kad išvengtum didelio nuostolio. Dažniausiai draudimo neprireikia – ir tai gerai.', undefined, 'Įmoka 60 €. Nepavykus projektui, atgauni 75 % nuostolio.'],
  ['rizika', K, 'Draudimas nuo visko', 'Žaidime draudimas saugo nuo verslo nesėkmės, bet ne nuo partnerio išdavystės. Visada skaityk sąlygas.'],
  ['rizika', R, 'Tikėtina vertė', 'Padaugink laimėjimą iš jo tikimybės. Taip palyginsi saugų ir rizikingą pasirinkimą.', undefined, '50 % tikimybė gauti 600 € verta tiek pat, kiek garantuoti 300 €.'],
  ['rizika', P, 'Kas draudžia, tas moka?', 'Jei partneris draudžia projektą, jis atsargus – ar žino tai, ko nežinai tu?'],
  ['rizika', K, 'Atsilošti po nuostolio', 'Po nesėkmės norisi rizikuoti dar labiau. Kiekvieną sprendimą vertink iš naujo.'],
  // Sutartys
  ['sutartys', P, 'Pasitikėjimo kaina', 'Mokėti už sutartį ar rizikuoti išdavyste? Palygink mokestį su galimu nuostoliu.', undefined, 'Sutartis – 60 €. Išdavystė kainuotų 400 €.'],
  ['sutartys', F, 'Oficiali sutartis', 'Ji užtikrina susitartą pelno dalijimą. Bet jokia sutartis neapsaugo nuo blogos rinkos.'],
  ['sutartys', R, 'Užstatas', 'Užstatas – pinigai, kuriuos prarasi sulaužęs žodį. Jis pažadą paverčia įsipareigojimu.', '„Jei tikrai bendradarbiausi, 200 € užstatas tau nieko nekainuos.“'],
  ['sutartys', F, 'Garantas', 'Trečias žmogus atsako už tavo pažadą savo pinigais. Už tokią riziką jam mokama.'],
  ['sutartys', K, 'Pasirašyti neperskaičius', 'Prieš patvirtindamas pasitikrink: kiek investuoji, kiek gauni ir kiek gali prarasti.'],
  ['sutartys', V, 'Ne visada reikia sutarties', 'Mažam projektui su patikimu partneriu sutartis gali kainuoti daugiau, nei verta rizika.'],
  // Koalicijos
  ['koalicijos', F, 'Koalicija', 'Tai laikina sąjunga bendram tikslui. Ji stipri tol, kol naudinga kiekvienam nariui.'],
  ['koalicijos', P, 'Trečias nereikalingas?', 'Jei du susitaria slapta, trečias pralaimi. Kaip užtikrintum, kad trečias nebūsi tu?', '„Pasirašykime oficialią sutartį – tada ramu bus visiems trims.“'],
  ['koalicijos', D, 'Paklausk tyliausio', 'Trijų žmonių derybose vienas dažnai nutyli. Paklausk jo nuomonės: gal jis ir nulems susitarimą.', '„O kaip tau atrodo toks dalijimas?“'],
  ['koalicijos', V, 'Dalinkite pagal indėlį', 'Kas rado projektą? Kas įneša daugiau pinigų? Kas prisiima didesnę riziką?'],
  ['koalicijos', K, 'Per daug derintis', 'Kol trise ieškote tobulo dalijimo, laikas baigiasi. Pakankamai geras susitarimas geresnis už jokį.'],
  ['koalicijos', F, 'Kiekvieno vertė', 'Jei be tavęs projektas neįvyktų, tavo derybinė galia didelė – net jei įneši mažiausiai.'],
  // Atlyginimas
  ['atlyginimas', D, 'Atlyginimas – irgi derybos', 'Darbdavys retai iš karto siūlo didžiausią sumą, kurią gali mokėti.', '„Remdamasis rezultatais, tikiuosi 750 €.“'],
  ['atlyginimas', F, 'Kiek vertės sukuri?', 'Darbdavys moka iš tos vertės, kurią sukuria darbuotojas. Žinodamas ją deriesi tvirčiau.', undefined, 'Darbuotojas sukuria 1 200 € vertę. 700 € atlyginimas darbdaviui palieka 500 €.'],
  ['atlyginimas', V, 'Fiksuota dalis ir priedas', 'Fiksuotas atlyginimas – saugumas. Priedas už rezultatą – galimybė uždirbti daugiau.', '„Sutinku su 500 €, jei gausiu 20 % nuo rezultato.“'],
  ['atlyginimas', K, 'Kalbėti apie norus, ne vertę', 'Vietoj „man reikia daugiau“ pasakyk, ką darbdavys už tai gaus.'],
  ['atlyginimas', P, 'Ne tik pinigai', 'Kas dar svarbu darbe, be atlyginimo? Laisvas laikas, patirtis, žmonės?'],
  ['atlyginimas', N, 'Kai pasiūlymas per mažas', 'Atsisakyk sumos, bet ne pokalbio.', '„Man patinka šis darbas. Ką galėtume pakeisti, kad susitartume?“'],
  // Aukcionai
  ['aukcionai', R, 'Nustatyk ribą prieš aukcioną', 'Azartas brangiai kainuoja. Didžiausią kainą nuspręsk dar prieš pirmą statymą.'],
  ['aukcionai', F, 'Laimėtojo prakeiksmas', 'Aukcioną dažnai laimi tas, kas daiktą įvertino per brangiai. Laimėti ne visada reiškia uždirbti.'],
  ['aukcionai', F, 'Atviras ir uždaras aukcionas', 'Atvirame matai kitų statymus. Uždarame turi spėti, kiek siūlys kiti.'],
  ['aukcionai', K, 'Statyti iš principo', 'Jei kaina viršijo vertę, leisk laimėti kitam. Jo pergalė gali būti jo nuostolis.'],
  ['aukcionai', P, 'Kiek verta teisė uždirbti?', 'Verslas neša 250 € per raundą, liko 4 raundai. Kiek daugiausia už jį mokėtum?'],
  // Paskolos
  ['paskolos', F, 'Palūkanos', 'Palūkanos – kaina už galimybę naudotis svetimais pinigais.', undefined, 'Pasiskolini 500 € su 10 % palūkanomis. Grąžinsi 550 €.'],
  ['paskolos', V, 'Kada skolintis?', 'Skola gali padėti, jei pasiskolinti pinigai uždirbs daugiau nei kainuos palūkanos.'],
  ['paskolos', R, 'Įkeistas turtas', 'Neįvykdžius įsipareigojimo, įkeistas turtas atitenka skolintojui. Todėl su užstatu skolina pigiau.'],
  ['paskolos', K, 'Skola skolai grąžinti', 'Nauja paskola senai padengti dažnai tik padidina bendrą sumą.'],
  ['paskolos', D, 'Skolintojo klausimai', 'Prieš skolindamas sužinok, kam reikia pinigų ir iš ko jie bus grąžinti.', '„Iš kokių pajamų man grąžinsi?“'],
  ['paskolos', P, 'Pinigų srautas', 'Verslas gali būti pelningas, bet neturėti pinigų skolai grąžinti būtent šiandien.'],
  // Nuosavybė
  ['nuosavybe', F, 'Verslo dalis', 'Nusipirkęs 25 % verslo gauni 25 % jo būsimo pelno – ir 25 % rizikos.'],
  ['nuosavybe', D, 'Kaip įvertinti verslą?', 'Sudėk pajamas, kurias verslas dar atneš, ir pridėk pardavimo vertę. Tada derėkis.', undefined, 'Verslas uždirbs 4 × 200 € ir kainuos 400 € pabaigoje. 25 % dalis verta iki 300 €.'],
  ['nuosavybe', V, 'Kas priima sprendimus?', 'Dalintis pelną ir dalintis sprendimus – du skirtingi susitarimai. Aptarkite abu.'],
  ['nuosavybe', N, 'Susitarkite dėl išėjimo', 'Geriausias laikas aptarti išsiskyrimą – prieš pradedant.', '„Kokia kaina galėčiau išpirkti tavo dalį?“'],
  ['nuosavybe', F, 'Autorinis atlyginimas', 'Idėjos autorius gali gauti pajamų dalį neįnešęs pinigų. Idėja – taip pat indėlis.'],
  ['nuosavybe', K, 'Parduoti iš baimės', 'Vienas blogas raundas dar nereiškia blogo verslo. Pažiūrėk į visą istoriją.'],
  // Etika
  ['etika', P, 'Derybų etika', 'Viena išdavystė gali būti pelninga šiandien. Kiek būsimų sandorių ji kainuos?'],
  ['etika', V, 'Skirtingi bendravimo stiliai', 'Vienos įmonės nori visko raštu, kitos – pirma susipažinti. Prisitaikyk prie partnerio.', '„Kaip jums patogiau: aptarti žodžiu ar gauti pasiūlymą raštu?“'],
  ['etika', D, 'Kritikuok pasiūlymą, ne žmogų', 'Taip pokalbis lieka derybomis, o ne ginču.', '„Šis skaičius man netinka. Paieškokime kito.“'],
  ['etika', V, 'Atsiprašyti apsimoka', 'Kompensavęs nuostolį atkuri dalį pasitikėjimo. Tai kainuoja mažiau nei prarasta partnerystė.', '„Suklydau. Grąžinu pusę tavo nuostolio.“'],
  ['etika', P, 'Spaudimas nėra argumentas', 'Jei girdi „dabar arba niekada“, sustok ir paskaičiuok.'],
  ['etika', N, 'Kaip atsisakyti pagarbiai', 'Atsisakęs mandagiai palieki duris atviras kitam kartui.', '„Šįkart ne, bet pasiūlyk man kitą raundą.“'],
  ['etika', F, 'Konfliktas ir sprendimas', 'Už kiekvienos pozicijos slypi poreikis. Suradę poreikius dažnai randate ir sprendimą.'],
  // Finansai
  ['finansai', F, 'Pajamos ir pelnas', 'Gavai 1 000 € pajamų, išleidai 700 €. Tavo pelnas – 300 €.'],
  ['finansai', F, 'Grynoji vertė', 'Pinigai ir turtas minus skolos. Būtent ji lemia, kas laimės šį žaidimą.', undefined, '1 500 € grynųjų + 900 € verslas − 400 € skola = 2 000 €.'],
  ['finansai', F, 'Grąžinta investicija nėra pelnas', 'Įnešei 400 €, atgavai 1 000 €. Uždirbai 600 €, ne 1 000 €.'],
  ['finansai', K, 'Pamiršti išlaidas', 'Sutartis, draudimas, komisiniai – mažos sumos, kurios tyliai valgo pelną.'],
  ['finansai', V, 'Pasilik atsargą', 'Laisvi pinigai leidžia pasinaudoti netikėta proga arba atlaikyti nesėkmę.'],
  ['finansai', P, 'Perkelti ar sukurti?', 'Išdavęs partnerį pinigus tik paimi iš jo. Bendradarbiaudami juos sukuriate abu.'],
];
export const TIPS: Tip[] = T.map(([topic, cat, title, text, phrase, example], i) => ({ id: 't' + i, topic, cat, title, text, phrase, example }));
export interface RoundTheme { title: string; intro: string; topics: Topic[]; concept: string; rules: string[]; }
const TH: Record<string, RoundTheme> = {
  trust: { title: 'Pirmasis pažadas', intro: 'Susirask partnerį, pasirašyk pirmą sandorį ir nuspręsk, ar laikysiesi žodžio.', topics: ['pasitikejimas', 'finansai'], concept: 'Pasitikėjimas ir bendradarbiavimas', rules: ['Pelnas dalijamas po lygiai', 'Tik žodiniai susitarimai'] },
  profit: { title: 'Kam didesnė dalis?', intro: 'Nuo šiol pelną dalijatės taip, kaip susiderate. Rinkoje atsiranda ilgalaikių investicijų.', topics: ['derybos', 'investavimas'], concept: 'Pelno dalijimas ir periodinės pajamos', rules: ['Pelno dalys – derybų objektas', 'Atidaryta investicijų rinka'] },
  price: { title: 'Pirkėjai ir pardavėjai', intro: 'Pusė žaidėjų turi prekę, kita pusė – pirkėją. Už kiek susitarsite? Rinkoje atsiranda investicijų.', topics: ['derybos', 'investavimas'], concept: 'Kainos derybos', rules: ['Prekybos kortelės su slaptomis ribomis', 'Pelno dalys – derybų objektas', 'Atidaryta investicijų rinka'] },
  batna: { title: 'Planas B', intro: 'Alternatyvos skiriasi. Kas gali sau leisti atsisakyti – tas stipresnis.', topics: ['batna', 'derybos'], concept: 'BATNA ir alternatyvieji kaštai', rules: ['Atrakinti specialieji gebėjimai', 'Rinką veikia įvykiai'] },
  infoinv: { title: 'Kas žino daugiau?', intro: 'Atsidaro „Informacijos birža“. Pirk faktus, parduok faktus ir tikrink blefus.', topics: ['informacija', 'investavimas'], concept: 'Informacijos asimetrija', rules: ['Atidaryta „Informacijos birža“', 'Informaciją galima perparduoti'] },
  contract: { title: 'Pasirašyta ir antspauduota', intro: 'Dabar pažadą gali paversti sutartimi – bet už tai reikės sumokėti.', topics: ['sutartys', 'koalicijos', 'rizika'], concept: 'Sutartys, užstatai ir koalicijos', rules: ['Oficialios sutartys, užstatai, garantai ir draudimas', 'Daugiau trijų žmonių projektų'] },
  finale: { title: 'Kiek vertas tavo žodis?', intro: 'Galioja visos taisyklės. Kiek dabar vertas tavo pažadas?', topics: ['etika', 'pasitikejimas', 'finansai'], concept: 'Reputacijos vertė', rules: ['Galioja visos taisyklės'] },
  salary: { title: 'Kiek vertas tavo darbas?', intro: 'Darbdaviai ieško darbuotojų, darbuotojai – gero atlyginimo. Kiekvienas žino tik savo ribas.', topics: ['atlyginimas', 'batna'], concept: 'Atlyginimo derybos', rules: ['Darbdavio ir darbuotojo kortelės', 'Fiksuotas atlyginimas ir priedas'] },
  info: { title: 'Kas žino daugiau?', intro: 'Atsidaro „Informacijos birža“. Pirk faktus, parduok faktus ir tikrink blefus.', topics: ['informacija', 'derybos'], concept: 'Informacijos asimetrija', rules: ['Atidaryta „Informacijos birža“'] },
  insure: { title: 'Pasirašyta ir antspauduota', intro: 'Sutartys, užstatai, garantai ir draudimas. Saugumas turi kainą.', topics: ['sutartys', 'rizika'], concept: 'Sutartys ir draudimas', rules: ['Oficialios sutartys, užstatai, garantai', 'Draudimas nuo verslo nesėkmės'] },
  coalition: { title: 'Trise prie stalo', intro: 'Daugiau trijų žmonių projektų ir užsakovų su savitu bendravimo stiliumi.', topics: ['koalicijos', 'etika'], concept: 'Koalicijos', rules: ['Daugiau trijų žmonių projektų', 'Užsakovai su skirtingais stiliais'] },
  auction: { title: 'Kas pasiūlys daugiau?', intro: 'Išskirtiniai verslai parduodami atviruose ir uždaruose aukcionuose.', topics: ['aukcionai', 'investavimas'], concept: 'Aukcionai', rules: ['Atviri ir uždari aukcionai'] },
  loan: { title: 'Svetimi pinigai', intro: 'Trūksta kapitalo? Skolinkis. Turi per daug? Skolink ir gauk palūkanas.', topics: ['paskolos', 'rizika'], concept: 'Paskolos ir palūkanos', rules: ['Paskolos tarp žaidėjų', 'Įkeistas turtas'] },
  equity: { title: 'Dalis tavo verslo', intro: 'Pirk ir parduok verslo dalis. Kiek vertos būsimos pajamos?', topics: ['nuosavybe', 'investavimas'], concept: 'Nuosavybės dalys', rules: ['Verslo dalių prekyba tarp žaidėjų'] },
  secret: { title: 'Už uždarų durų', intro: 'Tarpininkai, slapti susitarimai ir pažadai, kurių niekas netikrina.', topics: ['etika', 'informacija', 'koalicijos'], concept: 'Tarpininkavimas ir slapti susitarimai', rules: ['Komisiniai tarpininkams'] },
};
export const THEMES = { short: ['trust', 'profit', 'batna', 'infoinv', 'contract', 'finale'], long: ['trust', 'price', 'batna', 'salary', 'info', 'insure', 'coalition', 'auction', 'loan', 'equity', 'secret', 'finale'] };
/** Tema priklauso tik nuo raundo numerio, todėl neišduoda, kuris raundas paskutinis. */
export const theme = (mode: 'short' | 'long', round: number): RoundTheme => {
  const l = THEMES[mode]; return TH[l[Math.min(round, l.length) - 1] ?? 'trust'];
};
