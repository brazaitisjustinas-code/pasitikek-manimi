export interface InfoDef { id: string; title: string; price: number; target: 'player' | 'project' | 'asset' | 'listing' | 'none'; text: string; icon: string; }
export const INFO: InfoDef[] = [
  { id: 'last1', title: 'Paskutinis sprendimas', price: 50, target: 'player', text: 'Ar žaidėjas paskutiniame sandoryje bendradarbiavo, ar išdavė.', icon: 'History' },
  { id: 'last3', title: 'Trys paskutiniai sprendimai', price: 120, target: 'player', text: 'Žaidėjo elgesys trijuose paskutiniuose sandoriuose.', icon: 'ListOrdered' },
  { id: 'value', title: 'Tikroji projekto vertė', price: 100, target: 'project', text: 'Kiek projektas iš tikrųjų uždirbs, jei visi bendradarbiaus.', icon: 'Gem' },
  { id: 'altx', title: 'Ar yra kitų pasiūlymų', price: 75, target: 'player', text: 'Kiek galiojančių pasiūlymų žaidėjas turi šiuo metu.', icon: 'Inbox' },
  { id: 'altv', title: 'Alternatyvos vertė', price: 150, target: 'player', text: 'Kiek žaidėjui siūlo jo garantuota alternatyva.', icon: 'Banknote' },
  { id: 'role', title: 'Profesinis vaidmuo', price: 100, target: 'player', text: 'Kokį vaidmenį ir gebėjimą turi žaidėjas.', icon: 'IdCard' },
  { id: 'mission', title: 'Misijos užuomina', price: 200, target: 'player', text: 'Užuomina apie slaptą žaidėjo tikslą.', icon: 'MailOpen' },
  { id: 'event', title: 'Kito raundo naujienos', price: 150, target: 'none', text: 'Koks rinkos įvykis laukia kitame raunde.', icon: 'Newspaper' },
  { id: 'uses', title: 'Likę gebėjimo panaudojimai', price: 50, target: 'player', text: 'Kiek kartų žaidėjas dar gali panaudoti savo gebėjimą.', icon: 'BatteryMedium' },
  { id: 'profit', title: 'Verslo pelningumo ataskaita', price: 120, target: 'asset', text: 'Pasirinkto veikiančio verslo pajamos visais raundais.', icon: 'ChartColumn' },
  { id: 'risk', title: 'Investicijos rizikos ataskaita', price: 100, target: 'listing', text: 'Tikrosios vidutinės rinkos investicijos pajamos ir jų svyravimas.', icon: 'Gauge' },
];
export const INFOD = Object.fromEntries(INFO.map(i => [i.id, i]));
