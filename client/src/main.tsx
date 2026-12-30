import { StrictMode, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import './stilius.css';
import { ConnProvider, DemoHub, RemoteConn, store, useSubscribe, useView, type Conn } from './net.ts';
import type { PlayerView } from '../../shared/view.ts';
import { Student, Wait } from './mokinys.tsx';
import { openProjector, Teacher } from './mokytojas.tsx';
import { Projector } from './ekranas.tsx';
import { Create, DemoSetup, go, Join, Landing } from './pradzia.tsx';
import { Icon } from './ui.tsx';
const cred = (k: string) => { try { return JSON.parse(store.get(k) ?? 'null') as { role: string; room: string; token: string } | null; } catch { return null; } };
const parse = () => { const [p, q] = location.hash.slice(1).split('?'); return { p: p || '/', q: new URLSearchParams(q ?? '') }; };
if (store.get('ramu') === '1') document.documentElement.classList.add('ramu');

function Remote({ k, exit, children }: { k: string; exit: () => void; children: React.ReactNode }) {
  const [c, setC] = useState<RemoteConn | null>(null); useEffect(() => { const x = cred(k); if (!x) { exit(); return; } const r = new RemoteConn(x); setC(r); return () => r.close(); }, [k]); return c ? <Ready c={c} exit={exit}>{children}</Ready> : <Wait />;
}
function Ready({ c, exit, children }: { c: Conn; exit: () => void; children: React.ReactNode }) { useSubscribe(c); if (c.status === 'atmesta') return <div className="min-h-dvh wood grid place-items-center p-5"><div className="paper sheet p-6 max-w-md text-center"><p className="text-lg">{c.error}</p><button className="btn btn-gold mt-5" onClick={exit}>Grįžti į pradžią</button></div></div>; return c.view ? <ConnProvider value={c}>{children}</ConnProvider> : <Wait />; }

const VIEWS = [['player', 'Mokinys', 'Smartphone'], ['teacher', 'Mokytojas', 'Presentation'], ['projector', 'Projektorius', 'MonitorPlay']] as const;
function Demo() {
  const [h, setH] = useState<DemoHub | null>(null); const [r, setR] = useState<'player' | 'teacher' | 'projector'>('player'); const [c, setC] = useState<Conn | null>(null); const [sp, setSp] = useState(1), [au, setAu] = useState(false); const ref = useRef<DemoHub | null>(null);
  useEffect(() => () => ref.current?.stop(), []); useEffect(() => { if (!h) return; const x = h.conn(r); setC(x); return () => x.close(); }, [h, r]); if (!h || !c) return <DemoSetup start={(n, m) => { const x = new DemoHub(n, m); ref.current = x; (window as unknown as { __demo: DemoHub }).__demo = x; setH(x); }} />;
  return <div className="flex flex-col h-dvh"><div className="flex-1 min-h-0 overflow-auto relative" style={{ transform: 'translateZ(0)', ['--h' as string]: '100%' }}><div className={r === 'teacher' ? '' : 'h-full overflow-auto'}><ConnProvider value={c}><DemoBody r={r} c={c} projector={() => setR('projector')} /></ConnProvider></div></div><DemoBar h={h} c={c} r={r} setR={setR} sp={sp} setSp={n => { h.speed = n; setSp(n); }} au={au} setAu={b => { h.setAuto(b); setAu(b); }} /></div>;
}
function DemoBody({ r, c, projector }: { r: string; c: Conn; projector: () => void }) { useSubscribe(c); const k = c.view?.kind; if (k !== r) return <Wait t="Keičiamas vaizdas…" />; return r === 'player' ? <Student /> : r === 'teacher' ? <Teacher projector={projector} /> : <Projector />; }
function DemoBar({ h, c, r, setR, sp, setSp, au, setAu }: { h: DemoHub; c: Conn; r: string; setR: (r: any) => void; sp: number; setSp: (n: number) => void; au: boolean; setAu: (b: boolean) => void }) {
  useSubscribe(c); const s = h.game.s; const nx = () => { try { h.game.act({ kind: 'teacher' }, s.phase === 'lobby' ? 'start' : 'next', {}, Math.random().toString(36), h.vnow); h.push(); } catch { /* fazė jau pasikeitė */ } };
  return <div className="bg-[#0A131F] text-paper border-t-2 border-gold px-2 sm:px-3 py-1.5 flex items-center gap-1.5 scroll-x noscroll shrink-0 text-sm" role="toolbar" aria-label="Demonstracijos valdymas"><button className="min-h-10 px-2 shrink-0" aria-label="Baigti demonstraciją" onClick={() => { go('/'); }}><Icon n="X" /></button>{VIEWS.map(([k, l, ic]) => <button key={k} onClick={() => setR(k)} aria-pressed={r === k} aria-label={l} className={`flex items-center gap-1.5 min-h-10 px-2.5 rounded-sm font-semibold whitespace-nowrap ${r === k ? 'bg-gold text-[#17202B]' : 'bg-paper/10'}`}><Icon n={ic} /><span className="hidden sm:inline">{l}</span></button>)}<button onClick={() => { const l = [1, 5, 20]; setSp(l[(l.indexOf(sp) + 1) % 3]); }} className="min-h-10 px-2.5 rounded-sm bg-paper/10 font-semibold whitespace-nowrap ml-auto" aria-label={`Laiko greitis ${sp} kartai`}><span className="flex items-center gap-1"><Icon n="FastForward" className="size-4" />{sp}×</span></button><button onClick={() => setAu(!au)} aria-pressed={au} aria-label="Žaisk už mane" className={`min-h-10 px-2.5 rounded-sm font-semibold whitespace-nowrap ${au ? 'bg-gold text-[#17202B]' : 'bg-paper/10'}`}><span className="sm:hidden">Autom.</span><span className="hidden sm:inline">Žaisk už mane</span></button><button onClick={nx} disabled={s.phase === 'reflection'} aria-label={s.phase === 'lobby' ? 'Pradėti' : 'Kitas etapas'} className="min-h-10 px-2.5 rounded-sm bg-paper/10 font-semibold whitespace-nowrap disabled:opacity-40 flex items-center gap-1"><Icon n="SkipForward" className="size-4" />{s.phase === 'lobby' ? 'Pradėti' : <>Kitas<span className="hidden sm:inline"> etapas</span></>}</button></div>;
}
function App() {
  const [x, setX] = useState(parse); const [, re] = useState(0); useEffect(() => { const f = () => { setX(parse()); scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); const { p, q } = x;
  if (p === '/ekranas' && q.get('z')) { store.set('ekranas', JSON.stringify({ role: 'projector', room: q.get('k'), token: q.get('z') })); history.replaceState(null, '', '#/ekranas'); }
  if (p === '/demo') return <Demo />; if (p === '/ekranas') return <Remote k="ekranas" exit={() => { store.set('ekranas', null); go('/'); }}><Projector /></Remote>;
  if (p === '/mokytojas') { const out = () => { if (!confirm('Palikti šį žaidimą? Į jo valdymo skydą grįžti nebegalėsi.')) return; store.set('mokytojas', null); re(n => n + 1); }; return cred('mokytojas') ? <Remote k="mokytojas" exit={() => { store.set('mokytojas', null); re(n => n + 1); }}><Teacher leave={out} projector={() => { const e = cred('ekranas'); if (e) openProjector(e.room, e.token); }} /></Remote> : <Create done={() => re(n => n + 1)} />; }
  if (p === '/zaidimas' || (p === '/zaisti' && cred('zaidejas') && !q.get('naujas'))) return <PlayerRoute pin={q.get('kodas') ?? ''} re={() => re(n => n + 1)} />;
  if (p === '/zaisti') return <Join pin={(q.get('kodas') ?? '').replace(/\D/g, '')} joined={() => go('/zaidimas')} />; return <Landing />;
}
/** Jei telefone liko ankstesnio žaidimo raktas, o QR kodas veda į kitą kambarį – jungiamasi prie naujo. */
function PlayerRoute({ pin, re }: { pin: string; re: () => void }) { const old = store.get('kodas'); if (pin && old && pin !== old) { store.set('zaidejas', null); store.set('kodas', null); setTimeout(re); return <Wait />; } return <Remote k="zaidejas" exit={() => { store.set('zaidejas', null); store.set('kodas', null); go('/zaisti' + (pin ? '?kodas=' + pin : '')); re(); }}><SavePin /><Student /></Remote>; }
function SavePin() { const v = useView<PlayerView>(); useEffect(() => { if (v) store.set('kodas', v.pin); }, [v?.pin]); return null; }
const quiet = document.documentElement.classList.contains('ramu');
createRoot(document.getElementById('root')!).render(<StrictMode><MotionConfig reducedMotion={quiet ? 'always' : 'user'}><App /></MotionConfig></StrictMode>);
