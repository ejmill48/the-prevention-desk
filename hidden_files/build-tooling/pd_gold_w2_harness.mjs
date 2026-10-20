/* Call Your Shot (Gold W2, G3) — proof harness.
   Drives the REAL engines in jsdom:
   - site missdeck.js: shot storage, silent deck order, legacy entries,
     the Due-at-the-Desk drill gate (pick -> mark -> reveal).
   - a real generated cert page (ff1.html): the sample flow gate on the
     FIRST item, per-item echo, miss filing with its mark, legacy resume.
   - app app.js PDMiss: same storage/order/drill semantics, app store key.
   - app demo.html diagnostic: the sample gate + filing.
   - webapp lib/missdeck.ts (transpiled with the webapp's own tsc):
     same storage/order semantics.
   - webapp source proofs: the control exists only behind the sample
     (client-graded) gate; sim/system paths never reference it.
   Fence: no /calibrat/i in any touched user-facing source. */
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
function bareDom() {
  return new JSDOM('<!DOCTYPE html><html><body><div id="host"></div></body></html>', {
    url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse: stubDom,
  });
}
function scriptDom(src) {
  return new JSDOM(`<!DOCTYPE html><html><body><div id="host"></div><script>${src}</script></body></html>`, {
    url: 'https://localhost/', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse: stubDom,
  });
}

/* ---------------- shared miss-module semantics (run per surface) ------ */
function missSemantics(M, ls, today, label) {
  console.log(`== miss semantics (${label}) ==`);
  const item = (qid, shot) => ({
    cert: 'fi2', qid, stem: 'S ' + qid, options: ['a', 'b'], answerIndex: 0,
    why: 'w', citation: null, domain: 'D', cls: 'knowledge',
    ...(shot ? { shot } : {}),
  });
  M.addMisses([item('q-guess', 'guess'), item('q-sure', 'sure'), item('q-think', 'think'), item('q-legacy')], today);
  let store = M.load();
  ok(store['fi2:q-sure'].shot === 'sure', `${label}: entry gains the shot field`);
  ok(!('shot' in store['fi2:q-legacy']), `${label}: a miss with no mark files no shot key (legacy shape)`);
  // Dedupe / re-arm semantics unchanged; latest mark wins; a markless
  // re-miss never erases a mark already on the entry.
  M.addMisses([item('q-sure', 'guess')], today);
  store = M.load();
  ok(store['fi2:q-sure'].misses === 2 && store['fi2:q-sure'].stage === 0, `${label}: re-miss re-arms, never duplicates`);
  ok(store['fi2:q-sure'].shot === 'guess', `${label}: the latest mark wins on re-arm`);
  M.addMisses([item('q-sure')], today);
  ok(M.load()['fi2:q-sure'].shot === 'guess', `${label}: a markless re-miss preserves the entry's mark`);
  // Band order beats due/domain; within a band the existing order holds.
  const seeded = {
    'x:sureLate': { cert: 'x', qid: 'sureLate', stem: 's', options: ['a'], answerIndex: 0, why: '', citation: null, domain: 'Z', cls: 'knowledge', stage: 0, due: today, misses: 1, lastDay: today, shot: 'sure' },
    'x:sureEarly': { cert: 'x', qid: 'sureEarly', stem: 's', options: ['a'], answerIndex: 0, why: '', citation: null, domain: 'A', cls: 'knowledge', stage: 0, due: M.addDays(today, -1), misses: 1, lastDay: today, shot: 'sure' },
    'x:think': { cert: 'x', qid: 'think', stem: 's', options: ['a'], answerIndex: 0, why: '', citation: null, domain: 'A', cls: 'knowledge', stage: 0, due: today, misses: 1, lastDay: today, shot: 'think' },
    'x:guess': { cert: 'x', qid: 'guess', stem: 's', options: ['a'], answerIndex: 0, why: '', citation: null, domain: 'A', cls: 'knowledge', stage: 0, due: today, misses: 1, lastDay: today, shot: 'guess' },
    'x:legacy': { cert: 'x', qid: 'legacy', stem: 's', options: ['a'], answerIndex: 0, why: '', citation: null, domain: 'A', cls: 'knowledge', stage: 0, due: M.addDays(today, -2), misses: 1, lastDay: today },
  };
  ls.setItem(M.STORE_KEY, JSON.stringify(seeded));
  const order = M.dueEntries(M.load(), today).map((e) => e.qid);
  ok(JSON.stringify(order) === JSON.stringify(['sureEarly', 'sureLate', 'think', 'guess', 'legacy']),
    `${label}: due order = sure, think, guess, unmarked (band first, then due/domain) — got ${order.join(',')}`);
  // The ladder on a legacy entry behaves exactly as before.
  const st2 = M.load();
  const out = M.reviewAnswer(st2, 'x:legacy', true, today);
  ok(out === 'advanced' && st2['x:legacy'].stage === 1 && st2['x:legacy'].due === M.addDays(today, 3),
    `${label}: legacy entry advances on the ladder unchanged`);
  ok(M.shotRank({ shot: 'sure' }) === 0 && M.shotRank({ shot: 'think' }) === 1 && M.shotRank({ shot: 'guess' }) === 2 && M.shotRank({}) === 3,
    `${label}: shotRank bands`);
}

/* ---------------- drill drive (site + app mountReview) ---------------- */
async function drillDrive(M, ls, today, label, mountEl) {
  console.log(`== miss-deck drill gate (${label}) ==`);
  const mk = (qid, domain, shot) => ({
    cert: 'fi2', qid, stem: 'Stem ' + qid, options: ['right', 'wrong'], answerIndex: 0,
    why: 'Because.', citation: null, domain, cls: 'knowledge', stage: 0,
    due: today, misses: 1, lastDay: today, ...(shot ? { shot } : {}),
  });
  ls.setItem(M.STORE_KEY, JSON.stringify({
    'fi2:guessQ': mk('guessQ', 'A-domain', 'guess'),
    'fi2:sureQ': mk('sureQ', 'Z-domain', 'sure'),
  }));
  M.mountReview(mountEl, {});
  const doc = mountEl.ownerDocument;
  const $ = (s) => mountEl.querySelector(s);
  const $$ = (s) => [...mountEl.querySelectorAll(s)];
  $('[data-md-start]').click();
  ok(mountEl.textContent.includes('Stem sureQ'), `${label}: drill opens on the Sure-marked miss first (no ordering text anywhere)`);
  ok(!/priorit|sorts first|front of the/i.test(mountEl.textContent), `${label}: nothing on the drill surface explains any ordering`);
  // Pick the WRONG answer: nothing may reveal before the mark.
  $$('[data-md-pick]')[1].click();
  ok(($('[data-md-fb]')?.textContent || '') === '', `${label}: pick alone reveals nothing`);
  ok($$('[data-md-shotbtn]').length === 3, `${label}: the control appears after the pick (3 one-tap marks)`);
  ok(!$$('[data-md-pick]').some((b) => b.classList.contains('right') || b.classList.contains('wrong')),
    `${label}: no right/wrong coloring before the mark`);
  $$('[data-md-shotbtn]').find((b) => b.getAttribute('data-md-shotbtn') === 'sure').click();
  const fb = $('[data-md-fb]').textContent;
  ok(fb.includes('Not quite.') && fb.includes('You said:') && fb.includes('Sure'), `${label}: mark lands the reveal, with the per-item echo`);
  const after = M.load()['fi2:sureQ'];
  ok(after.due === M.addDays(today, 1) && after.stage === 0 && after.shot === 'sure',
    `${label}: wrong re-answer re-arms +1d and the drill mark rides the entry`);
  $('[data-md-next]').click();
  ok(mountEl.textContent.includes('Stem guessQ'), `${label}: second drill item is the Guessing-marked miss`);
  $$('[data-md-pick]')[0].click();
  $$('[data-md-shotbtn]').find((b) => b.getAttribute('data-md-shotbtn') === 'guess').click();
  ok($('[data-md-fb]').textContent.includes('Correct.') && $('[data-md-fb]').textContent.includes('Guessing'),
    `${label}: correct re-answer reveals with its own echo`);
}

async function main() {
  /* ---------- site missdeck.js ---------- */
  {
    const dom = bareDom();
    dom.window.eval(read('files/site/missdeck.js'));
    const M = dom.window.PDMiss;
    const today = M.localDay();
    missSemantics(M, dom.window.localStorage, today, 'site');
    await drillDrive(M, dom.window.localStorage, today, 'site', dom.window.document.getElementById('host'));
    const html = M.shotHTML('someHandler');
    ok((html.match(/data-shot=/g) || []).length === 3 && html.includes('Sure') && html.includes('Think so') && html.includes('Guessing'),
      'site: shotHTML renders the three marks');
    const auto = M.autopsyHTML({ certName: 'X', runLabel: 'Sample diagnostic', dateStr: 'today', score: 1, total: 2, full: true, fixes: [],
      misses: [{ stem: 's1', domain: 'D', cls: 'knowledge', yourAnswer: 'a', correctAnswer: 'b', why: 'w', citation: null, shot: 'sure' },
               { stem: 's2', domain: 'D', cls: 'knowledge', yourAnswer: 'a', correctAnswer: 'b', why: 'w', citation: null }] });
    ok((auto.match(/You said:/g) || []).length === 1 && auto.includes('Sure'),
      'site: autopsy echoes the mark per item only (marked item yes, unmarked item silent, no summary)');
  }

  /* ---------- app app.js PDMiss ---------- */
  {
    const dom = scriptDom(read('files/app/app.js'));
    await sleep(30);
    const M = dom.window.eval('PDMiss');
    const today = M.localDay();
    ok(M.STORE_KEY === 'pd_app_missdeck_v1', 'app: its own store key (house per-surface pattern)');
    missSemantics(M, dom.window.localStorage, today, 'app');
    await drillDrive(M, dom.window.localStorage, today, 'app', dom.window.document.getElementById('host'));
  }

  /* ---------- webapp lib/missdeck.ts (transpiled) ---------- */
  {
    console.log('== miss semantics (webapp) ==');
    const dir = '/tmp/pd_gold_w2_ts';
    execFileSync('rm', ['-rf', dir]); execFileSync('mkdir', ['-p', dir]);
    fs.copyFileSync(`${GOAL}/webapp/lib/missdeck.ts`, `${dir}/missdeck.ts`);
    execFileSync(`${GOAL}/webapp/node_modules/.bin/tsc`, ['missdeck.ts', '--module', 'commonjs', '--target', 'es2020', '--skipLibCheck'], { cwd: dir });
    const store = new Map();
    global.window = { };
    global.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      key: (i) => [...store.keys()][i] ?? null,
      get length() { return store.size; },
    };
    const raw = await import(`${dir}/missdeck.js`);
    const M = { ...raw, load: raw.loadMissStore, STORE_KEY: raw.MISS_STORE_KEY };
    const today = M.localDay();
    missSemantics(M, global.localStorage, today, 'webapp');
  }

  /* ---------- site cert sample (real ff1.html) ---------- */
  {
    console.log('== site sample flow (ff1.html, real page) ==');
    let html = read('files/site/ff1.html');
    html = html
      .replace('<script src="retention.js"></script>', () => `<script>${read('files/site/retention.js')}</script>`)
      .replace('<script src="missdeck.js"></script>', () => `<script>${read('files/site/missdeck.js')}</script>`);
    const dom = new JSDOM(html, { url: 'https://localhost/ff1.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
    const w = dom.window, d = w.document;
    await sleep(60);
    const Q = w.eval('spff1Q');
    const wrong0 = (Q[0].answerIndex + 1) % Q[0].options.length;
    d.querySelector('#spff1body .gbtn').click(); // Start
    let opts = [...d.querySelectorAll('#spff1body .optbtn')];
    ok(opts.length === 4, 'site sample: Q1 renders');
    opts[wrong0].click();
    ok((d.getElementById('spff1fb')?.textContent || '') === '', 'site sample: the FIRST practice item — pick alone reveals nothing');
    const shotBtns = [...d.querySelectorAll('#spff1shot .shotbtn')];
    ok(shotBtns.length === 3 && shotBtns.map((b) => b.textContent).join('|') === 'Sure|Think so|Guessing',
      'site sample: control on the first item, three marks, no door before it');
    ok(!opts.some((b) => b.classList.contains('right') || b.classList.contains('wrong')), 'site sample: no key coloring before the mark');
    shotBtns[0].click(); // Sure
    const fb1 = d.getElementById('spff1fb').textContent;
    ok(fb1.includes('Not quite.') && fb1.includes('You said: Sure'), 'site sample: mark reveals, echo is the student\'s own word');
    // Play out the rest correctly, marking "guess" on Q2, "think" after.
    for (let i = 1; i < 15; i++) {
      d.querySelector('#spff1fb .gbtn').click(); // Next
      const q = Q[i];
      opts = [...d.querySelectorAll('#spff1body .optbtn')];
      opts[q.answerIndex].click();
      const sb = [...d.querySelectorAll('#spff1shot .shotbtn')];
      sb[i === 1 ? 2 : 1].click();
    }
    d.querySelector('#spff1fb .gbtn').click(); // See my results
    const pile = JSON.parse(w.localStorage.getItem('pd_missdeck_v1') || '{}');
    const keys = Object.keys(pile);
    ok(keys.length === 1 && pile[keys[0]].shot === 'sure', 'site sample: the one miss filed with its mark (Sure) — correct answers file nothing');
    const snap = JSON.parse(w.localStorage.getItem('pd_autopsy_ff1') || '{}');
    ok(snap.misses?.length === 1 && snap.misses[0].shot === 'sure', 'site sample: snapshot miss carries the mark');
    ok(!d.getElementById('spff1body').textContent.includes('You said:'), 'site sample: unsaved end screen is the domain-level autopsy (no per-item echo, by the tier line)');
    [...d.querySelectorAll('#spff1body button')].find((b) => b.textContent.includes('Save my full')).click();
    ok(d.getElementById('spff1body').textContent.includes('You said:') && d.getElementById('spff1body').textContent.includes('Sure'),
      'site sample: saved (full) autopsy echoes the mark per item');
    // Legacy resume: a saved run with picks but NO shots field.
    const dom2 = new JSDOM(html, { url: 'https://localhost/ff1.html', runScripts: 'dangerously', pretendToBeVisual: true,
      beforeParse(win) { stubDom(win); win.localStorage.setItem('pd_run_ff1', JSON.stringify({ i: 1, picks: [wrong0], fb: true })); } });
    await sleep(60);
    const d2 = dom2.window.document;
    ok(d2.getElementById('spff1body').textContent.includes('left a sample run in progress'), 'site sample: legacy run (no shots) still offers resume');
    [...d2.querySelectorAll('#spff1body .gbtn')][0].click();
    ok(d2.getElementById('spff1fb').textContent.includes('Not quite.') && !d2.getElementById('spff1fb').textContent.includes('You said:'),
      'site sample: legacy item reveals with no echo and no crash');
  }

  /* ---------- app diagnostic (real demo.html engines) ---------- */
  {
    console.log('== app sample flow (demo.html diagnostic) ==');
    let html = read('files/app/demo.html');
    for (const src of ['data.js', 'bank.js', 'diagdata.js', 'vault.js', 'app.js', 'lab.js', 'practicals.js']) {
      html = html.replace(`<script src="${src}"></script>`, () => `<script>${read('files/app/' + src)}</script>`);
    }
    const dom = new JSDOM(html, { url: 'https://localhost/demo.html', runScripts: 'dangerously', pretendToBeVisual: true, beforeParse: stubDom });
    const w = dom.window, d = w.document;
    await sleep(120);
    w.eval('diagStart("ff1")');
    const pack = w.eval('DIAG').ff1;
    const wrong0 = (pack.questions[0].answerIndex + 1) % pack.questions[0].options.length;
    const opt0 = [...d.querySelectorAll('.diag-opt')];
    ok(opt0.length === 4, 'app sample: Q1 renders');
    opt0[wrong0].click();
    ok((d.getElementById('diag-fb')?.textContent || '') === '', 'app sample: the FIRST practice item — pick alone reveals nothing');
    const sb = [...d.querySelectorAll('#diag-shot .shotbtn')];
    ok(sb.length === 3, 'app sample: control on the first item');
    sb[0].click(); // Sure
    const fb = d.getElementById('diag-fb').textContent;
    ok(fb.includes('Not quite') && fb.includes('You said:') && fb.includes('Sure'), 'app sample: mark reveals with the echo');
    for (let i = 1; i < 15; i++) {
      d.getElementById('diag-next').click();
      const q = pack.questions[i];
      [...d.querySelectorAll('.diag-opt')][q.answerIndex].click();
      [...d.querySelectorAll('#diag-shot .shotbtn')][1].click(); // Think so
    }
    d.getElementById('diag-next').click(); // report
    const pile = JSON.parse(w.localStorage.getItem('pd_app_missdeck_v1') || '{}');
    const keys = Object.keys(pile);
    ok(keys.length === 1 && pile[keys[0]].shot === 'sure', 'app sample: the one miss filed with its mark (Sure)');
    ok(!d.getElementById('diag-autopsy').textContent.includes('You said:'), 'app sample: unsaved report autopsy is domain-level (no per-item echo, by the tier line)');
    d.getElementById('diag-save').click();
    ok(d.getElementById('diag-autopsy').textContent.includes('You said:') && d.getElementById('diag-autopsy').textContent.includes('Sure'),
      'app sample: saved (full) autopsy echoes the mark per item');
  }

  /* ---------- webapp source proofs ---------- */
  {
    console.log('== webapp gating (source) ==');
    const qe = read('webapp/components/QuizEngine.tsx');
    ok(/const shotPending =\s*\n?\s*isClient &&/.test(qe), 'webapp: the control gate is isClient (sample) only');
    ok(qe.includes('{shotPending && <ShotControl onShot={commitShot} />}'), 'webapp: ShotControl renders only when a sample item waits on its mark');
    const finishServer = qe.slice(qe.indexOf('const finishServer'), qe.indexOf('// F-GAME S2-3'));
    ok(!/shot|Shot/.test(finishServer), 'webapp: the server finish path (system + sim) never touches the mark');
    ok(!qe.includes('if (isClient) setRevealed((r) => ({ ...r, [current.id]: true }));\n  }\n\n  function toggleMulti'),
      'webapp: sample pick no longer self-reveals (checked shape)');
    const samplePick = qe.slice(qe.indexOf('function pick('), qe.indexOf('/** Call Your Shot (sample mode only): has the current item'));
    ok(!samplePick.includes('setRevealed'), 'webapp: pick() contains no reveal at all — commitShot owns it');
    const md = read('webapp/components/MissDeck.tsx');
    ok(md.includes('pendingPick !== null && !fb && <ShotControl onShot={commitDrillShot} />'), 'webapp: miss-deck drill gates its reveal on the mark');
    ok(read('webapp/components/ShotControl.tsx').includes('SHOT_LABELS'), 'webapp: ShotControl renders Sure / Think so / Guessing');
  }

  /* ---------- fence + targets ---------- */
  {
    console.log('== fence ==');
    const touched = [
      'webapp/lib/missdeck.ts', 'webapp/components/ShotControl.tsx', 'webapp/components/QuizEngine.tsx',
      'webapp/components/MissDeck.tsx', 'webapp/components/RunAutopsy.tsx', 'webapp/app/globals.css',
      'files/site/missdeck.js', 'files/site/styles.css', 'files/site/ff1.html', 'files/site/ff2.html',
      'files/site/emt.html', 'files/site/fi1.html', 'files/site/fi2.html', 'files/site/cfi.html',
      'files/app/app.js', 'files/app/demo.html', 'files/app/styles.css',
      'hidden_files/build-tooling/gen_certs.py',
    ];
    for (const f of touched) ok(!/calibration|\bcalibrated\b/i.test(read(f)), `fence: no "calibration/calibrated" in ${f}`);
    for (const f of ['webapp/app/globals.css', 'files/site/styles.css', 'files/app/styles.css']) {
      const css = read(f);
      ok(/\.shotbtn\s*\{[^}]*min-height:\s*4[2-9]px/.test(css) || /\.shotbtn\{[^}]*min-height:44px/.test(css),
        `targets: .shotbtn min-height ≥42px in ${f}`);
    }
  }

  console.log(`\nRESULT: ${pass} pass · ${fail} fail`);
  process.exit(fail ? 1 : 0);
}
main().catch((e) => { console.error(e); process.exit(2); });
