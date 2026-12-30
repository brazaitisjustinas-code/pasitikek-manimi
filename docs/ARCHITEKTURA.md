# Techninė architektūra

```
telefonai (iki 32) ─┐
mokytojo kompiuteris ┼─ Socket.IO ─ server/app.ts ─ shared/engine.ts (vienintelis tiesos šaltinis)
projektorius ───────┘                    │
                                         └─ server/store.ts → PostgreSQL arba JSON failai
demonstracija naršyklėje ─ client/src/net.ts (DemoHub) ─ tas pats shared/engine.ts
```

| Aplankas | Paskirtis |
|---|---|
| `shared/` | variklis, turinys, rodiniai (kas kam siunčiama), kompiuteriniai žaidėjai |
| `server/` | „Express“ ir „Socket.IO“, kambariai, teisės, saugykla |
| `client/` | „React 19“, „Tailwind 4“, „Framer Motion“, „Lucide“ |
| `sim/`, `tests/` | balanso simuliacijos, apkrovos testas, automatiniai testai |

## Sprendimai

- **Vienas variklis visur.** Serveris, demonstracija, testai ir simuliacijos naudoja tą patį kodą.
- **Atominiai veiksmai.** `Game.act` prieš veiksmą išsaugo būseną. Bet kuriai taisyklei neleidus, viskas atkuriama.
- **Pakartoti paspaudimai.** Kiekvienas veiksmas turi unikalų numerį; tas pats numeris antrą kartą neatliekamas.
- **Rodiniai pagal vaidmenį.** `shared/view.ts` kiekvienam gavėjui sudaro atskirą rodinį. Slapti duomenys į svetimą telefoną net neišsiunčiami.
- **Siunčiami tik pokyčiai.** Prisijungus siunčiama visa būsena, vėliau tik pasikeitusios dalys. Dažnis prisitaiko prie serverio greičio.
- **Laikas.** Etapo pabaigos laiką nustato serveris; naršyklė tik rodo skirtumą nuo serverio laikrodžio.
- **Raktai.** Mokytojas (-a), projektorius ir kiekvienas mokinys gauna atskirą atsitiktinį 192 bitų raktą. Serveryje laikomos tik jų SHA-256 santraukos. Projektorius neturi teisės atlikti jokio veiksmo.
- **Ryšio nutrūkimas.** Telefonas prisijungia iš naujo tuo pačiu raktu. Perkrovus serverį, žaidimas atkuriamas pristabdytas.
- **Dažnio ribos.** Ribojami prisijungimai, neteisingi kodai, kambarių kūrimas ir veiksmai. Ribos dosnios, nes visa klasė dažniausiai jungiasi iš vieno IP adreso.
- **Asmens duomenys.** Tikras vardas neprivalomas ir matomas tik mokytojui (-ai). Kambariai ištrinami ne vėliau kaip po 12 valandų nuo paskutinio pakeitimo.

## Ribos

Vienas serverio procesas. Kelių egzempliorių palaikymui reikėtų „Socket.IO“ adapterio ir kambarių paskirstymo.

## Apkrova

`npm run krova -- 12`: 32 telefonai, mokytojas ir projektorius, 12 raundų, visi veiksmai vienu metu, kiekviename raunde vienas telefonas atsijungia. Kūrimo aplinkoje 95 % atsakymų gauti greičiau nei per 0,25 s. Silpname nemokamame serveryje nebandyta.

## Sparta silpname serveryje

- Prieš veiksmą kopijuojama tik kintanti būsenos dalis: žurnalas ir praėjusių raundų objektai nekeičiami, todėl neklonuojami (`snapshot` faile `shared/engine.ts`, tai tikrina testas).
- Vaizdai siunčiami dalimis, kad serveris tuo metu spėtų atsakyti žaidėjams.
- Būsena saugoma kas 2,5–8 s ir iš karto pasikeitus etapui. Tvarkingai stabdomas serveris išsaugo viską, o staiga nutrūkęs gali prarasti paskutines sekundes.
