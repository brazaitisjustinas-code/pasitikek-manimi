# Diegimas

GitHub Pages gali rodyti tik statinius puslapius, todėl ten veikia **tik demonstracija**. Kad klasė žaistų kartu, serveris turi veikti nuolat. Paprasčiausias kelias – „Render“.

## 1. Serveris „Render“ platformoje

1. Susikurk paskyrą https://render.com (galima prisijungti su GitHub).
2. Atidaryk https://render.com/deploy?repo=https://github.com/brazaitisjustinas-code/pasitikek-manimi
3. Laukelyje `MOKYTOJO_KODAS` įrašyk savo kodą. Be jo žaidimo kambarį galėtų sukurti bet kas.
4. Laukelį `DATABASE_URL` gali palikti tuščią (žr. toliau). Spausk **Deploy** ir palauk kelias minutes.
5. Gausi adresą `https://….onrender.com`. Jame spausk „Esu mokytojas (-a)“.

**Ką žinoti apie nemokamą planą.** Kai niekas nežaidžia, serveris po maždaug 15 minučių užmiega ir pabunda per maždaug minutę, todėl svetainę atidaryk prieš pamoką. Nemokamo plano procesorius silpnas. 2026-12-30 jame sužaistas visas 6 raundų žaidimas su 32 imituotais telefonais, įskaitant serverio perkrovimą žaidimo metu. 90 minučių žaidimas šiame plane dar nebandytas.

### Ar reikia duomenų bazės?

Žaidimas veikia ir be jos: būsena laikoma serverio atmintyje ir diske. Tačiau jei „Render“ perkrautų serverį pamokos viduryje, žaidimas dingtų. Su „PostgreSQL“ jis atsikuria ir laukia pristabdytas, kol mokytojas (-a) paspaus „Tęsti“. Tinka, pavyzdžiui, nemokama https://neon.tech bazė: jos adresą (`postgresql://…`) įrašyk į `DATABASE_URL`. Lentelę žaidimas susikurs pats.

## 2. Demonstracija „GitHub Pages“

Saugyklos **Settings → Pages → Source** pasirink **GitHub Actions**. Kiekvieną kartą atnaujinus `main` šaką, demonstracija paskelbiama iš naujo.

## 3. Kiti serveriai

```bash
docker build -t pasitikek-manimi .
docker run -p 3000:3000 -e MOKYTOJO_KODAS=... -v pm:/duomenys pasitikek-manimi
```

| Kintamasis | Reikšmė |
|---|---|
| `PORT` | prievadas (3000) |
| `MOKYTOJO_KODAS` | kodas, kurio reikia kuriant kambarį |
| `DATABASE_URL` | „PostgreSQL“ adresas; jei tuščias, naudojami failai |
| `DUOMENU_APLANKAS` | failų aplankas, kai nėra duomenų bazės (`data`) |

Turi veikti tik **vienas** serverio egzempliorius: kambariai laikomi jo atmintyje. Jei priekyje yra tarpinis serveris, jis turi praleisti „WebSocket“ ryšį.

## 4. Pamokos eiga

1. Atidaryk svetainę ir spausk „Esu mokytojas (-a)“. Pasirink trukmę, sukurk kambarį.
2. Spausk „Atidaryti projektoriaus langą“ ir perkelk jį į projektorių. Jame nėra jokių valdymo mygtukų.
3. Mokiniai nuskaito QR kodą arba įveda 6 skaitmenis. Paskyrų nereikia.
4. Spausk „Pradėti žaidimą“. Toliau etapai keičiasi patys, o tu gali pristabdyti, pratęsti ar paskubinti.
5. Jei kas nors neranda partnerio, spausk „Sudaryti grupes“.
6. Pabaigoje spausk „Atsisiųsti rezultatus“ (CSV failas atsidaro „Excel“).

Jei telefonas užgęsta ar dingsta ryšys, pakanka vėl atidaryti tą patį puslapį.
