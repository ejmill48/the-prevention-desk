// Signal Colors Build — first-viewport verification at 390x844 (packet-way headless CDP).
// Measures the geometry the brief names: brand bar, 4 track buttons, H1, Station line, CTAs vs the 844px fold.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const CHROME = '/home/hatch/assets/artifacts/headless-shell/chrome-headless-shell';
const PORT = 9271;
const OUT = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/hidden_files/signal-colors-work';
const proc = spawn(CHROME, ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server',
  '--user-data-dir=/tmp/chs-signal','--remote-debugging-port='+PORT,'--window-size=390,844','about:blank'],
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
async function newPage() { const t = await send('Target.createTarget', { url: 'about:blank' });
  const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
  const sid = a.result.sessionId;
  await send('Page.enable', {}, sid); await send('Runtime.enable', {}, sid);
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 }, sid);
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sid);
  return sid; }
async function nav(sid, url, settle = 2600) { const p = waitEvent('Page.loadEventFired', sid).catch(()=>{});
  await send('Page.navigate', { url }, sid); await p; await sleep(settle); }
async function ev(sid, expr) { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }, sid);
  if (r.result?.exceptionDetails) throw new Error('EVAL: ' + (r.result.exceptionDetails.exception?.description || '')); return r.result?.result?.value; }
async function shot(sid, name) { const r = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64')); console.log('shot', name); }

const MEASURE = `(() => {
  const R = el => el ? (() => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; })() : null;
  const btns = [...document.querySelectorAll('.trackbtn')].map(b => ({ label: b.querySelector('b')?.textContent, ...R(b) }));
  const station = document.querySelector('.station-line');
  const ctas = [...document.querySelectorAll('.hero a.cta, .hero a.gbtn, .hero .btnrow a, .hero a.abtn')].map(a => ({ label: a.textContent.trim().slice(0,28), ...R(a) }));
  return {
    header: R(document.querySelector('header')),
    trackButtons: btns,
    h1: R(document.querySelector('h1')),
    stationLine: R(station),
    heroCtas: ctas,
    fold: 844,
    h1Text: document.querySelector('h1')?.textContent.trim().slice(0,60)
  };
})()`;

const V = 'file:///home/hatch/workspace/tmp-build/views';
for (const [name, url] of [
  ['site-home', `${V}/visitor/index.html`],
  ['app-home', `${V}/app/index.html`],
]) {
  try {
    const sid = await newPage();
    await nav(sid, url);
    const m = await ev(sid, MEASURE);
    console.log(name, JSON.stringify(m, null, 1));
    await shot(sid, `${name}-first-viewport`);
  } catch (e) { console.log(name, 'FAILED', String(e).slice(0, 200)); }
}
// webapp via loopback next start (port set by caller env PD_WEBAPP_URL)
if (process.env.PD_WEBAPP_URL) {
  try {
    const sid = await newPage();
    await nav(sid, process.env.PD_WEBAPP_URL, 3500);
    const m = await ev(sid, MEASURE);
    console.log('webapp-home', JSON.stringify(m, null, 1));
    await shot(sid, 'webapp-home-first-viewport');
  } catch (e) { console.log('webapp-home FAILED', String(e).slice(0, 200)); }
}
proc.kill();
process.exit(0);
