import { io, type Socket } from 'socket.io-client';
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { Game } from '../../shared/engine.ts';
import { DEMO_MIX, stepBots } from '../../shared/bots.ts';
import { exportCsv, playerView, projectorView, teacherView, type PlayerView, type ProjectorView, type TeacherView } from '../../shared/view.ts';
export type AnyView = PlayerView | TeacherView | ProjectorView;
export interface Conn { view: AnyView | null; status: 'jungiamasi' | 'prisijungta' | 'nutruko' | 'atmesta'; error: string; at: number; act(type: string, payload?: unknown): Promise<any>; sub(f: () => void): () => void; csv(): Promise<string>; close(): void; }
export const TIK_DEMO = import.meta.env.VITE_TIK_DEMO === '1';
let sock: Socket | null = null; const sockUrl = () => window.location.origin;
export const socket = () => (sock ??= io(sockUrl(), { transports: ['websocket', 'polling'], reconnectionDelay: 500, reconnectionDelayMax: 3000 }));
export const ask = <T = any>(ev: string, x: unknown = {}): Promise<T> => new Promise((res, rej) => { socket().timeout(8000).emit(ev, x, (e: unknown, r: { ok: boolean; error?: string; data?: T }) => { if (e) rej(new Error('Nėra ryšio su serveriu. Patikrink internetą.')); else if (!r.ok) rej(new Error(r.error)); else res(r.data as T); }); });
const aid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

class Base { view: AnyView | null = null; status: Conn['status'] = 'jungiamasi'; error = ''; at = 0; private fs = new Set<() => void>(); private n = 0; sub = (f: () => void) => { this.fs.add(f); return () => { this.fs.delete(f); }; }; emit() { this.n++; this.fs.forEach(f => f()); } snap = () => this.n; }
export class RemoteConn extends Base implements Conn {
  private s = socket(); private offs: (() => void)[] = [];
  constructor(private cred: { role: string; room: string; token: string }) { super(); const on = (e: string, f: (...a: any[]) => void) => { this.s.on(e, f); this.offs.push(() => this.s.off(e, f)); }; on('connect', () => this.resume()); on('disconnect', () => { this.status = 'nutruko'; this.emit(); }); on('removed', () => { this.status = 'atmesta'; this.error = 'Mokytojas tave pašalino iš šio žaidimo.'; this.emit(); }); on('view', v => { this.view = v; this.at = Date.now(); this.status = 'prisijungta'; this.emit(); }); on('dalis', d => { if (!this.view) return; this.view = { ...this.view, ...d }; this.at = Date.now(); this.emit(); }); if (this.s.connected) this.resume(); }
  private resume() { ask('resume', this.cred).then(() => { this.status = 'prisijungta'; this.emit(); }).catch(e => { if (/nebegalioja/.test(e.message)) { this.status = 'atmesta'; this.error = e.message; this.emit(); } }); }
  async act(type: string, payload: unknown = {}) { const id = aid(); try { return await ask('act', { type, payload, aid: id }); } catch (e) { if (/Nėra ryšio/.test((e as Error).message) && this.s.connected) return ask('act', { type, payload, aid: id }); throw e; } }
  async csv() { return (await ask('csv')).csv as string; } close() { this.offs.forEach(f => f()); }
}
/** Demonstracija: tas pats variklis, bet viskas vyksta tik šioje naršyklėje ir su serveriu nesusisiekia. */
export class DemoHub {
  game: Game; vnow = Date.now(); speed = 1; me: string; private timer = 0; private last = performance.now(); conns: DemoConn[] = []; private acc = 0; auto = false;
  constructor(n: number, mode: 'short' | 'long') { this.game = Game.create({ id: 'demo', pin: '000000', demo: true, seed: Math.floor(Math.random() * 2 ** 31), now: this.vnow, settings: { mode, tutorialSec: mode === 'short' ? 60 : 60 } }); this.me = this.game.addPlayer({ alias: 'Tu', realName: 'Demonstracija' }, this.vnow).id; for (let i = 0; i < n; i++) this.game.addPlayer({ alias: '', bot: DEMO_MIX[i % DEMO_MIX.length], realName: 'Kompiuterinis žaidėjas' }, this.vnow); this.timer = window.setInterval(() => this.loop(), 120); }
  conn(role: 'player' | 'teacher' | 'projector') { const c = new DemoConn(this, role); this.conns.push(c); c.push(); return c; }
  private loop() { const n = performance.now(); const dt = Math.min(1000, n - this.last) * this.speed; this.last = n; if (this.game.s.pausedAt) { this.vnow += dt; return; } this.vnow += dt; this.acc += dt; if (this.acc > 1200) { const k = Math.min(4, this.acc / 1200); this.acc = 0; stepBots(this.game, this.vnow, .5 * k); } this.game.tick(this.vnow); this.push(); }
  push() { this.conns.forEach(c => c.push()); } stop() { clearInterval(this.timer); }
  setAuto(v: boolean) { this.auto = v; if (v) this.game.s.players[this.me].bot = 'bendradarbis'; else delete this.game.s.players[this.me].bot; }
}
export class DemoConn extends Base implements Conn {
  constructor(private h: DemoHub, private role: 'player' | 'teacher' | 'projector') { super(); this.status = 'prisijungta'; }
  push() { const g = this.h.game, n = this.h.vnow; this.view = structuredClone(this.role === 'player' ? playerView(g, this.h.me, n) : this.role === 'teacher' ? teacherView(g, n) : projectorView(g, n)); this.at = Date.now(); this.emit(); }
  async act(type: string, payload: unknown = {}) { const r = this.h.game.act(this.role === 'teacher' ? { kind: 'teacher' } : { kind: 'player', id: this.h.me }, type, payload, aid(), this.h.vnow); this.h.push(); return r; } async csv() { return exportCsv(this.h.game); } close() { this.h.conns = this.h.conns.filter(c => c !== this); }
}
const Ctx = createContext<Conn | null>(null); export const ConnProvider = Ctx.Provider; export const useConn = () => useContext(Ctx)!;
export function useView<T extends AnyView>(): T { const c = useConn(); useSyncExternalStore(c.sub, (c as unknown as Base).snap); return c.view as T; }
export function useSubscribe(c: Conn) { useSyncExternalStore(c.sub, (c as unknown as Base).snap); }
/** Serverio laikas: paskutinis serverio laikrodžio rodmuo ir nuo jo praėjęs laikas. */
export function useNow(ms = 250) { const c = useConn(); const [, t] = useState(0); useEffect(() => { const i = setInterval(() => t(x => x + 1), ms); return () => clearInterval(i); }, [ms]); const v = c.view!; return v.pausedAt ?? v.now + (Date.now() - c.at); }
export const store = { get: (k: string) => { try { return localStorage.getItem('pm-' + k); } catch { return null; } }, set: (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem('pm-' + k); else localStorage.setItem('pm-' + k, v); } catch { /* privatus režimas */ } } };
