import type { Risk, Sector, StyleId, Trait } from '../types.ts';
export interface ProjectTpl { id: string; title: string; sector: Sector; risk: Risk; n: 2 | 3; kind: 'once' | 'recurring'; icon: string; desc: string; concept: string; k: number; pm: number; trait?: Trait; style?: StyleId; idea?: boolean; term?: number | null; }
type Row = [id: string, title: string, sector: Sector, risk: Risk, n: 2 | 3, icon: string, desc: string, concept: string, k: number, pm: number, x?: Partial<ProjectTpl>];
const R: Row[] = [
  // ——— Maža rizika
  ['knygos', 'Naudotų vadovėlių mugė', 'prekyba', 'low', 2, 'BookOpen', 'Superkate vadovėlius birželį ir parduodate rugsėjį. Pirkėjų netrūks.', 'Pelnas – tai pajamos, iš kurių atimtos išlaidos.', 1, 1],
  ['limonadas', 'Limonado kioskas parke', 'maistas', 'low', 2, 'CupSoda', 'Savaitgalio kioskas prie fontano. Karštą dieną eilė nusidriekia iki suoliukų.', 'Sezoniškumas: paklausa priklauso nuo oro ir metų laiko.', 1, 1.1, { trait: 'sezonas' }],
  ['plovykla', 'Automobilių plovykla', 'paslaugos', 'low', 2, 'Car', 'Rankinė plovykla prie prekybos centro. Darbas paprastas, klientų srautas pastovus.', 'Mažesnė rizika dažniausiai reiškia ir mažesnę grąžą.', 1, 1],
  ['augalai', 'Kambarinių augalų turgelis', 'prekyba', 'low', 3, 'Sprout', 'Trys partneriai: vienas augina, kitas veža, trečias parduoda.', 'Darbo pasidalijimas leidžia kiekvienam daryti tai, ką moka geriausiai.', 1, 1.05],
  ['remontas', 'Dviračių remonto dirbtuvėlė', 'paslaugos', 'low', 2, 'Wrench', 'Pavasarį pusė miesto prisimena, kad dviračio stabdžiai neveikia.', 'Paslaugos vertę kuria žinios ir laikas, ne tik medžiagos.', 1, 1],
  ['skrajutes', 'Reklaminių plakatų užsakymas', 'paslaugos', 'low', 3, 'Megaphone', 'Miesto šventei reikia 400 plakatų. Terminas trumpas, užsakovas patikimas.', 'Aiškus užsakymas sumažina neapibrėžtumą.', 1, 1, { style: 'greitis' }],
  ['kepykla', 'Bandelių stalas mokyklos mugėje', 'maistas', 'low', 2, 'Croissant', 'Kepate vakare, parduodate per ilgąją pertrauką. Svarbiausia – neperkepti ir nepervertinti paklausos.', 'Neparduotos prekės virsta nuostoliu.', 1, .95],
  ['vertimai', 'Vertimų paslaugos', 'paslaugos', 'low', 2, 'Languages', 'Nedidelė įmonė prašo išversti interneto svetainę į tris kalbas.', 'Žinios – taip pat kapitalas.', 1, 1.1, { style: 'rastas' }],
  // ——— Vidutinė rizika
  ['drabuziai', 'Drabužių prekės ženklas', 'prekyba', 'medium', 2, 'Shirt', 'Ribota džemperių kolekcija. Jei dizainas patiks, išpirks per savaitgalį.', 'Prekės ženklas leidžia parduoti brangiau nei konkurentai.', 1, 1],
  ['nuoma', 'Dviračių nuomos verslas', 'turizmas', 'medium', 2, 'Bike', 'Dvylika dviračių prie traukinių stoties. Turistams – patogu, jums – pajamos.', 'Turtas gali uždirbti, kai jį nuomoji.', 1, 1, { trait: 'sezonas' }],
  ['fotostudija', 'Fotografijos studija', 'menas', 'medium', 2, 'Camera', 'Išleistuvių, šeimų ir gaminių fotografija vienoje erdvėje.', 'Brangi įranga atsiperka tik tada, kai ja dažnai naudojiesi.', 1, 1],
  ['turnyras', 'Sporto turnyras', 'pramogos', 'medium', 3, 'Trophy', 'Trijų prieš tris krepšinio turnyras. Pajamos – iš dalyvių mokesčio ir rėmėjų.', 'Rėmėjai moka už žiūrovų dėmesį.', 1, 1.05],
  ['agentura', 'Reklamos agentūra', 'paslaugos', 'medium', 2, 'BadgePercent', 'Vietos restoranas nori daugiau svečių. Turite mėnesį įrodyti, kad reklama veikia.', 'Išlaidos reklamai yra investicija, jei jos atveda klientų.', 1, 1.05, { style: 'rysys' }],
  ['pristatymas', 'Maisto pristatymo paslauga', 'maistas', 'medium', 2, 'Package', 'Pristatote pietus biurams, kurių didžiosios platformos neaptarnauja.', 'Niša – mažesnė rinka, kurioje mažiau konkurentų.', 1, 1],
  ['baldai', 'Baldų gamybos dirbtuvės', 'gamyba', 'medium', 2, 'Armchair', 'Rašomieji stalai iš ąžuolo pagal užsakymą. Medžiagas perkate iš anksto.', 'Apyvartinės lėšos: pinigai, reikalingi, kol klientas sumokės.', 1.1, 1],
  ['renginiai', 'Renginių organizavimo įmonė', 'pramogos', 'medium', 3, 'PartyPopper', 'Įmonės jubiliejus 200 svečių. Vienas ieško erdvės, kitas tiekėjų, trečias – atlikėjų.', 'Sudėtingam projektui reikia patikimų partnerių.', 1, 1.1, { style: 'lygybe' }],
  ['eparduotuve', 'Elektroninė parduotuvė', 'prekyba', 'medium', 2, 'ShoppingCart', 'Parduodate telefonų priedus be fizinės parduotuvės. Konkurentų daug, bet išlaidos mažos.', 'Mažos pastoviosios išlaidos sumažina riziką.', .9, 1],
  ['zygiai', 'Naktinių žygių organizavimas', 'turizmas', 'medium', 3, 'Mountain', '20 kilometrų per mišką su žibintuvėliais ir karšta arbata finiše.', 'Žmonės moka ne tik už daiktus, bet ir už patirtį.', 1, 1, { trait: 'sezonas' }],
  ['kursai', 'Programavimo stovykla vaikams', 'technologijos', 'medium', 2, 'GraduationCap', 'Savaitės stovykla per atostogas. Tėvai moka iš anksto.', 'Išankstinis apmokėjimas pagerina pinigų srautus.', 1, .95, { trait: 'stabilus' }],
  ['kioskas', 'Ledų furgonas pajūryje', 'maistas', 'medium', 2, 'IceCreamCone', 'Vasara trumpa, bet eilės ilgos. Viską lemia vieta ir oras.', 'Rizika, kurios negali valdyti, vis tiek turi būti įvertinta.', 1, 1.15, { trait: 'sezonas' }],
  ['spausdinimas', '3D spausdinimo užsakymai', 'gamyba', 'medium', 2, 'Printer', 'Mokykloms ir architektams spausdinate maketus. Įranga jau išsinuomota.', 'Nuoma vietoj pirkimo sumažina pradinę investiciją.', 1, 1],
  ['muge', 'Kalėdinis miestelis', 'prekyba', 'medium', 3, 'TreePine', 'Trys savaitės, dvidešimt namelių ir labai daug imbierinių sausainių.', 'Trumpas sezonas verčia tiksliai planuoti.', 1, 1.1, { trait: 'sezonas' }],
  ['tinklalaide', 'Tinklalaidės rėmimo sutartis', 'menas', 'medium', 2, 'Mic', 'Rėmėjas nori dešimties laidų ciklo jaunimui. Jūs turite balsus ir mikrofonus.', 'Auditorijos pasitikėjimas turi ekonominę vertę.', .9, 1.05, { style: 'uzuomina' }],
  ['stogai', 'Stogo terasos renginiai', 'pramogos', 'medium', 2, 'Building2', 'Kino vakarai ant biurų pastato stogo. Vaizdas nemokamas, leidimai – ne.', 'Leidimai ir taisyklės – taip pat verslo išlaidos.', 1.1, 1.05],
  // ——— Didelė rizika
  ['programele', 'Mobiliosios programėlės kūrimas', 'technologijos', 'high', 2, 'Smartphone', 'Programėlė, padedanti rasti laisvą vietą mokytis. Naudotojų gali būti šimtai arba šimtai tūkstančių.', 'Didelė galima grąža ateina kartu su didele nesėkmės tikimybe.', 1, 1],
  ['festivalis', 'Muzikos festivalis', 'pramogos', 'high', 3, 'Music', 'Dvi dienos, trys scenos ir vienas klausimas: ar nelis?', 'Didelė dalis išlaidų patiriama dar prieš parduodant bilietus.', .75, 1.5, { trait: 'sezonas' }],
  ['zaidimas', 'Kompiuterinio žaidimo kūrimas', 'technologijos', 'high', 2, 'Gamepad2', 'Nepriklausomas žaidimas apie miesto valdymą. Kritikai jau pastebėjo prototipą.', 'Skaitmeninį produktą sukurti brangu, bet kopijuoti beveik nieko nekainuoja.', 1, 1.05],
  ['startuolis', 'Technologijų startuolis', 'technologijos', 'high', 3, 'Rocket', 'Dirbtinio intelekto pagalbininkas mažoms parduotuvėms. Komandai trūksta kapitalo.', 'Dauguma startuolių nepavyksta, todėl investuotojai skaido riziką.', 1, 1.1, { trait: 'imlus' }],
  ['filmas', 'Trumpametražis filmas', 'menas', 'high', 2, 'Clapperboard', 'Scenarijus laimėjo konkursą, dabar reikia pinigų filmavimui.', 'Kūrybinio projekto sėkmę sunku prognozuoti.', .9, 1.05],
  ['importas', 'Kavos pupelių importas', 'maistas', 'high', 2, 'Ship', 'Konteineris kavos iš kito žemyno. Pigu pirkti, bet kelionė ilga.', 'Tiekimo grandinės sutrikimai virsta išlaidomis.', 1.1, 1],
  ['mados', 'Mados savaitės pristatymas', 'prekyba', 'high', 3, 'Sparkles', 'Vienas vakaras prieš didžiausius miesto pirkėjus. Antro šanso nebus.', 'Vienkartinė proga: mažai laiko, didelis poveikis.', .9, 1.15, { trait: 'prestizas' }],
  ['dronai', 'Dronų šou miesto gimtadieniui', 'technologijos', 'high', 2, 'Plane', 'Šimtas dronų danguje vietoj fejerverkų. Savivaldybė ieško rangovo.', 'Viešieji užsakymai kuria ir reputaciją.', 1, 1, { trait: 'prestizas', style: 'rastas' }],
  ['robotai', 'Sandėlio robotų prototipas', 'gamyba', 'high', 2, 'Bot', 'Jei prototipas veiks, užsakovas pirks dvidešimt vienetų.', 'Prototipas leidžia patikrinti idėją prieš didelę investiciją.', 1.1, 1.05],
  ['koncertas', 'Žinomos grupės koncertas', 'pramogos', 'high', 2, 'Guitar', 'Grupė laisva tik vieną vakarą. Salė didelė, honoraras – taip pat.', 'Lūžio taškas: kiek bilietų parduoti, kad nepatirtum nuostolio?', 1, 1.1],
  ['burlaivis', 'Prabangios kelionės burlaiviu', 'turizmas', 'high', 3, 'Sailboat', 'Savaitė marių bangose verslo klientams, kurie tikisi nepriekaištingo aptarnavimo.', 'Aukšta kaina kelia ir aukštus lūkesčius.', .9, 1.05, { trait: 'prestizas', style: 'rysys' }],
  ['namukai', 'Mobilių namelių statyba', 'nt', 'high', 2, 'Caravan', 'Du nameliai prie ežero. Pirkėjas pažadėjo, bet dar nepasirašė.', 'Pažadas nėra sutartis.', 1.1, 1],
  ['parodos', 'Interaktyvi meno paroda', 'menas', 'high', 3, 'Palette', 'Šviesos, garsai ir senas fabrikas. Parodą sunku paaiškinti, bet lengva fotografuoti.', 'Nemokama reklama atsiranda, kai žmonės patys dalijasi.', .85, 1.1],
  // ——— Ypač didelė rizika
  ['dangoraizis', 'Verslo centro statybos dalis', 'nt', 'extreme', 2, 'Building', 'Įeinate į statybų projektą paskutinę akimirką. Jei nuomininkas pasirašys – uždirbsite daug.', 'Vienas neapibrėžtas veiksnys gali nulemti viską.', 1, 1, { trait: 'imlus' }],
  ['vaistai', 'Biotechnologijų laboratorija', 'technologijos', 'extreme', 3, 'FlaskConical', 'Naujas testas ligoms nustatyti. Tyrimų rezultatai paaiškės jau šį raundą.', 'Moksliniai tyrimai brangūs, bet sėkmė keičia visą rinką.', .8, 1.25, { trait: 'imlus' }],
  ['kosmosas', 'Mini palydovo paleidimas', 'technologijos', 'extreme', 2, 'Satellite', 'Palydovas dydžio kaip batų dėžė. Raketa pakyla arba nepakyla.', 'Kai rezultatas – viskas arba nieko, svarbu, kiek gali sau leisti prarasti.', 1, 1.05, { trait: 'imlus' }],
  ['lenktynes', 'Elektromobilių lenktynės mieste', 'pramogos', 'extreme', 3, 'Flag', 'Vieną savaitgalį miesto gatvės virsta trasa. Leidimai gauti paskutinę dieną.', 'Didelis renginys sukuria vertę ir kitoms miesto įmonėms.', .8, 1.2, { trait: 'prestizas' }],
  ['aukso', 'Retos kolekcijos perpardavimas', 'menas', 'extreme', 2, 'Gem', 'Kolekcija iš uždaro aukciono. Autentiškumą patvirtins ekspertas.', 'Informacija apie prekę gali būti vertingesnė už pačią prekę.', 1, 1],
  // ——— Ilgalaikiai verslai su partneriais
  ['kavine', 'Kavinė centre', 'maistas', 'medium', 2, 'Coffee', 'Dvylika vietų, geras kavos aparatas ir langas į pagrindinę gatvę.', 'Nuolatinės pajamos kaupiasi: skaičiuok, per kiek raundų atsipirks.', 1, 1, { kind: 'recurring', term: null }],
  ['restoranas', 'Restoranas senamiestyje', 'maistas', 'high', 2, 'UtensilsCrossed', 'Nuoma brangi, bet turistai ateina patys. Pajamos iki žaidimo pabaigos.', 'Didelės pastoviosios išlaidos didina riziką.', 1, 1, { kind: 'recurring', term: null, trait: 'sezonas' }],
  ['sportoklubas', 'Sporto klubas', 'paslaugos', 'medium', 2, 'Dumbbell', 'Abonementai kas mėnesį. Nariai moka net tada, kai tingi ateiti.', 'Prenumeratos modelis kuria pastovų pinigų srautą.', 1, 1, { kind: 'recurring', term: 5 }],
  ['viesbutis', 'Butikinis viešbutis', 'turizmas', 'high', 3, 'BedDouble', 'Devyni kambariai sename spaustuvės pastate.', 'Bendraturčiai dalijasi ir pelną, ir sprendimus.', .9, 1, { kind: 'recurring', term: null, trait: 'sezonas' }],
  ['kinas', 'Nepriklausomas kino teatras', 'pramogos', 'medium', 3, 'Film', 'Viena salė, geras repertuaras ir spragėsiai, iš kurių uždirbama daugiausia.', 'Papildomos prekės kartais pelningesnės už pagrindinę.', 1, 1, { kind: 'recurring', term: 5 }],
  ['saule', 'Saulės elektrinė', 'energetika', 'medium', 2, 'Sun', 'Moduliai ant sandėlio stogo. Pardavinėjate elektrą tinklui.', 'Didelė pradinė investicija, mažos nuolatinės išlaidos.', 1.1, .95, { kind: 'recurring', term: null, trait: 'stabilus' }],
  ['bendradarbystes', 'Bendradarbystės erdvė', 'nt', 'medium', 3, 'Building2', 'Išnuomojate darbo vietas laisvai samdomiems specialistams.', 'Pajamos priklauso nuo užimtumo.', 1, 1, { kind: 'recurring', term: null }],
  ['mokymai', 'Kalbų mokymosi platforma', 'technologijos', 'high', 2, 'MonitorPlay', 'Pamokas sukuriate vieną kartą, o prenumeratos ateina kas raundą.', 'Pasyvioms pajamoms pirmiausia reikia darbo arba kapitalo.', 1, 1.05, { kind: 'recurring', term: null }],
  ['patentas', 'Išradimo licencija', 'gamyba', 'high', 2, 'Lightbulb', 'Vienas turi idėją, kitas – pinigų. Kas raundą dalijatės licencijos pajamomis.', 'Autorinis atlyginimas: idėjos savininkas gauna sutartą pajamų dalį.', .9, 1, { kind: 'recurring', term: 5, idea: true }],
  ['daina', 'Dainos autorių teisės', 'menas', 'medium', 2, 'Disc3', 'Kūrėjas parašė dainą, partneris apmoka įrašą. Honorarai plaukia kaskart, kai ji grojama.', 'Intelektinė nuosavybė gali kurti nuolatines pajamas.', .8, 1, { kind: 'recurring', term: 4, idea: true }],
  ['automatai', 'Sulčių automatai mokyklose', 'maistas', 'low', 2, 'Milk', 'Penki automatai, pildomi du kartus per savaitę.', 'Trumpas atsipirkimo laikas mažina riziką.', 1, 1, { kind: 'recurring', term: 4, trait: 'stabilus' }],
  ['ukis', 'Vėjo jėgainės dalis', 'energetika', 'high', 3, 'Wind', 'Viena jėgainė, trys savininkai ir daug vėjo. Dažniausiai.', 'Bendra investicija leidžia pasiekti tai, ko vienas neįpirktum.', 1, 1, { kind: 'recurring', term: null }],
];
export const PROJECTS: ProjectTpl[] = R.map(([id, title, sector, risk, n, icon, desc, concept, k, pm, x]) => ({ id, title, sector, risk, n, icon, desc, concept, k, pm, kind: 'once', ...x }));
export const PROJECT: Record<string, ProjectTpl> = Object.fromEntries(PROJECTS.map(p => [p.id, p]));

export const RISK: Record<Risk, { name: string; invest: number; profit2: number; fail: number; loss: number; lo: number; hi: number; minRep: number }> = {
  low: { name: 'Maža rizika', invest: 100, profit2: 100, fail: 0, loss: 0, lo: .9, hi: 1.1, minRep: 0 },
  medium: { name: 'Vidutinė rizika', invest: 200, profit2: 400, fail: .1, loss: .5, lo: .8, hi: 1.2, minRep: 0 },
  high: { name: 'Didelė rizika', invest: 400, profit2: 1200, fail: .25, loss: .75, lo: .7, hi: 1.3, minRep: 40 },
  extreme: { name: 'Ypač didelė rizika', invest: 800, profit2: 3200, fail: .42, loss: 1, lo: .6, hi: 1.3, minRep: 55 },
};
export const SECTOR: Record<Sector, string> = { maistas: 'Maistas', technologijos: 'Technologijos', turizmas: 'Turizmas', pramogos: 'Pramogos', prekyba: 'Prekyba', paslaugos: 'Paslaugos', nt: 'Nekilnojamasis turtas', energetika: 'Energetika', gamyba: 'Gamyba', menas: 'Menas ir kūryba' };
export const TRAIT: Record<Trait, { name: string; text: string }> = {
  sezonas: { name: 'Sezoninis', text: 'Rinkos įvykiai šį verslą veikia dvigubai stipriau.' },
  stabilus: { name: 'Stabilus', text: 'Nesėkmės tikimybė perpus mažesnė, bet pelnas 10 % mažesnis.' },
  prestizas: { name: 'Prestižinis', text: 'Sėkmė kiekvienam bendradarbiavusiam partneriui prideda 3 reputacijos taškus.' },
  imlus: { name: 'Viskas arba nieko', text: 'Projektui nepavykus prarandama visa investicija.' },
  skaidrus: { name: 'Skaidrus', text: 'Savininko turima įžvalga visada teisinga.' },
};
/** Išgalvotų užsakovų bendravimo stiliai – turi tikrą poveikį pelnui. */
export const STYLES: Record<StyleId, { company: string; name: string; text: string }> = {
  rastas: { company: 'UAB „Antspaudas“', name: 'Viskas raštu', text: 'Užsakovas pasitiki tik dokumentais. Su oficialia sutartimi pelnas +10 %, susitarus tik žodžiu −15 %.' },
  rysys: { company: 'UAB „Arbatos valanda“', name: 'Pirma – ryšys', text: 'Užsakovas vertina senas pažintis. Jei partneriai jau yra bendradarbiavę, pelnas +15 %, jei ne −10 %.' },
  lygybe: { company: 'Kooperatyvas „Visi kartu“', name: 'Sprendžiame visi', text: 'Užsakovas nori vieningos komandos. Jei partnerių dalys skiriasi ne daugiau kaip 10 procentinių punktų, pelnas +10 %, jei daugiau −10 %.' },
  uzuomina: { company: 'Studija „Tarp eilučių“', name: 'Nesutikimas užuominomis', text: 'Užsakovas tiesiai „ne“ nesako, bet pastebi skubotumą. Jei buvo bent vienas priešinis pasiūlymas, pelnas +10 %, jei ne −10 %.' },
  greitis: { company: 'UAB „Vakar“', name: 'Greiti sprendimai', text: 'Užsakovas nelaukia. Pasirašius per pirmą derybų pusę pelnas +15 %, vėliau −10 %.' },
};
export const HINTS = {
  good: ['Tiekėjas užsiminė, kad užsakymų jau daugiau, nei tikėtasi.', 'Pažįstamas iš banko sako: skaičiai atrodo tvirti.', 'Du dideli klientai neoficialiai patvirtino susidomėjimą.', 'Panašus projektas kaimyniniame mieste pranoko lūkesčius.', 'Rinkos apklausa žada didesnę paklausą nei skelbiama.'],
  bad: ['Girdėjai, kad vienas svarbus tiekėjas gali pasitraukti.', 'Panašus projektas praėjusį sezoną vos išsilaikė.', 'Pažįstama buhalterė suraukė antakius pamačiusi sąmatą.', 'Sklinda kalbos, kad leidimai gali vėluoti.', 'Konkurentai ruošia labai panašų pasiūlymą.'],
};
