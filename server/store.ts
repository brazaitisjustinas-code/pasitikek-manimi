import fs from 'node:fs/promises';
import path from 'node:path';
import type { GameState } from '../shared/types.ts';
export interface Saved { id: string; pin: string; teacher: string; projector: string; players: Record<string, string>; state: GameState; }
export interface Store { load(): Promise<Saved[]>; save(r: Saved): Promise<void>; remove(id: string): Promise<void>; kind: string; }
const KEEP_MS = 12 * 3600_000;

/** Vietinei plėtrai: po vieną JSON failą kambariui, rašoma atomiškai (laikinas failas → pervadinimas). */
class FileStore implements Store {
  kind = 'failai'; constructor(private dir: string) {}
  async load() { await fs.mkdir(this.dir, { recursive: true }); const out: Saved[] = []; for (const f of await fs.readdir(this.dir)) { if (!f.endsWith('.json')) continue; try { const r = JSON.parse(await fs.readFile(path.join(this.dir, f), 'utf8')) as Saved; if (Date.now() - r.state.createdAt < KEEP_MS) out.push(r); else await fs.rm(path.join(this.dir, f)); } catch (e) { console.error('Nepavyko nuskaityti', f, e); } } return out; }
  async save(r: Saved) { const f = path.join(this.dir, r.id + '.json'); await fs.writeFile(f + '.tmp', JSON.stringify(r)); await fs.rename(f + '.tmp', f); }
  async remove(id: string) { await fs.rm(path.join(this.dir, id + '.json'), { force: true }); }
}
class PgStore implements Store {
  kind = 'PostgreSQL'; private pool!: import('pg').Pool; constructor(private url: string) {}
  async init() { const pg = (await import('pg')).default; this.pool = new pg.Pool({ connectionString: this.url, max: 4 }); this.pool.on('error', e => console.error('Duomenų bazės ryšys:', e.message)); await this.pool.query(`CREATE TABLE IF NOT EXISTS pm_kambariai (id text PRIMARY KEY, pin text NOT NULL, duomenys jsonb NOT NULL, atnaujinta timestamptz NOT NULL DEFAULT now())`); return this; }
  async load() { await this.pool.query(`DELETE FROM pm_kambariai WHERE atnaujinta < now() - interval '12 hours'`); return (await this.pool.query('SELECT duomenys FROM pm_kambariai')).rows.map(r => r.duomenys as Saved); }
  async save(r: Saved) { await this.pool.query(`INSERT INTO pm_kambariai (id, pin, duomenys, atnaujinta) VALUES ($1,$2,$3,now()) ON CONFLICT (id) DO UPDATE SET duomenys = EXCLUDED.duomenys, atnaujinta = now()`, [r.id, r.pin, JSON.stringify(r)]); }
  async remove(id: string) { await this.pool.query('DELETE FROM pm_kambariai WHERE id = $1', [id]); }
}
export async function openStore(): Promise<Store> { return process.env.DATABASE_URL ? new PgStore(process.env.DATABASE_URL).init() : new FileStore(process.env.DUOMENU_APLANKAS ?? 'data'); }
