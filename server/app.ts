import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { Server, type Socket } from 'socket.io';
import { Game } from '../shared/engine.ts';
import { GameError } from '../shared/types.ts';
import { exportCsv, playerView, projectorView, Shared, teacherView } from '../shared/view.ts';
import type { Saved, Store } from './store.ts';

const token = () => randomBytes(24).toString('base64url'); const hash = (t: string) => createHash('sha256').update(t).digest('hex');
const same = (a: string, b: string) => { const x = Buffer.from(hash(a)), y = Buffer.from(hash(b)); return timingSafeEqual(x, y); };
interface Room { game: Game; teacher: string; projector: string; players: Record<string, string>; sockets: Set<Socket>; dirty: boolean; saving: boolean; needSave: boolean; last: number; cost: number; touched: number; ver?: number; sending?: boolean; savedAt?: number; saveCost?: number; savedPhase?: string; }
type Who = { room: Room; role: 'player' | 'teacher' | 'projector'; id: string };
type Ack = (r: { ok: boolean; error?: string; data?: unknown }) => void;

/** Paprastas dažnio ribojimas: n veiksmų per langą. */
class Limiter { private m = new Map<string, { n: number; t: number }>(); constructor(private n: number, private ms: number) {} hit(k: string) { const now = Date.now(), e = this.m.get(k); if (!e || now - e.t > this.ms) { this.m.set(k, { n: 1, t: now }); if (this.m.size > 5000) for (const [a, b] of this.m) if (now - b.t > this.ms) this.m.delete(a); return true; } return ++e.n <= this.n; } }

export async function createApp(store: Store, opt: { teacherCode?: string; staticDir?: string } = {}) {
  const app = express(); app.disable('x-powered-by'); app.set('trust proxy', 1); const server = http.createServer(app); const io = new Server(server, { maxHttpBufferSize: 64_000, pingInterval: 10_000, pingTimeout: 12_000, perMessageDeflate: { threshold: 1024, zlibDeflateOptions: { level: 1 } } });
  const rooms = new Map<string, Room>(), pins = new Map<string, string>(); const who = new WeakMap<Socket, Who>();
  const add = (r: Room) => { rooms.set(r.game.s.id, r); pins.set(r.game.s.pin, r.game.s.id); };
  for (const r of await store.load()) { const g = new Game(r.state); g.active.forEach(p => { p.connected = false; }); // Perkrovus serverį laikas sustabdomas, kad klasė neprarastų raundo.
    if (g.s.endsAt && !g.s.pausedAt && g.s.phase !== 'reflection') g.s.pausedAt = Math.min(Date.now(), g.s.endsAt - 1000); add({ game: g, teacher: r.teacher, projector: r.projector, players: r.players, sockets: new Set(), dirty: false, saving: false, needSave: false, last: 0, cost: 0, touched: Date.now() }); }
  const saved = (r: Room): Saved => ({ id: r.game.s.id, pin: r.game.s.pin, teacher: r.teacher, projector: r.projector, players: r.players, state: r.game.s });
  // Ilgo žaidimo būsena didelė, todėl saugoma kas kelias sekundes, o pasikeitus etapui – iš karto. Serveris stabdomas tvarkingai išsaugo viską (close).
  const phaseOf = (r: Room) => r.game.s.phase + r.game.s.round;
  const saveDue = (r: Room, now: number) => phaseOf(r) !== r.savedPhase || now - (r.savedAt ?? 0) >= Math.min(8000, Math.max(2500, 40 * (r.saveCost ?? 0)));
  const persist = async (r: Room) => { if (r.saving || !r.needSave) return; r.saving = true; r.needSave = false; r.savedPhase = phaseOf(r); r.savedAt = Date.now(); try { const p = store.save(saved(r)); r.saveCost = Date.now() - r.savedAt; await p; } catch (e) { r.needSave = true; console.error('Nepavyko išsaugoti kambario:', (e as Error).message); } finally { r.saving = false; } };
  // Pirmą kartą siunčiama visa būsena, vėliau – tik pasikeitusios dalys. Bendrų dalių JSON apskaičiuojamas vieną kartą.
  const sent = new WeakMap<Socket, Record<string, string>>();
  // Siunčiama dalimis: tarp jų serveris spėja atsakyti į žaidėjų veiksmus. Jei būsena tuo metu pasikeičia, bendros dalys skaičiuojamos iš naujo.
  const rest = () => new Promise<void>(q => setImmediate(q));
  const send = async (r: Room) => { r.dirty = false; r.sending = true; let cost = 0, t = Date.now(), n = 0, ver = r.ver, C = new Shared(), str = new WeakMap<object, string>(); let P: Record<string, unknown> | undefined; const js = (x: unknown) => { if (x === null || typeof x !== 'object') return JSON.stringify(x) ?? 'null'; let j = str.get(x); if (j === undefined) str.set(x, j = JSON.stringify(x)); return j; };
    try { for (const s of [...r.sockets]) {
      if (++n % 4 === 0) { cost += Date.now() - t; await rest(); t = Date.now(); if (r.ver !== ver) { ver = r.ver; C = new Shared(); str = new WeakMap(); P = undefined; } }
      const w = who.get(s); if (!w || w.room !== r || !s.connected) continue; const now = Date.now(); const v = (w.role === 'player' ? playerView(r.game, w.id, now, C) : w.role === 'teacher' ? teacherView(r.game, now) : (P ??= projectorView(r.game, now))) as Record<string, unknown>; const old = sent.get(s), cur: Record<string, string> = {}, diff: Record<string, unknown> = {}; for (const k in v) { const j = js(v[k]); cur[k] = j; if (old && old[k] !== j) diff[k] = v[k]; } sent.set(s, cur); if (old) s.emit('dalis', diff); else s.emit('view', v);
    } } catch (e) { console.error('Siuntimo klaida', r.game.s.pin, e); r.dirty = true; } finally { r.sending = false; r.last = Date.now(); r.cost = cost + r.last - t; } };
  const mark = (r: Room) => { r.dirty = true; r.ver = (r.ver ?? 0) + 1; r.needSave = true; r.touched = Date.now(); };

  const loop = setInterval(() => { const now = Date.now(); for (const r of rooms.values()) { try { if (r.game.tick(now)) mark(r); } catch (e) { console.error('Laikmačio klaida', r.game.s.pin, e); } if (r.dirty && !r.sending && now - r.last >= Math.max(120, 3 * r.cost)) void send(r); } }, 100);
  const saver = setInterval(() => { const now = Date.now(); for (const r of rooms.values()) if (saveDue(r, now)) void persist(r); }, 1000);
  const cleaner = setInterval(() => { for (const [id, r] of rooms) if (Date.now() - r.touched > 6 * 3600_000 && !r.sockets.size) { rooms.delete(id); pins.delete(r.game.s.pin); void store.remove(id); } }, 600_000);

  const ipOf = (s: Socket) => { const f = s.handshake.headers['x-forwarded-for']; const l = (Array.isArray(f) ? f.join(',') : f ?? '').split(',').map(x => x.trim()).filter(Boolean); return l.at(-1) ?? s.handshake.address; };
  // Visa klasė dažniausiai jungiasi iš vieno mokyklos IP adreso, todėl ribos dosnios.
  const joinLim = new Limiter(240, 60_000), badPin = new Limiter(60, 300_000), createLim = new Limiter(12, 600_000), codeLim = new Limiter(15, 600_000);
  io.on('connection', s => {
    const act = new Limiter(60, 10_000); const attach = (w: Who) => { const o = who.get(s); if (o) o.room.sockets.delete(s); who.set(s, w); sent.delete(s); w.room.sockets.add(s); if (w.role === 'player') { const p = w.room.game.s.players[w.id]; p.connected = true; p.lastSeen = Date.now(); } mark(w.room); };
    const on = (ev: string, f: (x: any) => unknown) => s.on(ev, (x: unknown, ack: Ack) => { const re: Ack = typeof ack === 'function' ? ack : typeof x === 'function' ? (x as Ack) : () => {}; try { const data = f(x && typeof x === 'object' ? x : {}); re({ ok: true, data }); } catch (e) { if (!(e instanceof GameError)) console.error('Klaida:', ev, e); re({ ok: false, error: e instanceof GameError ? e.message : 'Įvyko klaida. Pabandyk dar kartą.' }); } });
    on('create', x => { const ip = ipOf(s); if (opt.teacherCode) { if (!codeLim.hit(ip)) throw new GameError('Per daug bandymų. Palauk kelias minutes.'); if (!same(String(x.code ?? ''), opt.teacherCode)) throw new GameError('Neteisingas mokytojo kodas.'); } if (!createLim.hit(ip)) throw new GameError('Per daug naujų kambarių. Palauk kelias minutes.'); if (rooms.size >= 200) throw new GameError('Serveris šiuo metu užimtas.');
      let pin = ''; do pin = String(randomInt(100000, 1000000)); while (pins.has(pin)); const id = token().slice(0, 12); const T = token(), P = token(); const r: Room = { game: Game.create({ id, pin, seed: randomInt(2 ** 31), now: Date.now(), settings: x.settings }), teacher: hash(T), projector: hash(P), players: {}, sockets: new Set(), dirty: false, saving: false, needSave: true, last: 0, cost: 0, touched: Date.now() }; add(r); attach({ room: r, role: 'teacher', id: 'T' }); return { teacher: T, projector: P, room: id, pin }; });
    on('peek', x => { if (!joinLim.hit(ipOf(s))) throw new GameError('Per daug bandymų. Palauk minutę.'); const r = rooms.get(pins.get(String(x.pin ?? '').replace(/\D/g, '')) ?? ''); if (!r) { if (!badPin.hit(ipOf(s))) throw new GameError('Per daug neteisingų bandymų. Palauk kelias minutes.'); throw new GameError('Žaidimas su tokiu kodu nerastas. Patikrink skaičius.'); } return { ok: true, phase: r.game.s.phase }; });
    on('join', x => { if (!joinLim.hit(ipOf(s))) throw new GameError('Per daug bandymų. Palauk minutę.'); const r = rooms.get(pins.get(String(x.pin ?? '').replace(/\D/g, '')) ?? ''); if (!r) throw new GameError('Žaidimas su tokiu kodu nerastas.'); const p = r.game.addPlayer({ alias: String(x.alias ?? ''), realName: String(x.realName ?? '') }, Date.now()); const t = token(); r.players[hash(t)] = p.id; attach({ room: r, role: 'player', id: p.id }); return { token: t, room: r.game.s.id }; });
    on('resume', x => { const r = rooms.get(String(x.room ?? '')); const h = hash(String(x.token ?? '')); if (!r) throw new GameError('Žaidimas nebegalioja.'); if (x.role === 'teacher' && h === r.teacher) { attach({ room: r, role: 'teacher', id: 'T' }); return {}; } if (x.role === 'projector' && h === r.projector) { attach({ room: r, role: 'projector', id: 'P' }); return {}; } const id = r.players[h]; if (x.role === 'player' && id && !r.game.s.players[id].removed) { attach({ room: r, role: 'player', id }); return {}; } throw new GameError('Prisijungimas nebegalioja.'); });
    on('act', x => { const w = who.get(s); if (!w || w.role === 'projector') throw new GameError('Neturi teisės atlikti šio veiksmo.'); if (!act.hit('a')) throw new GameError('Per greitai. Palauk akimirką.'); const type = String(x.type ?? ''), aid = String(x.aid ?? '').slice(0, 40); const p = x.payload && typeof x.payload === 'object' ? x.payload : {}; const g = w.room.game; if (w.role === 'player' && g.s.players[w.id].removed) throw new GameError('Mokytojas tave pašalino iš šio žaidimo.');
      const out = g.act(w.role === 'teacher' ? { kind: 'teacher' } : { kind: 'player', id: w.id }, type, p, aid, Date.now()); if (w.role === 'teacher' && type === 'remove') for (const q of w.room.sockets) { const z = who.get(q); if (z?.role === 'player' && z.id === p.id) q.emit('removed'); } mark(w.room); return out; });
    on('csv', () => { const w = who.get(s); if (w?.role !== 'teacher') throw new GameError('Neturi teisės.'); return { csv: exportCsv(w.room.game) }; });
    s.on('disconnect', () => { const w = who.get(s); if (!w) return; w.room.sockets.delete(s); if (w.role === 'player' && ![...w.room.sockets].some(q => { const z = who.get(q); return z?.role === 'player' && z.id === w.id; })) { const p = w.room.game.s.players[w.id]; if (p) p.connected = false; mark(w.room); } });
  });
  app.get('/sveikata', (_q, r) => { r.json({ ok: true, kambariai: rooms.size, saugykla: store.kind }); }); app.get('/nustatymai.json', (_q, r) => { r.json({ kodas: !!opt.teacherCode }); });
  if (opt.staticDir && fs.existsSync(opt.staticDir)) { app.use((_q, r, n) => { r.setHeader('X-Content-Type-Options', 'nosniff'); r.setHeader('Referrer-Policy', 'same-origin'); r.setHeader('X-Frame-Options', 'SAMEORIGIN'); n(); }); app.use('/assets', express.static(path.join(opt.staticDir, 'assets'), { immutable: true, maxAge: '1y' })); app.use(express.static(opt.staticDir)); }
  const close = async () => { clearInterval(loop); clearInterval(saver); clearInterval(cleaner); for (const r of rooms.values()) { while (r.saving) await new Promise(q => setTimeout(q, 20)); r.needSave = true; await persist(r); } await io.close(); };
  return { server, io, rooms, close };
}
