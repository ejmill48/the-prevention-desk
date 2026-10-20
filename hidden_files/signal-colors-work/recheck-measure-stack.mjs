// Independent FE-8 re-measurement (recheck lane, own script).
// Measures the cert-page chrome stack + H1 top at 390x844, DSF 2, headless Chromium over file://.
import { spawn } from 'node:child_process';
const CHROME = '/home/hatch/assets/artifacts/headless-shell/chrome-headless-shell';
const PORT = 9317;
const proc = spawn(CHROME, ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server',
  '--user-data-dir=/tmp/chs-recheck','--remote-debugging-port='+PORT,'--window-size=390,844','about:blank'],
  { env: { ...process.env, HOME: '/tmp' }, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitWs() { for (let i=0;i<40;i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
  const j = await r.json(); if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl; } catch {} await sleep(250); } throw new Error('no ws'); }
const ws = new WebSocket(await waitWs());
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let seq = 0; const pending = new Map(); const listeners = [];
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  else if (m.method) listeners.forEach(f => f(m)); });
function send(method, params = {}, sessionId) { return new Promise(res => { const id = ++seq; pending.set(id, res);
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); }); }
function waitEvent(method, sessionId, timeout = 20000) { return new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('timeout')), timeout);
  listeners.push(m => { if (m.method === method && m.sessionId === sessionId) { clearTimeout(t); res(m); } }); }); }
async function page(url) { const t = await send('Target.createTarget', { url: 'about:blank' });
  const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
  const sid = a.result.sessionId;
  await send('Page.enable', {}, sid); await send('Runtime.enable', {}, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 }, sid);
  const p = waitEvent('Page.loadEventFired', sid).catch(()=>{});
  await send('Page.navigate', { url }, sid); await p; await sleep(2000); return sid; }
const EXPR = `(() => { const H = sel => { const el = document.querySelector(sel); if (!el) return null;
    const r = el.getBoundingClientRect(); return Math.round(r.height); };
  const h1 = document.querySelector('h1');
  return { apppromo: H('.apppromo'), header: H('header'), tabs: H('.tabs'), certbar: H('.certbar'),
    h1Top: h1 ? Math.round(h1.getBoundingClientRect().top + window.scrollY) : null,
    h1Bottom: h1 ? Math.round(h1.getBoundingClientRect().bottom + window.scrollY) : null }; })()`;
const dirs = { AFTER: process.argv[2], BEFORE: process.argv[3] };
for (const [label, dir] of Object.entries(dirs)) {
  for (const pg of ['fi1.html','ff1.html','emt.html','cfi.html','fi2.html']) {
    const sid = await page(`file://${dir}/${pg}`);
    const r = await send('Runtime.evaluate', { expression: EXPR, returnByValue: true }, sid);
    console.log(label, pg, JSON.stringify(r.result?.result?.value));
  }
}
proc.kill(); process.exit(0);
