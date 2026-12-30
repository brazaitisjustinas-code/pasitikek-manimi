# Antroji versija: auditas ir planas

Parengta 2026-12-30 pagal antrosios versijos užduotį. Įgyvendinimo būsena žymima [TASK_PROGRESS.md](../TASK_PROGRESS.md).

## Kas lieka

Serveris, kambariai, prisijungimas iš naujo, saugyklos, dvejybinis įrašas, atominiai veiksmai ir visi sprendimai serveryje. Viena logika (`shared/engine.ts`) naudojama serveryje, demonstracijoje, testuose ir simuliacijose.

## Ką radau

| Sritis | Problema | Priežastis kode |
| --- | --- | --- |
| Tekstai | Terminai prieš patirtį, daug reklaminių frazių | `shared/content/*`, tekstai komponentuose |
| Derybos | 82 % lygių dalių, beveik nėra priešinių pasiūlymų | `defaultTerms` siūlo po lygiai, abiejų pusių ištekliai vienodi |
| Rezultatai | „Planuota 600 €, gauta 548 €“ be paaiškinimo | `Deal.result` turi visus daugiklius, bet jie nerodomi |
| Gebėjimai | Informatoriaus kartas nurašomas prieš pasirinkimą | `ability()` tik padidina `freeInfo` |
| Privatumas | Žurnalisto naujiena viešai įvardija sulaužiusiuosius žodį | `ability()`, `zurnalistas` |
| Mokytojas | Kūrimo lange matomi visi nustatymai, skyde visos skiltys vienodai svarbios | `SettingsForm`, `Teacher` |
| Projektorius | Tik tekstas ir skaičiai | `ekranas.tsx` |
| Laukimas | Pasirašius nebėra ką veikti | `todo()` |
| Aptarimas | Klausimas ir atsakymas rodomi kartu | `ReflectP` |

## Sprendimai

1. **Derybų situacijos.** Projektas gauna situaciją (`Project.sc`) iš dešimties rūšių. Ji nustato skirtingus pradinius įnašus, pirmą siūlomą padalijimą, slaptą informaciją abiem pusėms ir taisyklę, kuri tikrai veikia skaičiavimą. Situacijos dalijamos iš sumaišytos kaladės, todėl pasiskirsto tolygiai.
2. **Išankstinis mokėjimas** (`Terms.pay`). Vienas partneris kitam sumoka pasirašydamas. To užtenka trims situacijoms: skirtingiems prioritetams, garantuotam atlygiui ir verslo pardavimui.
3. **Ryškūs, bet ne viską lemiantys skirtumai.** Pirmas raundas lieka paprastas (po lygiai). Nuo antro raundo pradinis pasiūlymas dažniausiai nelygus, o lygybė pasirenkama sąmoningai.
4. **Paaiškinimai tik iš variklio duomenų.** Rezultato eilutės skaičiuojamos iš tų pačių daugiklių, kuriais apskaičiuotas pelnas.
5. **Gyvi klausimai klasei** (`GameState.live`): apklausa, spėjimas, derybų užduotis. Balsai serveryje, kitiems siunčiamos tik sumos.
6. **Miestas** piešiamas SVG izometrijoje iš suvestinių pagal rajonus. Projektorius negauna, kam kuris pastatas priklauso.
7. **Paros laikas mieste** priklauso tik nuo raundo numerio, ne nuo raundų skaičiaus. Taip vaizdas neišduoda, kuris raundas paskutinis.

## Eilė

1. Tekstai ir paprastumas. 2. Derybos ir balansas. 3. Mokytojo vedlys ir skydas. 4. Projektorius. 5. Mokinio vaizdai. 6. Asmeninis įvertinimas ir aptarimas. 7. Testai ir taisymai.

Į tikrą serverį ir į `main` niekas nekeliama be Justino leidimo.
