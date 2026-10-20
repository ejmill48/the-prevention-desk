/* The Daily Board (NGR-01) — proof harness (Gold Games W1).
   Drives the REAL static engine (files/site/dailyboard.js + generated data)
   in jsdom: clean solve, one-away signal, 4-mistake ending, resume from
   local state, archive PLUS gate, share-text shape; then proves the day
   pick is identical across the three surfaces' data for several UTC days
   and that no day-chain (streak) keys are ever written. */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products';
const siteData = fs.readFileSync(`${GOAL}/files/site/dailyboard-data.js`, 'utf8');
const engine = fs.readFileSync(`${GOAL}/files/site/dailyboard.js`, 'utf8');
const appDataSrc = fs.readFileSync(`${GOAL}/files/app/data.js`, 'utf8');
const appEngine = fs.readFileSync(`${GOAL}/files/app/dailyboard.js`, 'utf8');
const webTs = fs.readFileSync(`${GOAL}/webapp/lib/dailyboard-data.ts`, 'utf8');
const webLaw = fs.readFileSync(`${GOAL}/webapp/lib/dailyboard.ts`, 'utf8');

let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; console.log('  PASS', name); } else { fail++; console.log('  FAIL', name); } };

async function makeDom({ tier = 'tier-member', seed = null, engineSrc = engine, dataSrc = siteData, dataGlobal = 'DAILYBOARD' } = {}) {
  const html = `<!DOCTYPE html><html><head></head><body class="${tier}"><main><div id="db-root"></div></main>
<script>${dataSrc}</script><script>${engineSrc}</script></body></html>`;
  const dom = new JSDOM(html, {
    url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(window) {
      window.__share = null;
      Object.defineProperty(window.navigator, 'clipboard', { value: { writeText: (t) => { window.__share = t; return Promise.resolve(); } }, configurable: true });
      if (seed) for (const [k, v] of Object.entries(seed)) window.localStorage.setItem(k, v);
    },
  });
  await new Promise((r) => setTimeout(r, 60));
  return dom;
}
const $ = (dom, sel) => dom.window.document.querySelector(sel);
const $$ = (dom, sel) => [...dom.window.document.querySelectorAll(sel)];
function clickTile(dom, item) {
  const b = $$(dom, '.db-tile').find((x) => x.getAttribute('data-item') === item);
  if (!b) throw new Error('tile not found: ' + item);
  b.click();
}
function submitGroup(dom, items) { items.forEach((it) => clickTile(dom, it)); $(dom, '#db-submit').click(); }

async function main() {
  // ---------- data equality across the three surfaces ----------
  console.log('== cross-surface data & day-pick ==');
  const siteObj = new Function(siteData + '; return DAILYBOARD;')();
  const dbmJson = appDataSrc.split('/*PD-KEYED-BEGIN:DBM*/')[1].split('/*PD-KEYED-END:DBM*/')[0].replace(/^\s*const DBM = /, '').replace(/;\s*$/, '');
  const appObj = JSON.parse(dbmJson);
  const webObj = JSON.parse(webTs.split('export const DAILYBOARD_DATA: DailyBoardData = ')[1].replace(/;\s*$/, ''));
  ok(JSON.stringify(siteObj) === JSON.stringify(appObj), 'site data == app DBM span data (byte-equal JSON)');
  ok(JSON.stringify(siteObj) === JSON.stringify(webObj), 'site data == webapp dailyboard-data.ts (byte-equal JSON)');
  ok(webLaw.includes('DB_EPOCH = DAILYBOARD_DATA.epoch') && webLaw.includes('DB_STEP = DAILYBOARD_DATA.step'), 'webapp day law reads the same epoch/step constants');
  const pick = (data, cert, day) => { const c = data.certs[cert]; const n = c.boards.length; return c.boards[(((day - data.epoch) * data.step) % n + n) % n]; };
  let picksMatch = true, cycles = new Set();
  for (const day of [20746, 20747, 20750, 20755, 20760, 20800, 21000]) {
    for (const cert of siteObj.order) {
      const a = JSON.stringify(pick(siteObj, cert, day));
      if (a !== JSON.stringify(pick(appObj, cert, day)) || a !== JSON.stringify(pick(webObj, cert, day))) picksMatch = false;
    }
  }
  for (let d = 0; d < 10; d++) cycles.add(JSON.stringify(pick(siteObj, 'emt', siteObj.epoch + d).groups.map((g) => g.t)));
  ok(picksMatch, 'day pick identical on all three surfaces for 7 sampled UTC days x 6 certs');
  ok(cycles.size === 10, 'rotation cycles all 10 boards before repeating (step coprime with 10)');

  // ---------- clean solve (static engine) ----------
  console.log('== clean solve ==');
  {
    const dom = await makeDom();
    const D = dom.window.eval('DAILYBOARD');
    const today = Math.floor(Date.now() / 86400000);
    const board = pick(D, 'ff1', today);
    ok($$(dom, '.db-tile').length === 16, 'today board renders 16 tiles');
    board.groups.forEach((g) => submitGroup(dom, g.items));
    ok($$(dom, '.db-locked').length === 4, 'all 4 groups locked after clean solve');
    ok($$(dom, '.db-rule').length === 4, 'all 4 rules printed');
    const marks = JSON.parse(dom.window.localStorage.getItem('pd_gold_w1_db_marks') || '{}');
    ok(marks[`ff1_d${today}`] === 'solved', 'archive mark = solved');
    $(dom, '#db-share').click();
    await new Promise((r) => setTimeout(r, 20));
    const share = dom.window.__share || '';
    ok(share.includes('Firefighter I') && share.includes(new Date(today * 86400000).toISOString().slice(0, 10)), 'share carries cert + date');
    ok(!/score|time|\d{1,2}:\d{2}|\d+\s*\/\s*\d+/.test(share.toLowerCase().replace(new Date(today * 86400000).toISOString().slice(0, 10), '')), 'share has NO score and NO time text');
    ok((share.match(/🟩|🟦|🟨|🟪/g) || []).length === 16, 'share grid is 16 solve-order squares');
    const keys = Object.keys(dom.window.localStorage);
    ok(keys.every((k) => k.startsWith('pd_gold_w1_')), 'only pd_gold_w1_ keys written');
    ok(!keys.some((k) => /streak/i.test(k)), 'no streak keys written');
    dom.window.close();
  }

  // ---------- one-away + 4-mistake ending ----------
  console.log('== one-away & mistake budget ==');
  {
    const dom = await makeDom();
    const D = dom.window.eval('DAILYBOARD');
    const today = Math.floor(Date.now() / 86400000);
    const board = pick(D, 'emt', today);
    // switch to EMT cert
    $$(dom, '[data-cert]').find((b) => b.getAttribute('data-cert') === 'emt').click();
    const g0 = board.groups[0].items, g1 = board.groups[1].items;
    submitGroup(dom, [g0[0], g0[1], g0[2], g1[0]]);
    ok(($(dom, '.db-msg') || {}).textContent?.includes('One away'), 'one-away signal fires on a 3-of-4 submission');
    // three more wrong submissions = 4 mistakes total -> board ends, all rules print
    $(dom, '#db-submit').click(); $(dom, '#db-submit').click(); $(dom, '#db-submit').click();
    ok($$(dom, '.db-locked').length === 4, 'after 4 mistakes all 4 groups print (locks + missed reveals)');
    ok($$(dom, '.db-rule').length === 4, 'after 4 mistakes all 4 rules print');
    const marks = JSON.parse(dom.window.localStorage.getItem('pd_gold_w1_db_marks') || '{}');
    ok(marks[`emt_d${today}`] === 'attempted', 'archive mark = attempted (not solved)');
    dom.window.close();
  }

  // ---------- resume ----------
  console.log('== resumable state ==');
  {
    const dom1 = await makeDom();
    const D = dom1.window.eval('DAILYBOARD');
    const today = Math.floor(Date.now() / 86400000);
    const board = pick(D, 'fi1', today);
    $$(dom1, '[data-cert]').find((b) => b.getAttribute('data-cert') === 'fi1').click();
    submitGroup(dom1, board.groups[0].items);
    const seed = {}; for (let i = 0; i < dom1.window.localStorage.length; i++) { const k = dom1.window.localStorage.key(i); seed[k] = dom1.window.localStorage.getItem(k); }
    dom1.window.close();
    const dom2 = await makeDom({ seed });
    $$(dom2, '[data-cert]').find((b) => b.getAttribute('data-cert') === 'fi1').click();
    ok($$(dom2, '.db-locked').length === 1, 'reloaded board resumes with the solved group locked');
    ok($$(dom2, '.db-tile').length === 12, 'resumed board shows only the 12 unsolved tiles');
    dom2.window.close();
  }

  // ---------- starter + archive gate ----------
  console.log('== starter & archive ==');
  {
    const dom = await makeDom();
    $$(dom, '[data-view]').find((b) => b.getAttribute('data-view') === 'starter').click();
    ok($$(dom, '.db-tile').length === 8, 'starter board renders 8 tiles');
    $$(dom, '[data-view]').find((b) => b.getAttribute('data-view') === 'archive').click();
    ok(dom.window.document.body.textContent.includes('PLUS'), 'archive is PLUS-gated for a member-tier body');
    ok($$(dom, '.db-archday').length === 0, 'no archive day buttons leak to non-PLUS');
    dom.window.close();
    const domP = await makeDom({ tier: 'tier-member tier-plus' });
    $$(domP, '[data-view]').find((b) => b.getAttribute('data-view') === 'archive').click();
    const days = $$(domP, '.db-archday');
    ok(days.length >= 1, 'PLUS body sees archive days from the epoch forward');
    days[days.length - 1].click(); // epoch day
    ok($$(domP, '.db-tile').length === 16, 'archive board is playable (16 tiles)');
    domP.window.close();
  }

  // ---------- app engine parity (same file, DBM global) ----------
  console.log('== app engine ==');
  {
    ok(engine === appEngine, 'app dailyboard.js is byte-identical to the static engine');
    const dom = await makeDom({ engineSrc: appEngine, dataSrc: 'const DBM = ' + dbmJson + ';', dataGlobal: 'DBM' });
    ok($$(dom, '.db-tile').length === 16, 'app engine mounts on DBM data and renders 16 tiles');
    dom.window.close();
  }

  // ---------- no timer / no streak machinery in sources ----------
  console.log('== source fences ==');
  const fences = [
    ['static engine', engine], ['app engine', appEngine],
  ];
  for (const [name, src] of fences) {
    ok(!/setInterval|setTimeout|countdown/i.test(src), `${name}: no timer code`);
    ok(!/streak/i.test(src), `${name}: no streak token anywhere (keys or machinery)`);
    ok(!/pd_qotd/.test(src), `${name}: never touches QOTD keys`);
  }
  const tsx = fs.readFileSync(`${GOAL}/webapp/components/DailyBoardGame.tsx`, 'utf8');
  ok(!/setInterval|countdown/i.test(tsx) && !/pd_qotd_streak|QOTD_STREAK|advanceStreak/.test(tsx), 'webapp component: no timer code, no QOTD streak machinery');

  console.log(`\nHARNESS: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error('HARNESS ERROR', e); process.exit(2); });
