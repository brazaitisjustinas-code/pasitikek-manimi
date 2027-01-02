/** Apkrovos testas: 32 telefonai, mokytojo kompiuteris ir projektorius per tikrą Socket.IO ryšį. Paleidimas: npm run krova [raundai] [adresas] */
import { io, type Socket } from 'socket.io-client';
import { createApp } from '../server/app.ts';
import type { Store } from '../server/store.ts';
import type { PlayerView, TeacherView } from '../shared/view.ts';
import { defaultSettings } from '../shared/config.ts';
const ROUNDS = Number(process.argv[2] ?? 6), N = 32; let url = process.argv[3] ?? ''; const mem = new Map(); let app: Awaited<ReturnType<typeof createApp>> | null = null;
if (!url) { app = await createApp({ kind: 'atmintis', load: async () => [], save: async (s: { id: string }) => { mem.set(s.id, JSON.stringify(s)); }, remove: async (id: string) => { mem.delete(id); } } as unknown as Store); await new Promise<void>(r => app!.server.listen(0, r)); url = `http://localhost:${(app.server.address() as { port: number }).port}`; }
const lat: number[] = []; let bytes = 0, views = 0, max = 0, refused = 0, aid = 0;
const ask = (s: Socket, ev: string, x: unknown = {}) => new Promise<any>((res, rej) => { const t = performance.now(); s.timeout(8000).emit(ev, x, (e: unknown, r: any) => { lat.push(performance.now() - t); if (e) rej(new Error('Laikas baigėsi: ' + ev)); else if (!r.ok) rej(new Error(r.error)); else res(r.data); }); });
const act = (s: Socket, type: string, payload: unknown = {}) => ask(s, 'act', { type, payload, aid: 'k' + ++aid }); const soft = (p: Promise<unknown>) => p.catch(e => { if (/Laikas/.test(e.message)) throw e; refused++; });
const mk = () => io(url, { transports: ['websocket'], forceNew: true }); const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const T = mk(); let tv!: TeacherView; T.on('view', v => { tv = v; }); T.on('dalis', d => { tv = { ...tv, ...d }; }); const long = ROUNDS > 6; const st = defaultSettings(long ? 'long' : 'short'); const room = await ask(T, 'create', { code: process.env.MOKYTOJO_KODAS, settings: { ...st, rounds: ROUNDS } }); const E = mk(); let ev: any; E.on('view', v => { ev = v; }); E.on('dalis', d => { ev = { ...ev, ...d }; }); await ask(E, 'resume', { role: 'projector', room: room.room, token: room.projector });
const P: { s: Socket; v: PlayerView; token: string }[] = [];
await Promise.all(Array.from({ length: N }, async (_, i) => { const s = mk(); const o = { s, v: null as unknown as PlayerView, token: '' }; const got = (d: any) => { o.v = { ...o.v, ...d }; const b = JSON.stringify(d).length; bytes += b; views++; max = Math.max(max, b); }; s.on('view', got); s.on('dalis', got); o.token = (await ask(s, 'join', { pin: room.pin, alias: 'Žaidėjas ' + (i + 1) })).token; P.push(o); }));
await act(T, 'start'); await act(T, 'next'); await wait(300);
for (let r = 1; r <= ROUNDS; r++) {
  if (tv.phase === 'midbreak') { await act(T, 'next'); await wait(250); }
  // Visi vienu metu siūlo sandorius, tada visi vienu metu priima.
  await Promise.all(P.map(async (p, i) => { const pr = p.v.projects.find(x => x.ownerId === p.v.me.id && !x.used && x.n === 2); if (!pr || i % 2) return; const k = P[i + 1].v.me.id, me = p.v.me.id; await soft(act(p.s, 'offerCreate', { projectId: pr.id, to: [k], terms: { stakes: { [me]: pr.invest, [k]: pr.invest }, shares: { [me]: 50, [k]: 50 }, contract: false } })); if (r > 1 && p.v.listings.length) await soft(act(p.s, 'invest', { listingId: p.v.listings[i % p.v.listings.length].id })); })); await wait(300);
  await Promise.all(P.map(async p => { const o = p.v.offers.find(x => x.status === 'open' && !x.accepted.includes(p.v.me.id)); if (o) await soft(act(p.s, 'offerAccept', { offerId: o.id, version: o.version })); }));
  // Vienas telefonas dingsta ir grįžta su tuo pačiu raktu.
  const d = P[r % N]; d.s.disconnect(); await wait(150); d.s.connect(); await ask(d.s, 'resume', { role: 'player', room: room.room, token: d.token });
  await act(T, 'next'); await wait(250); if (tv.phase === 'decide') { await Promise.all(P.map(p => p.v.deals.some(x => x.status === 'active' && !x.terms.contract) ? soft(act(p.s, 'decide', { choice: Math.random() < .8 ? 'c' : 'b' })) : null)); await wait(250); } if ((tv.phase as string) === 'decide') await act(T, 'next'); await wait(250); await act(T, 'next'); await wait(250);
}
// Paskutinis vaizdas kompiuteryje gali pasirodyti kiek vėliau nei po 250 ms, todėl jo palaukiame.
for (let i = 0; i < 20 && (tv.phase as string) !== 'final'; i++) await wait(100);
lat.sort((a, b) => a - b); const q = (x: number) => lat[Math.floor(lat.length * x)].toFixed(1); const deals = tv.stats!.deals; const leak = JSON.stringify(ev).match(/"(truth|missionId|token|realName|altAccepted)"/);
console.log(`Žaidėjai: ${N}, raundai: ${ROUNDS}, fazė pabaigoje: ${tv.phase}, sandoriai: ${deals}`); console.log(`Atsakymo laikas: mediana ${q(.5)} ms, 95 % – ${q(.95)} ms, didžiausias ${lat.at(-1)!.toFixed(1)} ms (${lat.length} užklausų, atmesta pagal taisykles: ${refused})`); console.log(`Būsenos paketas telefonui: vidutiniškai ${(bytes / views / 1024).toFixed(1)} KB, didžiausias ${(max / 1024).toFixed(1)} KB (iki suspaudimo)`);
if (tv.phase !== 'final' || deals < ROUNDS * 8 || leak) { console.error('NEPAVYKO', leak); process.exitCode = 1; } [T, E, ...P.map(p => p.s)].forEach(s => s.close()); await app?.close(); process.exit();
