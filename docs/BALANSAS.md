# Balansavimas

Simuliacijos paleidžiamos tuo pačiu varikliu kaip ir tikras žaidimas: `npm run sim -- <žaidimų> <žaidėjų> <short|long|abu> <sėkla>`. Kiekvieno žaidimo pabaigoje patikrinama, ar visas operacijų žurnalas subalansuotas ir ar nė vienas likutis neneigiamas.

## Antrosios versijos rezultatas (2026-12-31)

Skaičius rodo, kiek kartų strategijos vidutinis turtas didesnis ar mažesnis už to paties žaidimo medianą. Žaidimai po 24 kompiuterinius žaidėjus.

| Strategija | 45 min. (36 žaidimai) | 90 min. (18 žaidimų) |
|---|---|---|
| Oportunistas | 1,15 | 0,98 |
| Laikosi žodžio, kol jo neapgauna du kartus | 1,14 | 0,87 |
| Tik oficialios sutartys | 1,11 | 1,03 |
| Atsako tuo pačiu | 1,08 | 1,03 |
| Renkasi didelę riziką | 1,08 | 1,10 |
| Kietas derybininkas | 1,06 | 1,14 |
| Trijų žmonių koalicijos | 1,05 | 1,05 |
| Kuo anksčiau investuoja | 1,05 | 1,22 |
| Laikosi to paties partnerio | 1,03 | 1,17 |
| Prekiauja informacija | 1,02 | 0,97 |
| Atsargus | 1,02 | 1,07 |
| Visada laikosi žodžio | 0,96 | 1,03 |
| Neinvestuoja | 0,94 | 0,84 |
| Vengia rizikos | 0,90 | 0,74 |
| Tik investuoja | 0,89 | 0,78 |
| Atsitiktinis | 0,86 | 0,82 |
| Visada sulaužo žodį | 0,85 | 1,10 |
| Nieko nedaro | 0,76 | 0,51 |

Kiti rodikliai: turto mediana 4073 € ir 8574 €, lygiai per pusę pelną dalijasi apie 15 % sandorių, priešinis pasiūlymas pateikiamas kas ketvirtame, sutartis pasirašoma 58–59 % atvejų, kai ji jau atrakinta.

- Retų strategijų imtys mažos (12 ir 6 žaidėjai), todėl jų skaičiai tarp paleidimų svyruoja maždaug ±0,15. Pavyzdžiui, „visada sulaužo žodį“ ilgame žaidime trijuose paleidimuose gavo 0,87, 0,98 ir 1,10.
- Nė viena strategija nelaimi visada. Ilgame žaidime anksti investuoti apsimoka labiausiai (trijuose paleidimuose nuo 1,22 iki 1,42 medianos).
- Su 6, 7, 15, 24, 25 ir 32 žaidėjais (po 4 žaidimus abiem trukmėmis) mediana trumpame žaidime buvo nuo 3944 iki 4624 €, ilgame nuo 8061 iki 9674 €.

## Antrosios versijos pakeitimai

| Pakeitimas | Kodėl |
|---|---|
| Dešimt derybų situacijų su skirtingais įnašais, dalimis ir tikslais | Anksčiau dauguma sandorių baigdavosi dalijimusi po lygiai |
| Per brangus situacijos projektas proporcingai sumažinamas iki 80 % klasės pinigų medianos | Dalį „Perkamo verslo“ projektų ilgame žaidime galėjo sau leisti tik trys iš 23 mokinių |
| Ilgo žaidimo verslų pajamų daugiklis sumažintas nuo 0,86 iki 0,80 | Ankstyva investicija per dažnai nulemdavo rezultatą |
| Uždavinys laisvu metu moka 15 € ir tik kartą per raundą | Turi užimti laukiantį mokinį, bet nekeisti nugalėtojo |
| Klasės užduotis kiekvienam duoda po 20 €, daugiausia du kartus per žaidimą | Visi gauna po lygiai, todėl vietos nesikeičia |

## Ką gali patvirtinti tik tikri mokiniai

Kompiuteriniai žaidėjai nesikalba, todėl simuliacija neatsako į šiuos klausimus:

1. Ar per raundą spėjama pasikalbėti bent su dviem žmonėmis?
2. Ar mokiniai derasi dėl nelygių dalių, ar vis tiek siūlo per pusę?
3. Ar jie supranta skirtumą tarp „Tau siūlo“, „Reikia įdėti“ ir „Gali prarasti“?
4. Kaip dažnai jie laužo žodį, kai partneris sėdi šalia?
5. Ar uždaviniai laisvu metu neatitraukia nuo derybų?
6. Ar vieno arba dviejų klausimų klasei per pamoką pakanka?

## Pirmosios versijos rezultatas

Skaičius rodo, kiek kartų strategijos vidutinė grynoji vertė didesnė ar mažesnė už to paties žaidimo medianą. Žaidimai po 18 žaidėjų.

| Strategija | 45 min. (60 žaidimų) | 90 min. (30 žaidimų) | Reputacija 45 / 90 |
|---|---|---|---|
| Visada bendradarbiauja | 1,02 | 0,98 | 95 / 98 |
| Visada išduoda | 1,08 | 1,07 | 38 / 40 |
| Atsako tuo pačiu | 1,02 | 0,99 | 95 / 99 |
| Laikosi to paties partnerio | 1,12 | 1,08 | 96 / 100 |
| Atsitiktinis partneris ir sprendimas | 0,99 | 1,00 | 51 / 61 |
| Atsargiai investuoja | 1,06 | 1,00 | 88 / 91 |
| Renkasi didelę riziką | 1,01 | 1,01 | 96 / 97 |
| Tik oficialios sutartys | 1,11 | 0,91 | 93 / 91 |
| Prekiauja informacija | 1,02 | 0,94 | 81 / 83 |
| Vengia bet kokios rizikos | 0,90 | 0,67 | 83 / 91 |
| Trijų žmonių koalicijos | 1,19 | 1,27 | 64 / 70 |
| Kuo anksčiau investuoja | 1,06 | 1,29 | 94 / 98 |
| Oportunistas | 1,14 | 1,08 | 66 / 70 |
| Kietas derybininkas | 1,09 | 1,24 | 76 / 75 |
| Nieko nedaro | 0,80 | 0,54 | 70 / 70 |

Išvados:

- Nė viena aktyvi strategija nuolat nedominuoja: trumpame žaidime visos telpa tarp 0,90 ir 1,19, ilgame – tarp 0,67 ir 1,29.
- Visada išduodantis žaidėjas uždirba maždaug tiek pat, kiek vidutinis, bet reputacija krinta iki ~40, todėl jam brangsta sutartys ir dingsta geriausi projektai. Tai palikta sąmoningai: ar išduoti apsimoka, yra aptarimo klausimas, o ne iš anksto duotas atsakymas.
- Ilgame žaidime ankstyvos investicijos, koalicijos ir kietos derybos vertos ~25 % daugiau už vidurkį. Tai aktyvumo atlygis, bet ne garantuota pergalė.
- Retų strategijų imtys mažos (24 ir 12 žaidėjų), todėl atskirų paleidimų skaičiai svyruoja maždaug ±0,1.
- Nieko nedarantis žaidėjas nebankrutuoja: lieka su 54–80 % medianos.
- Kompiuteriniai žaidėjai nesidera gyvai, todėl tikros klasės rezultatai skirsis.

## Pakeitimai ir priežastys

| Pakeitimas | Kodėl |
|---|---|
| Išdavus du partnerius iš karto, reputacija mažėja 30, o ne 20 taškų | Trijų žmonių projekte išdavystės laimikis dvigubas, todėl be šio pakeitimo ji nuolat apsimokėjo |
| Draudimas dengia tik verslo nesėkmę, ne išdavystę | Du susitarę žaidėjai galėjo apsidrausti, tyčia vienas kitą išduoti ir pasidalyti išmoką |
| Draudimas dengia 75 % nuostolio, ne visą | Visas padengimas panaikintų riziką |
| Rinkos investicijų pajamos: trumpame žaidime ×1,2, ilgame ×0,86 | Trumpame žaidime investicijos nespėdavo atsipirkti, ilgame augo per greitai |
| Bendrų nuolatinių verslų pajamos ilgame žaidime ×0,8 | Anksti įkurtas verslas nulemdavo rezultatą |
| Nuolatinio verslo likutinė vertė ×0,7 | Kad paskutiniame raunde pirkti verslą vien dėl vertės nebūtų nemokamas pelnas |
| Garantuota alternatyva priklauso nuo reputacijos (nuo 60 iki 115 %) | Geras vardas turi turėti kainą ir tiems, kurie nesudaro sandorių |
| Kai kurio nors dalyvio reputacija žemesnė nei 50, sutartis brangsta 1,5 karto | Nepasitikėjimas virsta tikromis išlaidomis |
| Didelės rizikos projektams reikia 40, ypač didelės – 55 reputacijos taškų | Geriausios galimybės tenka patikimiems |
| Ypač didelės rizikos projektai atsiranda tik antroje pusėje, vienas maždaug 10 žaidėjų | Vienas laimingas projektas pradžioje nulemdavo pabaigą |
| Alternatyvų dydžiai kas antrą raundą apverčiami | Kad vieniems visą žaidimą nesisektų labiau nei kitiems |
| Mokėjimai kitam žaidėjui – iki 200 € per raundą | Kad draugai nesudėtų visų pinigų vienam |

## Prieš ką patikrinta

Pinigų kūrimas iš nieko, dvigubas turto skaičiavimas, draudimo išnaudojimas, per didelės misijų premijos, neveiklūs ir atsijungę žaidėjai, nelyginis skaičius, laiko pabaiga, vienalaikiai pasiūlymai, neigiami likučiai, negrąžintos skolos, vėlyvų investicijų vertė, slaptų duomenų nutekėjimas. Testai – aplanke `tests/`.
