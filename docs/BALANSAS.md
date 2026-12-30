# Balansavimas

Simuliacijos paleidžiamos tuo pačiu varikliu kaip ir tikras žaidimas: `npm run sim -- <žaidimų> <žaidėjų> <short|long|abu> <sėkla>`. Kiekvieno žaidimo pabaigoje patikrinama, ar visas operacijų žurnalas subalansuotas ir ar nė vienas likutis neneigiamas.

## Galutinis rezultatas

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
