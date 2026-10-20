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
await p; await sleep(2500);
const r = await send('Runtime.evaluate', { expression: `(() => { const tb = document.querySelector('.trackbar'); const tr = document.querySelector('.tracks');
  const btn = document.querySelector('.trackbtn'); const main = document.querySelector('main');
  return { tbRect: tb?.getBoundingClientRect().toJSON(), trRect: tr?.getBoundingClientRect().toJSON(),
    trCols: tr ? getComputedStyle(tr).gridTemplateColumns : null, trDisplay: tr ? getComputedStyle(tr).display : null,
    btnRect: btn?.getBoundingClientRect().toJSON(), mainRect: main?.getBoundingClientRect().toJSON(),
    docScrollW: document.documentElement.scrollWidth, h1Color: getComputedStyle(document.querySelector('.hero h1')).color,
    heroH1Rules: (() => { const out=[]; for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) { if (r.selectorText && r.selectorText.includes('hero') && r.selectorText.includes('h1')) out.push(r.selectorText + ' :: ' + (r.style.color||'')); } } catch(e){} } return out; })() }; })()`, returnByValue: true }, sid);
console.log(JSON.stringify(r.result?.result?.value, null, 1));
proc.kill(); process.exit(0);
