export interface InfoDef { id: string; title: string; price: number; target: 'player' | 'project' | 'asset' | 'listing' | 'none'; text: string; icon: string; }
export const INFO: InfoDef[] = [
  { id: 'last1', title: 'Paskutinis sprendimas', price: 50, target: 'player', text: 'Ar žaidėjas paskutiniame sandoryje laikėsi žodžio.', icon: 'History' },
  { id: 'last3', title: 'Trys paskutiniai sprendimai', price: 120, target: 'player', text: 'Ar žaidėjas laikėsi žodžio trijuose paskutiniuose sandoriuose.', icon: 'ListOrdered' },
  { id: 'value', title: 'Tikras projekto pelnas', price: 100, target: 'project', text: 'Kiek projektas iš tikrųjų uždirbs, jei visi laikysis žodžio.', icon: 'Gem' },
  { id: 'altx', title: 'Ar yra kitų pasiūlymų', price: 75, target: 'player', text: 'Kiek pasiūlymų žaidėjas turi dabar.', icon: 'Inbox' },
  { id: 'altv', title: 'Atsarginis pasiūlymas', price: 150, target: 'player', text: 'Kiek žaidėjas gautų, jei su niekuo nesusitartų.', icon: 'Banknote' },
  { id: 'role', title: 'Vaidmuo', price: 100, target: 'player', text: 'Koks yra žaidėjo vaidmuo ir ką jis moka.', icon: 'IdCard' },
  { id: 'mission', title: 'Misijos užuomina', price: 200, target: 'player', text: 'Užuomina, ko žaidėjas slapta siekia.', icon: 'MailOpen' },
  { id: 'event', title: 'Kito raundo naujienos', price: 150, target: 'none', text: 'Kas mieste pasikeis kitą raundą.', icon: 'Newspaper' },
  { id: 'uses', title: 'Likę gebėjimo kartai', price: 50, target: 'player', text: 'Kiek kartų žaidėjas dar gali panaudoti gebėjimą.', icon: 'BatteryMedium' },
  { id: 'profit', title: 'Kiek uždirbo verslas', price: 120, target: 'asset', text: 'Pasirinkto verslo pajamos kiekvieną raundą.', icon: 'ChartColumn' },
  { id: 'risk', title: 'Investicijos patikra', price: 100, target: 'listing', text: 'Kiek investicija iš tikrųjų uždirbs ir kaip pajamos gali keistis.', icon: 'Gauge' },
];
export const INFOD = Object.fromEntries(INFO.map(i => [i.id, i]));
