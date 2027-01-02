# Dizaino sistema

**Kryptis:** „Finklasė“ ir pikselių menas. Ekrane yra vienas klausimas, viena vieta, vieno žmogaus replika ir vienas popierinis čekis. Visa kita vieta lieka žalia.

| Paskirtis | Spalva | Kintamasis (`client/src/stilius.css`) |
|---|---|---|
| Fonas | `#12493D` | `--ground` |
| Antraštės ir tekstas | `#FFFFFF` | `--ink` |
| Pagalbinis tekstas | `#CFE3DA` | `--dim` |
| Pagrindinis veiksmas | `#FF5A80`, tekstas `#2B0310` | `--pink`, `.btn-pink` |
| Čekis | `#FFFAF0`, tekstas `#1C1B22` | `.cekis`, `.popierius` |
| Fokusas ir svarbus skaičius | `#FFDC80` | `--accent` |

Čekyje tie patys kintamieji įgauna tamsias reikšmes, todėl komponentams atskirų spalvų nereikia. Nenaudojame gradientų, šešėlių, neoninių rėmelių, pikselinių šriftų ir puošybinių ženkliukų.

**Logotipas:** tikro „Finklasės“ logotipo failo saugykloje nėra, todėl `Logo` (`ui.tsx`) rašo pavadinimą tekstu. Gavus failą pakanka pakeisti šį vieną komponentą.

**Šriftas:** „Recursive“ iš paketo `@fontsource-variable/recursive`, įkeltas į patį žaidimą. Licencija SIL OFL 1.1 (`node_modules/@fontsource-variable/recursive/LICENSE`, kopija `docs/RECURSIVE-OFL.txt`). Antraštės 850 storio ir MONO 0, čekis MONO 1 ir vienodo pločio skaitmenys. Atsarginiai šriftai `system-ui` ir `ui-monospace`.

**Čekis** (`Cekis`, `Eil`): derybų metu tai pasiūlymo juodraštis, po sandorio atsiskaitymas. Dalis „Jau aišku“ atskirta nuo „Gali būti“. Ta pati forma naudojama klasės rezultatams ir mokytojo suvestinei.

**Išdėstymas** (`Sandoris` faile `derybos.tsx`, `.sandoris`): nuo 900 px pločio kairėje klausimas, vieta ir replika, dešinėje čekis. Telefone seka yra klausimas, vieta, replika, sumos, veiksmas. Žemame ekrane pirmiausia mažėja vieta.

**Pikseliai:** viskas nupiešta kodu, paveikslėlių failų nėra.
- `pikseliai.ts`: dešimt vietų 144 × 54 tinklelyje ir miesto gatvė iš aštuonių pastatų.
- `veikejas.ts`: 32 × 32 avatarai. Odos atspalvis, šukuosena, akys ir apranga keičiami atskirai ir žaidimo neveikia.
- `scenos.tsx`: `Pikseliai` didina piešinį tik sveikais kartais. Jei ekrane lieka vietos, piešiama platesnė gatvė, o ne tempiamas vaizdas.
- Tekstas ir sumos visada yra DOM, drobėje jų nėra.

**Būsenos:** uždarytos langinės reiškia, kad verslo dar nėra. Įkūrus verslą jos atsidaro ir lieka atidarytos kituose raunduose. Gavus kepyklos pajamų, savininkas trumpai mato paduodamą kepaliuką. Tą patį pasako tekstas.

**Projektorius:** miesto gatvė, laikmatis, užduotis, kiek žaidėjų ieško partnerio, ir vienas patarimas, naujiena arba klausimas. Per raundą rodomi iki keturių patarimų. Sumų pagal rajoną projektorius negauna. Jei sudaryti mažiau nei trys sandoriai arba verslų turi mažiau nei trys žmonės, neskelbiama ir bendra suma, nes ji parodytų konkretaus žmogaus uždarbį.

**Judesys ir prieinamumas:** gerbiamas `prefers-reduced-motion` ir žaidimo nustatymas „mažiau judesio“. Mygtukai bent 44 px, tekstas 16 px, trumpos pastabos 14 px. Fokusas visada matomas.
