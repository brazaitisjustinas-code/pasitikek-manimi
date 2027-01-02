# Darbų eiga

Atnaujinta 2027-01-01. Naujas vaizdas (16 bitų Vilnius) parengtas šakoje, niekur nepaskelbtas.

## Naujas vaizdas: įgyvendinta ir patikrinta

- [x] Kabinetas, pasiūlymas, sprendimas, rezultatas, projektorius ir mokytojo skydas pagal penkis pavyzdžius
- [x] Tie patys rėmeliai, šriftas ir veikėjai pradžioje, prisijungiant, kuriant veikėją, investicijose, biržoje ir pabaigoje
- [x] Mokytojas gali atidaryti partnerio ieškančių mokinių sąrašą, o baigiant derybas per anksti paprašoma patvirtinti
- [x] Balsavimas rodo ir balsų skaičių, ir procentus
- [x] Patikrinta 360×800, 390×844, 1366×768, 1920×1080, 0, 1, 2 ir 6 pasiūlymai, trijų žmonių sandoris, 25 ir 32 žaidėjai, abi trukmės

## Liko

- [ ] Tikri telefonai, „Safari“ ir tikra klasė
- [ ] Dailininko akis: energetikos ir gamybos piešiniai, gamykla ir jėgainės mieste, trečias žmogus kavinėje

## „Finklasės“ išvaizda: įgyvendinta ir patikrinta

- [x] Bendri stiliaus kintamieji, „Recursive“ šriftas, čekis, pikselių vietos ir avatarai (`docs/DIZAINAS.md`)
- [x] Visas sandorio kelias, kiti mokinio puslapiai, mokytojo skydas ir projektorius
- [x] Atvertas pasiūlymas laikomas pagal ID, todėl naujas laiškas jo nepakeičia
- [x] Balsavimo skaičiai klasei siunčiami tik mokytojui leidus
- [x] Projektorius negauna rajonų pajamų, o mažoje klasėje ir bendrų sumų, iš kurių matytųsi vieno žmogaus uždarbis
- [x] 92 automatiniai testai; „Chromium“ 320 × 568, 360 × 800, 390 × 844, 1024 × 768 ir 1366 × 768

Trūksta (žaisti netrukdo):

- [x] „Finklasės“ logotipas sutikrintas su finklase.lt: ten jis irgi užrašytas tekstu
- [ ] Mokytojas negali sukurti savo balsavimo klausimo, tik rinktis iš paruoštų
- [ ] Kepaliukas paduodamas tik maisto versluose; kitose srityse apie pajamas praneša tekstas ir šviesos

## Antroji versija: įgyvendinta ir patikrinta

- [x] Tekstai 12–15 metų mokiniams be ekonomikos terminų
- [x] Dešimt derybų situacijų, pasiūlymų palyginimas, „Kodėl tiek“ paaiškinimas, kurį testai sutikrina su žurnalu
- [x] Investicijų kortelės su atsipirkimu, laisvo laiko užsiėmimai ir uždaviniai
- [x] Projektoriuje augantis miestas, klausimai klasei, sinchroniškas rezultatų atskleidimas
- [x] Klasei rodoma tik dešimt pirmųjų; kai žodinių sandorių vienas ar du, sulaužyti pažadai neskelbiami
- [x] Mokytojo žaidimo kūrimas dviem klausimais, skydas „Pamoka“, „Pagalba mokytojui“, laiko derinimas vėluojant
- [x] Mokinio darbo stalas su penkiais kabineto lygiais
- [x] „Kaip tau sekėsi derėtis?“ ir aptarimas su spėjimais
- [x] 85 automatiniai testai, simuliacijos, 32 telefonų apkrova, peržiūra „Chromium“ naršyklėje nuo 320×568 iki 1920×1080

## Pirmoji versija

### Įgyvendinta ir patikrinta

- [x] Kambariai, 6 skaitmenų kodas, QR, slapti raktai, prisijungimas be paskyros
- [x] Automatinis prisijungimas iš naujo; būsenos atkūrimas perkrovus serverį („PostgreSQL“ ir failai)
- [x] Finansų variklis su dvejybiniu įrašu, atominiais veiksmais ir apsauga nuo pakartotų paspaudimų
- [x] Dviejų ir trijų žmonių sandoriai, derybos, priešiniai pasiūlymai, slaptas sprendimas, atskleidimas
- [x] Sutartys, užstatai, draudimas, garantai, tarpininkai, kompensacijos
- [x] Ilgalaikės investicijos, periodinės pajamos, verslo valdymas, pardavimas, partnerių išpirkimas
- [x] Aukcionai (atviri ir uždari), paskolos, verslo dalys, kainos ir atlyginimo derybos, slapti mokėjimai
- [x] Informacijos birža, dokumentų perpardavimas, 16 vaidmenų gebėjimai, slaptos misijos
- [x] Rinkos įvykiai, reputacija, avataro kūrimas, interaktyvus bandomasis sandoris
- [x] Mokytojo skydas: laikas, etapai, grupės, žaidėjai, įvykiai, patarimai, operacijos, statistika, CSV
- [x] Projektorius: patarimai kiekviename raunde, laikmatis, naujienos, statistika, rezultatai, įvertinimai, aptarimas
- [x] Demonstracija su 6, 12, 24 arba 31 kompiuteriniu žaidėju, greičio keitimu ir visais trimis vaizdais
- [x] 49 automatiniai testai, 15 strategijų simuliacijos, 32 telefonų apkrovos testas

## Liko

- [ ] Įdiegti antrąją versiją tikrame serveryje (tik savininkui leidus)
- [ ] Išbandyti su tikra klase ir pagal tai patikslinti trukmes bei balansą
- [ ] Išbandyti senesniuose telefonuose („iOS Safari“, „Android“); kol kas tikrinta tik „Chromium“ naršyklėje

## Žinomos ribos

- Veikia tik vienas serverio egzempliorius.
- Antrosios versijos sparta pačiame „Render“ dar nematuota; pirmoji su 32 imituotais telefonais veikė.
- „Docker“ atvaizdas parašytas, bet nesurinktas ir neišbandytas.
- Demonstracijoje kiti telefonai prisijungti negali, o perkrovus puslapį ji prasideda iš naujo.
- Kompiuteriniai žaidėjai kalbėtis negali, todėl gyvų derybų demonstracija neparodo.
- Kultūriniai derybų skirtumai perteikti išgalvotų užsakovų bendravimo stiliais, o ne tikromis tautomis, kad neatsirastų stereotipų.
