# Dizaino sistema

**Idėja:** 16 bitų Vilnius prie upės vakare. Mokinys mato savo kabinetą palėpėje, kavinę, kurioje derasi, ir miestą, kuris auga kartu su klase. Visur kartojasi kepykla su riestainiu, šiltas langas ir upė.

| Spalva | Kodas | Paskirtis |
|---|---|---|
| Nakties mėlyna | `#07142F` | fonas |
| Skydelio mėlyna | `#142C54` | paviršiai |
| Kontūro mėlyna | `#628AC9` | rėmeliai |
| Kreminė | `#FFF3D2` | tekstas |
| Auksinė | `#FFD15C` | svarbūs skaičiai, pasirinkta kortelė |
| Žalia | `#61EFA0` | pagrindinis veiksmas (tamsus tekstas), pelnas |
| Raudona | `#FF807C` | nuostolis, visada su minuso ženklu |

**Šriftai:** „Vilnius 16“ (`client/src/sriftas/vilnius16.woff`) tik logotipui ir trumpoms antraštėms. Jis padarytas iš „Fira Sans Bold“ kontūrų skriptu `irankiai/sriftas.py`, todėl turi visas lietuviškas raides ir €. Licencija OFL. Visas kitas tekstas „Fira Sans“, telefone ne mažesnis kaip 16 px, antraeilės pastabos 14 px. Šriftai įkelti į svetainę.

**Piešiniai:** `client/src/pix/`. Scenos iškirptos iš Justino pavyzdžių skriptu `irankiai/grafika.py <pavyzdžių aplankas> client/src/pix`, be mygtukų, sumų ir veidų. Viskas, kas keičiasi, piešiama atskirai: veikėjai, kompiuterio ekranas, iškabos, monetos, pašto vokas. Savo piešinys `s-energy.png` ir `s-factory.png`, taip pat gamykla ir vėjo jėgainės mieste.

**Veikėjai:** `veikejas.ts` piešia pikselių veikėją iš 16 dalių. Tas pats veikėjas matomas portrete, kabinete ir kavinėje. 32 paruošti veidai. Išvaizda žaidimo neveikia.

**Rėmeliai ir mygtukai:** devynių dalių pikselių paveikslėliai `r-*.png`, klasės `.fr`, `.btn`, `.chip` faile `stilius.css`. Varpos puošia tik logotipą ir mokytojo antraštę.

**Judesys:** šviesa iškabose, pajamų moneta, laivas, dūmai. Gerbiamas sistemos nustatymas „mažiau judesio“, jį galima įjungti ir žaidime.

**Prieinamumas:** spalva niekada nėra vienintelis ženklas. Mokytojo skyde būseną rodo ir piktograma. Mygtukai ne mažesni kaip 44 px.

**Projektorius:** apie 70 % ekrano užima miestas, šalia patarimas arba balsavimas. Laikas matomas visada. Vardų balsavime nėra.
