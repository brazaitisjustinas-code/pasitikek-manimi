# Žaidimo būsenos modelis

Tipai: `shared/types.ts`. Vienas kambarys – vienas `GameState` objektas.

```
prisijungimas → bandomasis sandoris → [ derybos → slapti sprendimai → rezultatai ] × N → pabaiga → aptarimas
                                                       ↑ 90 min. režime po 6 raundo – tarpinis aptarimas
```

| Dalis | Turinys | Kas mato |
|---|---|---|
| `players` | vardas, avataras, vaidmuo, misija, reputacija, statistika | viešai – vardas, avataras, reputacija; vaidmuo – tik atskleistas; likusi dalis – tik savininkas ir mokytojas (-a) |
| `projects` | sąlygos ir slapta tiesa (`truth`: ar pavyks, tikrasis pelnas) | sąlygas – savininkas ir pakviesti; `truth` nesiunčiama niekam |
| `offers`, `sides` | projektų pasiūlymai; paskolos, dalys, dokumentai, kainos derybos | tik dalyviai |
| `deals` | pasirašyti sandoriai, slapti pasirinkimai, baigtis | pasirinkimai – tik po atskleidimo |
| `assets`, `loans`, `auctions` | verslai, paskolos, aukcionai | verslo pavadinimas ir savininkai – vieši; uždaro aukciono statymai – slapti |
| `bal`, `ledger` | likučiai ir visos operacijos | savo – žaidėjas, visas – mokytojas (-a) |
| `docs` | nupirkti patvirtinti dokumentai | tik turėtojas |
| `schedule` | būsimi rinkos įvykiai | tik mokytojas (-a) |
| `tips` | projektoriaus patarimų eilė | projektorius ir mokytojas (-a) |

Sandorio pasiūlymas: `open → signed | rejected | expired | cancelled`. Kiekvienas priešinis pasiūlymas padidina versiją, todėl neįmanoma pasirašyti sąlygų, kurios ką tik pasikeitė.

Atsitiktinumas gaunamas iš vienos sėklos (`rng`), todėl simuliacijos ir testai pakartojami.
