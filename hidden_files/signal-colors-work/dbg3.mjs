import { spawn } from 'node:child_process';
const CHROME = '/home/hatch/assets/artifacts/headless-shell/chrome-headless-shell';
const PORT = 9273;
const proc = spawn(CHROME, ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server',
  '--user-data-dir=/tmp/chs-dbg','--remote-debugging-port='+PORT,'--window-size=390,844','about:blank'],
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
const t = await send('Target.createTarget', { url: 'about:blank' });
const a = await send('Target.attachToTarget', { targetId: t.result.targetId, flatten: true });
const sid = a.result.sessionId;
await send('Page.enable', {}, sid); await send('Runtime.enable', {}, sid);
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 }, sid);
const p = waitEvent('Page.loadEventFired', sid).catch(()=>{});
await send('Page.navigate', { url: 'http://127.0.0.1:3107/' }, sid);
await p; await sleep(4500);
const r = await send('Runtime.evaluate', { expression: `(() => { const q = s => document.querySelector(s);
  const info = el => el ? { rect: el.getBoundingClientRect().toJSON(), display: getComputedStyle(el).display,
    flexDir: getComputedStyle(el).flexDirection, flexWrap: getComputedStyle(el).flexWrap,
    color: getComputedStyle(el).color, bg: getComputedStyle(el).backgroundColor } : null;
  return { cssLoaded: [...document.styleSheets].length, bodyFont: getComputedStyle(document.body).fontFamily, innerW: window.innerWidth, header: info(q('header')), tabs: info(q('.tabs')), certbar: info(q('.certbar')),
    certLink: info(q('.certbar a')), tabLink: info(q('.tabs .tab')), ribbon: info(q('.dev-ribbon')),
    headerRow: info(q('.header-row')), brandName: info(q('.brand-name')) }; })()`, returnByValue: true }, sid);
console.log(JSON.stringify(r.result?.result?.value, null, 1));
proc.kill(); process.exit(0);

const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }, sid);
import('node:fs').then(fs => fs.writeFileSync('webapp-debug.png', Buffer.from(shot.result.data, 'base64')));
