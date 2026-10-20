/* The Why Round (Gold W3, G4 / NGR-04) — proof harness.
   Drives the REAL engines in jsdom:
   - the shared PDWhyRound engine on the real set pages (site + app):
     answer -> shot -> chain exact = full-match readout; one swap =
     transposition readout naming the pair; a distractor in the chain =
     broken readout with the authored order; runner-up tile wrong =
     the correct fail reason shown; the full 12-item set completes.
   - the real generated emt.html sample: an item WITHOUT why-data plays
     pick -> mark -> reveal with zero why UI (byte-equivalent behavior);
     with a stem-keyed why entry injected (the v1 sidecar pack carries
     no covered items — this proves the in-flow wiring on the real page),
     the why step lands after the shot and before the reveal.
   - the real app demo.html diagnostic: pick -> mark -> reveal, zero
     why UI (sidecar items carry no why-data in v1).
   - the generator ship gate: the real generator validates green; a
     mutated bank (2 fail tiles / 2-tile chain / runner-up = the key)
     fails closed.
   - webapp source gates: the why step exists only behind the client
     (sample) gate + a whyData prop; the server finish path and the
     grade route are untouched.
   Fence: no /calibrat/i, no percentages, no aggregates in any W3
   user-facing string; tiles >= 42px targets. */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products';
const read = (p) => fs.readFileSync(`${GOAL}/${p}`, 'utf8');

let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; console.log('  PASS', name); } else { fail++; console.log('  FAIL', name); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stubDom(win) {
  win.Element.prototype.scrollIntoView = function () {};
}

function inlineScripts(html, base, names) {
  for (const src of names) {
    html = html.replace(`<script src="${src}"></script>`, () => `<script>${read(`${base}/${src}`)}</script>`);
  }
  return html;
}

/* ----- set-driver helpers (shared by the site + app set pages) ----- */
function poolBtn(doc, text) {
  return [...doc.querySelectorAll('[data-tile]')].find((b) => !b.disabled && b.textContent === text);
}
function placeChain(doc, entry, mode) {
  const seq = entry.chain.slice();
  if (mode === 'swap') { const t = seq[0]; seq[0] = seq[1]; seq[1] = t; }
  if (mode === 'broken') seq.splice(1, 0, entry.distractors[0]), seq.length = entry.chain.length;
  for (const t of seq) {
    const b = poolBtn(doc, t);
    if (!b) throw new Error('pool tile not found: ' + t);
    b.click();
  }
  doc.getElementById('wr-check').click();
}
function pickFail(doc, entry, wantCorrect) {
  const target = wantCorrect ? entry.fails.find((f) => f.ok).t : entry.fails.find((f) => !f.ok).t;
  const b = [...doc.querySelectorAll('[data-fail]')].find((x) => x.textContent === target);
  if (!b) throw new Error('fail tile not found');
  b.click();
}
function playSetItem(win, doc, entry, mode, failCorrect) {
  const item = entry.item;
  [...doc.querySelectorAll('[data-pick]')][item.answerIndex].click();
  [...doc.querySelectorAll('[data-shot]')][0].click(); // Sure
  placeChain(doc, entry, mode);
  pickFail(doc, entry, failCorrect);
  return doc.getElementById('wr-set-flow').textContent;
}

async function setPage(htmlPath, base, label) {
  console.log(`== Why Rounds set (${label}) ==`);
  let html = read(htmlPath);
  html = inlineScripts(html, base, base.includes('app')
    ? ['data.js', 'whyround.js'] : ['whyround-data.js', 'whyround.js']);
  const dom = new JSDOM(html, { url: 'https://localhost/why-rounds.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
  const w = dom.window, d = w.document;
  await sleep(60);
  if (typeof w.PDWhyRound === 'undefined') w.eval(read(`${base}/whyround.js`));
  if (base.includes('app') && typeof w.WHYROUND === 'undefined') w.eval(read('files/app/data.js'));
  const WR = w.eval('WHYROUND');
  w.PDWhyRound.mountSet(d.getElementById('wr-root'));
  const entry0 = WR.items[WR.order[0]];
  const e0 = { ...entry0, item: entry0.item };
  // Scenario 1: exact chain + correct fail tile = full match readout.
  let fb = playSetItem(w, d, e0, 'exact', true);
  ok(fb.includes('Correct.') && fb.includes('matched the full causal order'), `${label}: exact chain reads as a full match`);
  ok(fb.includes('Runner-up:') && fb.includes('you had it'), `${label}: runner-up tile right is stated as a fact`);
  ok(fb.includes('You said:') && fb.includes('Sure'), `${label}: the set echoes the shot as a raw fact`);
  d.getElementById('wr-set-next').click();
  // Scenario 2: one transposition = the readout names the swapped pair.
  const e1 = WR.items[WR.order[1]];
  fb = playSetItem(w, d, { ...e1, item: e1.item }, 'swap', true);
  ok(fb.includes('one swap') && fb.includes(e1.chain[0]) && fb.includes(e1.chain[1]),
    `${label}: one transposition names the swapped link pair`);
  d.getElementById('wr-set-next').click();
  // Scenario 3: a distractor in the chain = broken, authored order shown;
  // a wrong runner-up tile = the correct fail reason shown.
  const e2 = WR.items[WR.order[2]];
  fb = playSetItem(w, d, { ...e2, item: e2.item }, 'broken', false);
  ok(fb.includes('the chain runs:') && fb.includes(e2.chain.join(' → ')), `${label}: broken chain shows the authored order`);
  const cf = e2.fails.find((f) => f.ok).t;
  ok(fb.includes('fails because') && fb.includes(cf), `${label}: wrong runner-up tile still shows the correct fail reason`);
  ok(!/%/.test(fb) && !/calibrat/i.test(fb), `${label}: readout carries no percentage, no calibration language`);
  d.getElementById('wr-set-next').click();
  // Play out the remaining 9 items correctly; the set must complete.
  for (let i = 3; i < WR.order.length; i++) {
    const e = WR.items[WR.order[i]];
    playSetItem(w, d, { ...e, item: e.item }, 'exact', true);
    d.getElementById('wr-set-next').click();
  }
  const end = d.getElementById('wr-root').textContent;
  ok(end.includes('That’s the set') && end.includes('12 Why Rounds'), `${label}: the 12-item set runs complete`);
  ok(!/\d+\s*\/\s*12|percent|score:/i.test(end), `${label}: the end screen prints no score, no aggregate`);
  return WR;
}

/* ---------------- generator ship gate ---------------- */
{
  console.log('== ship gate ==');
  const py = `
import importlib.util, sys
spec = importlib.util.spec_from_file_location('gwr', '/home/hatch/workspace/tmp-build/gen_whyround.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bank = m.load_bank()
assert m.validate(bank) == [], 'real content must validate green'
import copy
bad = copy.deepcopy(m.ITEMS)
bad['emt-013']['fails'] = bad['emt-013']['fails'][:2]
m.ITEMS = bad
assert m.validate(bank), 'a 2-fail-tile item must fail the gate'
bad2 = copy.deepcopy(m.ITEMS); m.ITEMS = bad2
bad2['emt-066']['chain'] = bad2['emt-066']['chain'][:2]
assert m.validate(bank), 'a 2-tile chain must fail the gate'
bad3 = copy.deepcopy(bad2); m.ITEMS = bad3
bad3['emt-025']['runnerUp'] = bank['emt-025']['answerIndex']
assert m.validate(bank), 'runner-up = the key must fail the gate'
bad4 = copy.deepcopy(bad3); m.ITEMS = bad4
bad4['emt-003']['fails'][1]['ok'] = True
assert m.validate(bank), 'two correct fail tiles must fail the gate'
print('gate-ok')
`;
  const out = execFileSync('python3', ['-c', py], { encoding: 'utf8' });
  ok(out.includes('gate-ok'), 'generator gate: green on the real bank, fail-closed on 4 mutations');
}

/* ---------------- the two set pages ---------------- */
const WR = await setPage('files/site/why-rounds.html', 'files/site', 'site');
await setPage('files/app/why-rounds.html', 'files/app', 'app');
ok(WR.order.length === 12 && WR.order.includes('emt-013') && WR.order.includes('emt-066'),
  'coverage: exactly 12 items, the two nitro chains among them');

/* ---------------- site cert sample (real emt.html) ---------------- */
{
  console.log('== site sample flow (emt.html, real page) ==');
  let html = inlineScripts(read('files/site/emt.html'), 'files/site',
    ['retention.js', 'missdeck.js', 'whyround-data.js', 'whyround.js']);
  // (A) No why entry for the sidecar items: zero why UI, reveal on the mark.
  const dom = new JSDOM(html, { url: 'https://localhost/emt.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
  const w = dom.window, d = w.document;
  await sleep(60);
  const Q = w.eval('spemtQ');
  d.querySelector('#spemtbody .gbtn').click(); // Start
  let opts = [...d.querySelectorAll('#spemtbody .optbtn')];
  opts[Q[0].answerIndex].click();
  [...d.querySelectorAll('#spemtshot .shotbtn')][0].click(); // Sure
  const fbA = d.getElementById('spemtfb');
  ok(fbA.textContent.includes('Correct.') && !fbA.querySelector('.wr-box') && !fbA.textContent.includes('Why Round'),
    'site sample: an item without why-data reveals on the mark with zero why UI');
  // (B) Wiring proof: key a why entry to Q1's stem (the v1 sidecar pack
  // carries no covered items; the set pages carry the real coverage).
  const dom2 = new JSDOM(html, { url: 'https://localhost/emt.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
  const w2 = dom2.window, d2 = w2.document;
  await sleep(60);
  const stem0 = w2.eval('spemtQ[0].stem');
  const key = stem0.toLowerCase().replace(/\s+/g, ' ').trim();
  w2.eval(`WHYROUND.byStem[${JSON.stringify(key)}] = 'emt-013'`);
  const Q2 = w2.eval('spemtQ');
  d2.querySelector('#spemtbody .gbtn').click();
  opts = [...d2.querySelectorAll('#spemtbody .optbtn')];
  opts[Q2[0].answerIndex].click();
  [...d2.querySelectorAll('#spemtshot .shotbtn')][0].click(); // Sure -> why step, NOT the reveal
  const fbB = d2.getElementById('spemtfb');
  ok(!!fbB.querySelector('.wr-box') && !fbB.textContent.includes('Correct.'),
    'site sample: with why-data, the why step lands after the shot and BEFORE the reveal');
  const entry = w2.eval("WHYROUND.items['emt-013']");
  placeChain(d2, entry, 'exact');
  pickFail(d2, entry, true);
  const fbB2 = d2.getElementById('spemtfb');
  ok(fbB2.textContent.includes('Correct.') && fbB2.textContent.includes('matched the full causal order'),
    'site sample: the reveal lands after the why, with the readout appended');
}

/* ---------------- app diagnostic (real demo.html) ---------------- */
{
  console.log('== app sample flow (demo.html diagnostic) ==');
  let html = inlineScripts(read('files/app/demo.html'), 'files/app',
    ['data.js', 'bank.js', 'diagdata.js', 'whyround.js', 'vault.js', 'app.js', 'lab.js', 'practicals.js']);
  const dom = new JSDOM(html, { url: 'https://localhost/demo.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
  const w = dom.window, d = w.document;
  await sleep(120);
  w.eval('diagStart("emt")');
  const pack = w.eval('DIAG').emt;
  [...d.querySelectorAll('.diag-opt')][pack.questions[0].answerIndex].click();
  [...d.querySelectorAll('#diag-shot .shotbtn')][0].click(); // Sure
  const fb = d.getElementById('diag-fb');
  ok(fb.textContent.includes('Correct') && !fb.querySelector('.wr-box') && !fb.textContent.includes('Why Round'),
    'app diagnostic: an item without why-data reveals on the mark with zero why UI');
  ok(typeof w.PDWhyRound !== 'undefined' && w.PDWhyRound.forQuestion(pack.questions[0]) === null,
    'app diagnostic: the engine is loaded and finds no why-data in the sidecar pack (honest v1 coverage)');
}

/* ---------------- webapp source gates + fence ---------------- */
{
  console.log('== webapp gating (source) + fence ==');
  const qe = read('webapp/components/QuizEngine.tsx');
  ok(qe.includes('props.whyData?.[current.id]') && qe.includes('setWhyActive(current.id)'),
    'webapp: commitShot diverts to the why step only when the item carries why-data');
  ok(qe.includes('function commitWhy') && qe.includes('<WhyRoundPanel'), 'webapp: the why commit owns the reveal for covered items');
  const fsSlice = qe.slice(qe.indexOf('const finishServer'), qe.indexOf('// F-GAME S2-3'));
  ok(!/whyData|WhyRound|commitWhy/.test(fsSlice), 'webapp: the server finish path (system + sim) never touches the why step');
  const gradeDiff = execFileSync('git', ['-C', GOAL, 'diff', '--name-only', 'HEAD', '--', 'webapp/app/api/grade/route.ts'], { encoding: 'utf8' });
  ok(gradeDiff.trim() === '', 'webapp: the grade route is byte-identical to HEAD');
  const wrPage = read('webapp/app/why-rounds/page.tsx');
  ok(wrPage.includes('getServerAccess') && wrPage.includes('locknote') && wrPage.indexOf('if (!access.user)') < wrPage.indexOf('<QuizEngine'),
    'webapp: the set page gates on the server — signed-out gets the locknote and zero set data');
  const prPage = read('webapp/app/practice/[cert]/page.tsx');
  ok(prPage.includes('WHYROUND_DATA.items[q.id]'), 'webapp: the sample page passes why-data only for covered items in the draw');
  const w3files = [
    'webapp/components/WhyRound.tsx', 'webapp/components/QuizEngine.tsx', 'webapp/app/why-rounds/page.tsx',
    'files/site/whyround.js', 'files/site/why-rounds.html', 'files/app/why-rounds.html',
    'files/site/games.html', 'files/app/demo.html',
  ];
  const bad = w3files.filter((f) => /calibrat/i.test(read(f)));
  ok(bad.length === 0, `fence: no "calibration" string in any W3 user-facing file${bad.length ? ' — ' + bad.join(',') : ''}`);
  const eng = read('files/site/whyround.js');
  ok(/min-height:48px/.test(eng) && /min-height:52px/.test(eng), 'targets: chain tiles >= 42px, the check button >= 42px (engine CSS)');
  ok(read('webapp/components/WhyRound.tsx').includes('minHeight: 48'), 'targets: webapp tiles >= 42px');
  const readoutSrc = eng.slice(eng.indexOf('function readoutHTML'), eng.indexOf('/* Step 1'));
  ok(!/%|aggregate|average/i.test(readoutSrc), 'readout: per-item facts only — no percentages, no aggregates');
}

console.log(`\npd_gold_w3: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
