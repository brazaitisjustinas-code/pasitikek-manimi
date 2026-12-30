export type TipCat = 'DERYBŲ TRIUKAS' | 'KĄ RINKTUMEISI?' | 'PASKAIČIUOK' | 'PASAKYK TAIP' | 'DAŽNA KLAIDA' | 'KAIP TAI VADINASI' | 'PAGALVOK';
/** dlg – trumpas pokalbis, opts – dilemos variantai, bars – palyginimas stulpeliais (eurais). */
export interface Tip { id: string; cat: TipCat; topic: Topic; title: string; text: string; phrase?: string; example?: string; key?: string; dlg?: [string, string][]; opts?: string[]; bars?: [string, number][]; }
export const TOPICS = {
  pasitikejimas: 'Pažadai ir pasitikėjimas', derybos: 'Kaip derėtis', batna: 'Atsarginis pasiūlymas', informacija: 'Kas ką žino', investavimas: 'Investicijos ir pajamos kas raundą',
  rizika: 'Rizika ir draudimas', sutartys: 'Sutartys ir užstatai', koalicijos: 'Kai tariasi trys', atlyginimas: 'Derybos dėl atlyginimo', aukcionai: 'Aukcionai', paskolos: 'Paskolos',
  nuosavybe: 'Kam priklauso verslas', etika: 'Kaip kalbėtis pagarbiai', finansai: 'Pinigų skaičiavimas',
} as const;
export type Topic = keyof typeof TOPICS;
const D: TipCat = 'DERYBŲ TRIUKAS', R: TipCat = 'KĄ RINKTUMEISI?', S: TipCat = 'PASKAIČIUOK', F: TipCat = 'PASAKYK TAIP', K: TipCat = 'DAŽNA KLAIDA', V: TipCat = 'KAIP TAI VADINASI', P: TipCat = 'PAGALVOK';
type Row = [TipCat, string, string, Partial<Tip>?];
const T: Record<Topic, Row[]> = {
  pasitikejimas: [
    [P, 'Kiek kainuoja pasitikėjimas?', 'Jei partneriu pasitiki, sutarties nereikia ir abu sutaupote. Jei ne, už saugumą moki.', { bars: [['Be sutarties', 0], ['Sutartis dviem', 120]], example: 'Sutartis kainuoja 120 €. Kai vienas kitu pasitikite, kiekvienam lieka po 60 €.' }],
    [R, 'Laikytis žodžio ar ne?', 'Vienam atrodo, kad sulaužius pažadą uždirbs daugiau. Jei abu pagalvos taip pat, abu praras.', { opts: ['Abu laikosi žodžio: po 200 €', 'Abu sulaužo pažadą: po −100 €'], example: 'Įdėjote po 200 €. Jei abu laikotės žodžio, uždirbate po 200 €. Jei abu sulaužote pažadą, prarandate po 100 €.' }],
    [D, 'Paklausk, kaip buvo anksčiau', 'Prieš susitardamas paklausk, su kuo žaidėjas dirbo praeitą raundą. Tada pasikalbėk su tuo žmogumi.', { phrase: '„Su kuo dirbai praeitą kartą? Galiu jo paklausti?“' }],
    [P, 'O kas bus kitą raundą?', 'Tas pats žmogus vėliau gali turėti projektą, kurio tau labai reikės.'],
    [D, 'Pradėk nuo mažo sandorio', 'Jei žmogaus nepažįsti, pirmą kartą susitark dėl nedidelės sumos. Pamatysi, ar jis laikosi žodžio.'],
    [V, 'Kalinio dilema', 'Du žmonės sprendžia atskirai ir nežino, ką pasirinks kitas. Pasitikėdami jie gauna daugiau, bet kiekvienam kyla pagunda apgauti.'],
  ],
  derybos: [
    [D, 'Neskubėk sutikti', 'Pirmas pasiūlymas dažnai nėra geriausias. Paklausk, ar galima geriau.', { dlg: [['Lukas', 'Duosiu tau 40 % pelno.'], ['Austėja', 'Projektą radau aš. Man tiktų 55 %.'], ['Lukas', 'Gerai, bet tada tu įdedi daugiau pinigų.']] }],
    [D, 'Kodėl vienas gali prašyti daugiau?', 'Daugiau gali prašyti tas, kurio pakeisti sunku. Pavyzdžiui, jei tik jis moka programuoti arba turi tris kitus pasiūlymus.'],
    [S, 'Kiek verti 5 procentai?', 'Kai pelnas didelis, net maža dalis yra daug pinigų.', { bars: [['50 % nuo 1 200 €', 600], ['55 % nuo 1 200 €', 660]], example: 'Projektas uždirbs 1 200 €. Gavęs 55 % vietoj 50 %, turėsi 60 € daugiau.' }],
    [P, 'Ar po lygiai visada teisinga?', 'Vienas įdėjo 100 €, kitas 500 €. Vienas sugalvojo idėją, kitas tik davė pinigų. Kaip dalytum pelną?', { key: 'lygu', example: 'Pelnas 600 €. Įdėjote 100 € ir 500 €. Po lygiai būtų po 300 €. Pagal įdėtus pinigus būtų 100 € ir 500 €.' }],
    [D, 'Keisk ne tik pelną', 'Jei partneris neduoda didesnės dalies, paprašyk ko nors kito: įdėti mažiau pinigų arba kad jis sumokėtų už sutartį.', { phrase: '„Gerai, tegu bus 45 %. Bet už sutartį moki tu.“' }],
    [F, 'Paaiškink, kodėl prašai daugiau', 'Prašymas su priežastimi skamba rimčiau.', { phrase: '„Noriu 55 %, nes projektą radau aš ir įdedu daugiau pinigų.“' }],
    [K, 'Nusileisti nieko negavus', 'Jei sutinki su mažiau, mainais paprašyk ko nors kito.', { dlg: [['Matas', 'Mažinam tavo dalį iki 45 %.'], ['Gabija', 'Gerai, jei ir kitą raundą dirbsime kartu.']] }],
    [D, 'Paklausk, kas jam svarbiausia', 'Vienam reikia pinigų dabar, kitam svarbiau pajamos vėliau. Tada gali laimėti abu.', { phrase: '„Kas tau čia svarbiausia?“' }],
    [V, 'Pirmas skaičius', 'Pirmas pasakytas skaičius lieka galvoje, ir visi pradeda derėtis nuo jo. Tai vadinama inkaru.'],
    [F, 'Paprašyk laiko', 'Jei nesi tikras, taip ir pasakyk.', { phrase: '„Duok man minutę paskaičiuoti.“' }],
  ],
  batna: [
    [D, 'Turėk atsarginį pasiūlymą', 'Jei turi dar vieną pasiūlymą, gali drąsiau prašyti daugiau.', { dlg: [['Ema', 'Siūlau tau 150 €.'], ['Jonas', 'Kitur man siūlo 200 €. Ar gali pasiūlyti daugiau?'], ['Ema', 'Gerai, tegu bus 220 €.']] }],
    [S, 'Palygink su tuo, ko atsisakai', 'Pasirinkęs sandorį negausi atsarginio pasiūlymo. Todėl lygink abu skaičius.', { bars: [['Atsarginis', 180], ['Sandoris', 210]], example: 'Atsarginis pasiūlymas 180 €, sandoris 210 €. Sandoris tau duoda tik 30 € daugiau, bet yra rizikingesnis.' }],
    [V, 'Atsarginis variantas', 'Tai, ką darysi, jei nesusitarsi. Angliškai tai vadinama BATNA. Kuo jis geresnis, tuo lengviau atsisakyti blogo sandorio.'],
    [R, 'Mažiau, bet tikrai?', 'Vienas variantas saugus, kitas gali duoti daugiau.', { opts: ['200 € tikrai', '300 €, bet tik jei partneris laikysis žodžio'] }],
    [F, 'Mandagiai atsisakyk', 'Atsisakyti blogo sandorio yra normalu.', { phrase: '„Ačiū, bet šį kartą turiu geresnį variantą.“' }],
    [P, 'Pasakyti ar patylėti?', 'Jei tavo atsarginis pasiūlymas geras, verta apie jį užsiminti. Jei prastas, geriau nesakyti.'],
    [V, 'Ko atsisakai rinkdamasis', 'Pasirinkęs vieną dalyką atsisakai kito. Tai, ko atsisakei, ekonomikoje vadinama alternatyviaisiais kaštais.'],
  ],
  informacija: [
    [P, 'Kodėl jis tau tai siūlo?', 'Jei projektas toks geras, kodėl juo dalijasi? Priežastis gali būti paprasta, bet paklausti verta.', { phrase: '„Kas tau pačiam čia kelia abejonių?“' }],
    [K, 'Iškart pasakyti mažiausią sumą', 'Jei pasakysi, kad tiktų ir 100 €, būtent tiek ir gausi.', { dlg: [['Ugnė', 'Kiek norėtum?'], ['Dovydas', 'Na, tiktų ir 100 €.'], ['Ugnė', 'Puiku, tegu bus 100 €.']] }],
    [D, 'Prašyk parodyti', 'Žodžiais galima pasakyti bet ką. Patvirtintas dokumentas žaidime visada tikras.', { phrase: '„Parodyk dokumentą ir sutarsim.“' }],
    [S, 'Ar verta pirkti informaciją?', 'Palygink dokumento kainą su suma, kurią gali prarasti.', { bars: [['Dokumentas', 100], ['Galimas nuostolis', 300]], example: 'Dokumentas kainuoja 100 €. Jei jis įspės apie blogą projektą, neprarasi 300 €.' }],
    [V, 'Vienas žino daugiau', 'Parduodantis dviratį žino, kas jame sulūžę. Pirkėjas nežino. Tai vadinama informacijos asimetrija.'],
    [P, 'Blefas', 'Blefuoti reiškia apsimesti, kad tavo padėtis geresnė, nei yra. Jei tai paaiškės, kitą kartą tavimi gali nebepatikėti.'],
  ],
  investavimas: [
    [R, 'Pinigai dabar ar dalimis?', 'Ką pasirinktum?', { opts: ['200 € dabar', 'Po 80 € tris raundus iš eilės'], example: 'Tris kartus po 80 € yra 240 €. Tai 40 € daugiau, bet teks palaukti.' }],
    [S, 'Kada atgausi pinigus?', 'Kainą padalyk iš vieno raundo pajamų.', { bars: [['Sumokėjai', 600], ['Po 1 raundo', 200], ['Po 2 raundų', 400], ['Po 3 raundų', 600]], example: 'Sumokėjai 600 €, kas raundą gauni 200 €. Po trijų raundų atgavai viską.' }],
    [K, 'Išleisti viską', 'Jei visi pinigai investuoti, neturėsi už ką pasirašyti gero sandorio.', { key: 'laisvi' }],
    [P, 'Ko reikia, kad pinigai ateitų patys?', 'Verslas gali mokėti kas raundą, bet pirma reikia jį nusipirkti arba sukurti.'],
    [D, 'Pirk anksčiau', 'Tas pats verslas, nupirktas anksčiau, spės sumokėti daugiau kartų.'],
    [P, 'Nedėk visko į vieną vietą', 'Jei turi tris skirtingus verslus, viena bloga naujiena nepaveiks visų.', { key: 'skirtingi', example: 'Turistų sumažėjo, todėl viešbutis uždirbo mažiau. Skalbyklai tai nieko nepakeitė.' }],
    [V, 'Kiek uždirbai iš investuotų pinigų', 'Pelną padalyk iš sumos, kurią įdėjai. Tai vadinama investicijos grąža, sutrumpintai ROI.', { example: 'Įdėjai 500 €, gavai 650 €. Uždirbai 150 €, tai yra 30 %.' }],
    [V, 'Kaip greitai atgausi pinigus', 'Pinigus gali išleisti iš karto, o buto per dieną neparduosi. Tai vadinama likvidumu.'],
  ],
  rizika: [
    [R, 'Saugiai ar rizikingai?', 'Kurį projektą rinktumeisi?', { opts: ['100 € tikrai', '250 €, bet pavyksta tik kas antrą kartą'], example: 'Vidutiniškai rizikingas projektas duotų 125 €. Bet vieną kartą iš dviejų negausi nieko.' }],
    [D, 'Pirma pažiūrėk, kiek gali prarasti', 'Prieš pasirašydamas surask eilutę „Blogiausiu atveju“. Ar galėsi žaisti toliau, jei taip nutiks?'],
    [S, 'Kiek kainuoja ramybė?', 'Draudimas kainuoja nedaug, bet padeda, kai projektas nepavyksta.', { key: 'draudimas', bars: [['Draudimas', 60], ['Nuostolis be jo', 300], ['Nuostolis su juo', 75]], example: 'Už draudimą sumoki 60 €. Jei prarasi 300 €, atgausi 225 €.' }],
    [K, 'Manyti, kad draudimas saugo nuo visko', 'Žaidime draudimas padeda tik tada, kai nepavyksta projektas. Nuo sulaužyto pažado jis nesaugo.'],
    [K, 'Po nuostolio rizikuoti dar daugiau', 'Praradus pinigų norisi greitai juos atgauti. Kitą sandorį vertink taip, lyg nieko nebūtų nutikę.'],
    [P, 'Didesnis pelnas nieko nežada', 'Rizikingas projektas gali uždirbti daugiau. Bet gali ir neuždirbti nieko.'],
  ],
  sutartys: [
    [S, 'Ar verta mokėti už sutartį?', 'Palygink sutarties kainą su tuo, ką prarastum, jei partneris nesilaikytų žodžio.', { key: 'sutartis', bars: [['Tavo sutarties dalis', 60], ['Gali prarasti', 400]], example: 'Sutartis tau kainuoja 60 €. Jei partneris sulaužytų pažadą, prarastum 400 €.' }],
    [V, 'Užstatas', 'Pinigai, kuriuos padedi į šalį. Laikeisi žodžio, atgauni. Sulaužei pažadą, atitenka partneriui.', { phrase: '„Jei tikrai laikysies žodžio, užstatas tau nieko nekainuos.“' }],
    [K, 'Pasirašyti neperskaičius', 'Prieš sutikdamas pažiūrėk į tris skaičius: kiek įdedi, kiek gali gauti ir kiek gali prarasti.'],
    [P, 'Ko sutartis nepadarys?', 'Ji užtikrina, kad pelnas bus padalytas, kaip sutarta. Bet jei projektas nepavyks, dalytis nebus ko.'],
    [V, 'Garantas', 'Trečias žmogus pažada sumokėti, jei tavo partneris nesilaikys žodžio. Už tai jis nori atlygio.'],
    [D, 'Pasidalykite mokestį', 'Sutarties kainą galima dalytis per pusę arba palikti tam, kuriam sutarties labiau reikia.'],
  ],
  koalicijos: [
    [D, 'Paklausk to, kuris tyli', 'Kai tariasi trys, vienas dažnai nieko nesako. O be jo parašo sandorio nebus.', { phrase: '„O tau toks padalijimas tinka?“' }],
    [P, 'Kaip dalytis trise?', 'Vienas sugalvojo, kitas davė pinigų, trečias padarys darbą. Kuris svarbiausias?', { dlg: [['Idėjos autorius', 'Be manęs nebūtų ko daryti.'], ['Davęs pinigų', 'Be manęs nebūtų už ką.'], ['Darbo meistras', 'Be manęs niekas neveiktų.']] }],
    [K, 'Tartis per ilgai', 'Kol ieškote tobulo padalijimo, laikas baigiasi. Tada negauna niekas.'],
    [P, 'O jei du susitars tarpusavyje?', 'Tada trečias gali likti be nieko. Todėl trise dažniau verta pasirašyti sutartį.'],
    [V, 'Koalicija', 'Kelių žmonių susitarimas veikti kartu. Jis laikosi, kol naudingas kiekvienam.'],
  ],
  atlyginimas: [
    [F, 'Prašyk atlyginimo su priežastimi', 'Pasakyk, ką moki ir ką darbdavys iš to gaus.', { phrase: '„Moku vesti projektus. Noriu 750 €.“' }],
    [D, 'Pirma suma dažnai ne paskutinė', 'Darbdavys retai iš karto pasako, kiek daugiausia galėtų mokėti.', { dlg: [['Darbdavys', 'Siūlau 500 €.'], ['Darbuotojas', 'Už tokį darbą tikėjausi 700 €.'], ['Darbdavys', 'Sutarkim dėl 620 €.']] }],
    [R, 'Pastovus atlyginimas ar priedas?', 'Kas tau labiau tiktų?', { opts: ['600 € visada', '450 € ir 20 % nuo to, ką uždirbs projektas'] }],
    [S, 'Iš ko mokamas atlyginimas?', 'Darbdavys negali ilgai mokėti daugiau, nei darbuotojas padeda uždirbti.', { bars: [['Darbuotojas uždirba įmonei', 1200], ['Atlyginimas', 700], ['Lieka įmonei', 500]] }],
    [F, 'Kai siūlo per mažai', 'Atsisakyk sumos, bet tęsk pokalbį.', { phrase: '„Darbas man patinka. Ką galėtume pakeisti, kad susitartume?“' }],
  ],
  aukcionai: [
    [D, 'Pirma nusistatyk ribą', 'Dar prieš aukcioną nuspręsk, kiek daugiausia mokėsi. Įsijautus tai padaryti sunku.'],
    [S, 'Kiek verta mokėti?', 'Paskaičiuok, kiek verslas dar uždirbs, ir siūlyk mažiau.', { bars: [['Per 3 raundus uždirbs', 750], ['Pasiūlyta kaina', 800]], example: 'Verslas moka 250 € per raundą. Per tris raundus tai 750 €. Sumokėjęs 800 €, dar nebūsi atgavęs savo pinigų.' }],
    [K, 'Siūlyti iš pykčio', 'Jei kaina per didelė, leisk laimėti kitam. Jis gali permokėti.'],
    [V, 'Atviras ir uždaras aukcionas', 'Atvirame matai, kiek siūlo kiti. Uždarame kiekvienas siūlo slapta, todėl teks spėti.'],
  ],
  paskolos: [
    [V, 'Palūkanos', 'Tai kaina už naudojimąsi svetimais pinigais.', { bars: [['Pasiskolinai', 500], ['Grąžinsi', 550]], example: 'Pasiskolinai 500 € su 10 % palūkanomis. Grąžinsi 550 €.' }],
    [P, 'Kada verta skolintis?', 'Kai pasiskolinti pinigai uždirbs daugiau, nei kainuos palūkanos.', { example: 'Palūkanos 50 €, projektas uždirbs 200 €. Tau lieka 150 €. Jei projektas nepavyks, skolą vis tiek teks grąžinti.' }],
    [F, 'Klausimas prieš skolinant', 'Sužinok, iš ko žmogus grąžins pinigus.', { phrase: '„Iš kokių pinigų man grąžinsi?“' }],
    [K, 'Skolintis senai skolai grąžinti', 'Tada moki palūkanas du kartus.'],
    [V, 'Įkeistas turtas', 'Skolindamasis pažadi daiktą ar verslo dalį. Jei negrąžinsi, ji atiteks skolintojui.'],
  ],
  nuosavybe: [
    [S, 'Kiek verta verslo dalis?', 'Sudėk pinigus, kuriuos verslas dar uždirbs, ir padalyk pagal dalį.', { bars: [['Visas verslas uždirbs', 800], ['Tavo 25 %', 200]], example: 'Verslas uždirbs 800 €. Už 25 % neverta mokėti daugiau kaip 200 €.' }],
    [P, 'Kas sprendžia?', 'Vienam gali priklausyti didesnė dalis, o sprendimus priimti kitas. Aptarkite tai iš anksto.'],
    [F, 'Kaip baigsite bendrą verslą?', 'Lengviau susitarti pradžioje, kol visi geros nuotaikos.', { phrase: '„Už kiek galėčiau nupirkti tavo dalį vėliau?“' }],
    [K, 'Parduoti po vieno blogo raundo', 'Pažiūrėk, kiek verslas uždirbo per visus raundus, ne tik per paskutinį.'],
    [P, 'Ar idėja yra įnašas?', 'Jei vienas davė idėją, o kitas pinigus, kieno įnašas didesnis?'],
  ],
  etika: [
    [P, 'Vienas sulaužytas pažadas', 'Šiandien jis gali duoti daugiau pinigų. O kiek žmonių po to norės su tavimi tartis?', { key: 'etika' }],
    [D, 'Kalbėk apie skaičių, ne apie žmogų', 'Taip pokalbis nevirs ginču.', { dlg: [['Ne taip', 'Tu godus.'], ['Geriau taip', 'Man ši suma per maža. Ką galim keisti?']] }],
    [F, 'Jei tave skubina', 'Kai girdi „dabar arba niekada“, sustok.', { phrase: '„Atsakysiu po minutės.“' }],
    [D, 'Atlygink žalą', 'Jei sulaužei pažadą, gali grąžinti dalį pinigų. Dalis reputacijos sugrįš.', { phrase: '„Suklydau. Grąžinu pusę to, ką praradai.“' }],
    [F, 'Atsisakyk taip, kad kitą kartą vėl kreiptųsi', 'Trumpai ir mandagiai.', { phrase: '„Šį kartą ne, bet kitą raundą paklausk vėl.“' }],
  ],
  finansai: [
    [K, 'Grąžinti pinigai nėra pelnas', 'Įdėjai 400 € ir gavai 1 000 €. Uždirbai 600 €, nes 400 € buvo tavo.', { bars: [['Gavai', 1000], ['Buvo tavo', 400], ['Uždirbai', 600]] }],
    [V, 'Kiek vertas tavo turtas', 'Sudėk pinigus ir verslus, tada atimk skolas. Taip nustatoma, kas laimi žaidimą.', { bars: [['Pinigai', 1500], ['Verslas', 900], ['Skola', 400], ['Iš viso', 2000]] }],
    [S, 'Mažos išlaidos', 'Sutartis 60 €, draudimas 30 €, dokumentas 100 €. Iš 300 € pelno lieka 110 €.', { bars: [['Pelnas prieš išlaidas', 300], ['Lieka tau', 110]] }],
    [D, 'Pasilik šiek tiek pinigų', 'Raundo viduryje gali atsirasti geras pasiūlymas. Be pinigų jo nepriimsi.'],
    [P, 'Paimti ar uždirbti?', 'Sulaužęs pažadą paimi partnerio pinigus. Laikydamiesi žodžio uždirbate abu.'],
    [S, 'Pajamos ir pelnas', 'Pardavei limonado už 100 €, citrinos kainavo 40 €. Tavo pelnas 60 €.', { bars: [['Pardavei', 100], ['Išleidai', 40], ['Liko', 60]] }],
  ],
};
export const TIPS: Tip[] = (Object.entries(T) as [Topic, Row[]][]).flatMap(([topic, l]) => l.map(([cat, title, text, x]) => ({ topic, cat, title, text, ...x }))).map((t, i) => ({ id: 't' + i, ...t }));
export interface RoundTheme { title: string; intro: string; topics: Topic[]; concept: string; rules: string[]; /** Klausimas raundo pabaigai ir terminas, kuris įvardijamas tik po patirties. */ learn: string; term: string; }
const TH: Record<string, RoundTheme> = {
  trust: { title: 'Pirmas sandoris', intro: 'Susirask partnerį ir sudarykite pirmą sandorį. Raundo pabaigoje abu slapta nuspręsite, ar laikytis pažado.', topics: ['pasitikejimas', 'finansai'], concept: 'Pažadas partneriui', rules: ['Pelnas dalijamas po lygiai', 'Susitariama tik žodžiu'], learn: 'Kodėl vieni laikėsi žodžio, o kiti ne?', term: 'Pasitikėjimas versle' },
  profit: { title: 'Kiek kam atiteks?', intro: 'Nuo šiol patys sprendžiate, kaip dalytis pelną. Partneriai gali turėti labai nevienodai pinigų ir idėjų.', topics: ['derybos', 'investavimas'], concept: 'Kaip pasidalyti pelną', rules: ['Pelną dalijatės, kaip sutariate', 'Atsidarė investicijos'], learn: 'Kas turėtų gauti daugiau: tas, kas sugalvojo, ar tas, kas davė pinigų?', term: 'Derybos dėl pelno dalies' },
  price: { title: 'Pirkti ir parduoti', intro: 'Vieni turi daiktą, kiti nori jį nusipirkti. Susitarkite dėl kainos.', topics: ['derybos', 'investavimas'], concept: 'Derybos dėl kainos', rules: ['Kiekvienas gauna slaptą pirkimo arba pardavimo kortelę', 'Pelną dalijatės, kaip sutariate', 'Atsidarė investicijos'], learn: 'Ar pasakei savo tikrą ribą? Kas dėl to pasikeitė?', term: 'Pirkėjo ir pardavėjo ribos' },
  batna: { title: 'Keli pasiūlymai', intro: 'Palygink bent du pasiūlymus, prieš sutikdamas. Turėdamas iš ko rinktis gali prašyti daugiau.', topics: ['batna', 'derybos'], concept: 'Atsarginis pasiūlymas', rules: ['Atsidarė gebėjimai', 'Miesto naujienos keičia pelną'], learn: 'Kada atsisakei sandorio, nes turėjai geresnį variantą?', term: 'Atsarginis pasiūlymas (BATNA) ir alternatyvieji kaštai' },
  infoinv: { title: 'Kas žino daugiau?', intro: 'Šį raundą faktus galima pirkti ir parduoti. Vienas partneris gali žinoti tai, ko nežino kitas.', topics: ['informacija', 'investavimas'], concept: 'Informacijos kaina', rules: ['Atsidarė informacijos birža', 'Dokumentus galima parduoti kitiems'], learn: 'Kiek verta žinoti tai, ko nežino kitas?', term: 'Informacijos asimetrija' },
  contract: { title: 'Pažadas ar parašas?', intro: 'Dabar galite pasirašyti oficialią sutartį. Ji kainuoja, bet tada pažado sulaužyti neįmanoma.', topics: ['sutartys', 'koalicijos', 'rizika'], concept: 'Saugumo kaina', rules: ['Sutartys, užstatai ir draudimas', 'Daugiau projektų trims'], learn: 'Kada verta mokėti už saugumą, o kada užtenka pasitikėti?', term: 'Sutartis, užstatas, draudimas' },
  finale: { title: 'Senos pažintys', intro: 'Klasė jau žino, kas laikosi žodžio. Pažiūrėk, kas dabar nori su tavimi tartis.', topics: ['etika', 'pasitikejimas', 'finansai'], concept: 'Ką duoda geras vardas', rules: ['Galioja visos ankstesnės taisyklės'], learn: 'Ar žaidėjams su gera reputacija buvo lengviau rasti partnerį?', term: 'Reputacijos vertė' },
  salary: { title: 'Kiek vertas tavo darbas?', intro: 'Vieni ieško darbuotojo, kiti nori gero atlyginimo. Kiekvienas žino tik savo ribas.', topics: ['atlyginimas', 'batna'], concept: 'Derybos dėl atlyginimo', rules: ['Darbdavio ir darbuotojo kortelės', 'Galima tartis dėl atlyginimo ir priedo'], learn: 'Kas padėjo išsiderėti didesnį atlyginimą?', term: 'Atlyginimas ir priedas' },
  info: { title: 'Kas žino daugiau?', intro: 'Šį raundą faktus galima pirkti ir parduoti. Vienas partneris gali žinoti tai, ko nežino kitas.', topics: ['informacija', 'derybos'], concept: 'Informacijos kaina', rules: ['Atsidarė informacijos birža'], learn: 'Kiek verta žinoti tai, ko nežino kitas?', term: 'Informacijos asimetrija' },
  insure: { title: 'Pažadas ar parašas?', intro: 'Dabar galite pasirašyti oficialią sutartį arba apsidrausti. Saugumas kainuoja.', topics: ['sutartys', 'rizika'], concept: 'Saugumo kaina', rules: ['Sutartys, užstatai ir garantai', 'Draudimas, jei projektas nepavyktų'], learn: 'Kada verta mokėti už saugumą, o kada užtenka pasitikėti?', term: 'Sutartis, užstatas, draudimas' },
  coalition: { title: 'Trise', intro: 'Daugiau projektų trims žmonėms. Užsakovai irgi skirtingi: vieni nori sutarties, kiti greito atsakymo.', topics: ['koalicijos', 'etika'], concept: 'Susitarimas trise', rules: ['Daugiau projektų trims', 'Užsakovai turi savo įpročių'], learn: 'Kuo derybos trise skiriasi nuo derybų dviese?', term: 'Koalicija' },
  auction: { title: 'Kas pasiūlys daugiau?', intro: 'Šį raundą geriausi verslai parduodami aukcione. Pasvarstyk, kiek jie tikrai verti.', topics: ['aukcionai', 'investavimas'], concept: 'Aukcionas', rules: ['Vieni aukcionai atviri, kiti slapti'], learn: 'Ar aukciono laimėtojas tikrai laimėjo?', term: 'Laimėtojo prakeiksmas' },
  loan: { title: 'Pasiskolinti ar palaukti?', intro: 'Trūksta pinigų? Pasiskolink. Turi per daug? Paskolink kitam ir gauk palūkanų.', topics: ['paskolos', 'rizika'], concept: 'Paskola ir palūkanos', rules: ['Galima skolinti vieni kitiems', 'Galima įkeisti verslą'], learn: 'Kam skolintis apsimokėjo?', term: 'Palūkanos ir įkeistas turtas' },
  equity: { title: 'Parduok dalį verslo', intro: 'Verslo dalį galima parduoti kitam žaidėjui. Dabar gausi pinigų, o vėliau mažiau pajamų.', topics: ['nuosavybe', 'investavimas'], concept: 'Verslo dalis', rules: ['Verslo dalis galima pirkti ir parduoti'], learn: 'Kada verta parduoti dalį to, kas uždirba?', term: 'Nuosavybės dalis' },
  secret: { title: 'Pažįstu tinkamą žmogų', intro: 'Gali uždirbti padėdamas kitiems susitarti. Už tai jie sumoka tau dalį.', topics: ['etika', 'informacija', 'koalicijos'], concept: 'Padėti kitiems susitarti', rules: ['Tarpininkas gali gauti atlygį'], learn: 'Už ką mokama žmogui, kuris tik supažindina?', term: 'Tarpininkavimas ir komisiniai' },
};
export const THEMES = { short: ['trust', 'profit', 'batna', 'infoinv', 'contract', 'finale'], long: ['trust', 'price', 'batna', 'salary', 'info', 'insure', 'coalition', 'auction', 'loan', 'equity', 'secret', 'finale'] };
/** Tema priklauso tik nuo raundo numerio, todėl neišduoda, kuris raundas paskutinis. */
export const theme = (mode: 'short' | 'long', round: number): RoundTheme => {
  const l = THEMES[mode]; return TH[l[Math.min(round, l.length) - 1] ?? 'trust'];
};
