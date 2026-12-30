# Finansinių skaičiavimų specifikacija

Visus skaičius skaičiuoja tik serveris (`shared/engine.ts`). Sumos – sveikieji eurai. Dalijant suma padalijama taip, kad nė vienas euras nedingtų ir neatsirastų (didžiausių liekanų metodas).

## Dvejybinis įrašas

Kiekviena operacija – įrašų rinkinys, kurio suma lygi 0. Sąskaitos: `c:<žaidėjas>` – laisvi pinigai, `r:<žaidėjas>` – rezervuoti, `w:<pavadinimas>` – pasaulis (projektai, pajamos, sutartys, draudimas, bankas). Žaidėjo sąskaita negali tapti neigiama; tokia operacija atmetama visa, ir būsena lieka nepakitusi.

## Vienkartinis sandoris

S – visų investicijų suma, P – tikrasis projekto pelnas. Rodomas **pelnas** visada atskirtas nuo **grąžintos investicijos**.

| Atvejis | Grynasis rezultatas |
|---|---|
| Visi bendradarbiauja, projektas pavyko | P × pelno dalis |
| Visi bendradarbiauja, projektas nepavyko | nuostolis pagal investicijų dydį |
| Dalis išduoda | nukentėjusieji praranda investiciją; išdavikai po lygiai dalijasi P ir nukentėjusiųjų investicijas |
| Išduoda visi | kiekvienas praranda pusę savo investicijos, pelnas nesukuriamas |

Pavyzdys: du žaidėjai investuoja po 200 €, bendras pelnas 400 €. Bendradarbiaujant +200 ir +200, vienam išdavus +600 ir −200, abiem išdavus −100 ir −100. Trijų žaidėjų pavyzdžiai patikrinti teste „trijų žaidėjų pavyzdžiai iš užduoties“.

P = skelbiamas pelnas × tikrasis koeficientas × rinkos įvykiai × derybų su užsakovu stilius × pakartotinės partnerystės premija.

| Rizika | Investicija vienam | Nesėkmės tikimybė | Nuostolis nesėkmės atveju | Tikrasis pelnas | Reputacija |
|---|---|---|---|---|---|
| Maža | ~100 € | 0 % | – | 90–110 % | 0 |
| Vidutinė | ~200 € | 10 % | 50 % | 80–120 % | 0 |
| Didelė | ~400 € | 25 % | 75 % | 70–130 % | 40 |
| Ypač didelė | ~800 € | 42 % | 100 % | 60–130 % | 55 |

## Apsauga

- **Oficiali sutartis**: 10 % skelbiamo pelno, bent 20 €; ×1,5, jei kurio nors dalyvio reputacija mažesnė nei 50. Pelnas padalijamas automatiškai, slapto sprendimo nėra, reputacija nekinta. Nuo rinkos nesėkmės neapsaugo.
- **Draudimas**: 15 % investicijos, dengia 75 % verslo nesėkmės nuostolio. Išdavystės nedengia. Mažos rizikos ir nuolatinių verslų projektams nesiūlomas.
- **Užstatas**: išdavus atitenka nukentėjusiems, kitaip grąžinamas. Išdavus visiems – prarandamas.
- **Garantas**: rezervuoja sumą ir sumoka ją nukentėjusiems, jei jo globotinis išduoda.

## Investicijos

- **Terminuota**: pajamos per raundą × terminas. Vertė = kaina × likusių įmokų dalis × 0,9; pasibaigus terminui 0 €. „Kavos automatai“: 600 € → 4 × 250 €, grynasis pelnas 400 €.
- **Nuolatinė ir kintama**: vertė = kaina × (0,7 − 0,05 už kiekvieną išmoką, ne mažiau 0,45) × rinkos indeksas × verslo kokybė.
- **Alternatyvi** (menas, akcijos): vertė = kaina × 0,95 × indeksas, kuris kinta kas raundą.
- Parduodant bankui gaunama 85 % vertės (alternatyvių – 80 %). Todėl nupirkus ir iškart pardavus visada prarandama.
- Atsipirkimas = ⌈kaina ÷ pajamos per raundą⌉. ROI = (gauta + dabartinė vertė − kaina) ÷ kaina.
- Pajamos išmokamos raundo pradžioje, pradedant kitu raundu po įsigijimo.

## Paskolos

Bankas: iki 500 € dviem raundams, 10 % palūkanų. Tarp žaidėjų: 0–50 % palūkanų, su įkeistu turtu arba be jo. Grąžinama automatiškai termino raundo pradžioje. Nepakankant pinigų: reputacija −10, įkeistas turtas atitenka skolintojui.

## Galutinis rezultatas

**Grynoji vertė** = laisvi pinigai + grąžinti rezervai + verslų vertė (pagal turimą dalį) + negrąžintos suteiktos paskolos − skolos + misijos premija.

Reputacija į pinigus nekeičiama. Jau išmokėtos verslo pajamos yra pinigų dalis, o verslas vertinamas tik pagal likutinę vertę, todėl niekas neskaičiuojama du kartus.

## Klasės rodikliai

- **Perimta išduodant** – pinigai, kurie tik pakeitė savininką.
- **Nesukurta dėl išdavysčių** – vertė, kurios nebegavo niekas (skirtumas nuo to, kas būtų visiems bendradarbiaujant tame pačiame sandoryje).
