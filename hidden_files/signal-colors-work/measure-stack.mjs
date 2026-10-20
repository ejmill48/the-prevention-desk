// FE-8 stack measurement: apppromo/header/tabs/certbar -> H1 top, at 390x844.
import { spawn } from 'node:child_process';
const CHROME = '/home/hatch/assets/artifacts/headless-shell/chrome-headless-shell';
const PORT = 9275;
const proc = spawn(CHROME, ['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--no-proxy-server',
  '--user-data-dir=/tmp/chs-stack','--remote-debugging-port='+PORT,'--window-size=390,844','about:blank'],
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
  await send('Page.navigate', { url }, sid); await p; await sleep(2200); return sid; }
const EXPR = `(() => { const R = el => el ? (() => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + window.scrollY), h: Math.round(r.height) }; })() : null;
  const words = h1 => { const sec = h1?.closest('section'); if (!sec) return null;
    const clone = sec.cloneNode(false); return null; };
  const h1 = document.querySelector('h1');
  // words before H1 inside its section's preceding siblings within the section: count text nodes before h1 in section
  let wb = null;
  if (h1) { const sec = h1.closest('section'); if (sec) { let txt = ''; const walker = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) { if (n.parentElement === h1 || h1.contains(n)) break; txt += n.textContent + ' '; } wb = txt.trim().split(/\\s+/).filter(Boolean).length; } }
  return { apppromo: R(document.querySelector('.apppromo')), header: R(document.querySelector('header')),
    tabs: R(document.querySelector('.tabs')), certbar: R(document.querySelector('.certbar')),
    h1Top: h1 ? Math.round(h1.getBoundingClientRect().top + window.scrollY) : null,
    wordsBeforeH1: wb, h1: h1?.textContent.trim().slice(0, 50) }; })()`;
const V = 'file:///home/hatch/workspace/tmp-build/views/visitor';
for (const pg of ['fi1.html','ff1.html','emt.html','cfi.html','fi2.html']) {
  const sid = await page(`${V}/${pg}`);
  const r = await send('Runtime.evaluate', { expression: EXPR, returnByValue: true }, sid);
  console.log(pg, JSON.stringify(r.result?.result?.value));
}
proc.kill(); process.exit(0);
