# Pasitikėk manimi

**Kiek kainuoja tavo pažadas?** Realaus laiko derybų ir verslo strategijos žaidimas 7–8 klasėms. Žaidžia 6–32 mokiniai savo telefonais, mokytojas (-a) valdo iš kompiuterio, projektoriuje visą laiką rodomi patarimai. Pamoka trunka 45 arba 90 minučių.

| Kas | Kur |
|---|---|
| Demonstracija vienam žmogui | GitHub Pages svetainė arba `#/demo` savo serveryje |
| Tikras žaidimas klasei | reikia paleisto serverio – žr. [DIEGIMAS.md](DIEGIMAS.md) |

## Greitas paleidimas savo kompiuteryje

Reikia [Node.js 22](https://nodejs.org) arba naujesnės versijos.

```bash
npm install
npm run build
npm start          # http://localhost:3000
```

Kuriant: `npm run dev`, tada atidaryti http://localhost:5173.

## Komandos

| Komanda | Paskirtis |
|---|---|
| `npm test` | 49 automatiniai testai: ekonomika, pilni žaidimai su 6, 7, 15, 24, 25 ir 32 žaidėjais abiem trukmėmis, serveris |
| `npm run typecheck` | tipų patikra |
| `npm run sim -- 60 18 short` | strategijų balanso simuliacija |
| `npm run krova -- 12` | apkrovos testas: 32 telefonai, mokytojas ir projektorius |
| `npm run build:pages` | tik demonstracija statinei svetainei (`dist-pages`) |

## Dokumentai

- [Žaidimo specifikacija](docs/SPECIFIKACIJA.md)
- [Techninė architektūra](docs/ARCHITEKTURA.md)
- [Žaidimo būsenos modelis](docs/BUSENA.md)
- [Finansinių skaičiavimų specifikacija](docs/FINANSAI.md)
- [Dizaino sistema](docs/DIZAINAS.md)
- [Balansavimas ir jo pakeitimai](docs/BALANSAS.md)
- [Atlikti darbai, likę darbai, žinomos problemos](TASK_PROGRESS.md)
- [Diegimas](DIEGIMAS.md)
