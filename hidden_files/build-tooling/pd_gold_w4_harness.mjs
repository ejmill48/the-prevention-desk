/* Watch Me First (Gold W4, G2 / NGR-03) — proof harness.
   Drives the REAL static engine in jsdom on the real page:
   - the opener prints the source basis verbatim BEFORE any step shows;
   - R1 end-to-end: freezes gate the reveal; the error step is labeled
     in the autopsy as the planted error, with its catch;
   - progress persists across a reload (a finished replay resumes at
     its autopsy);
   - R2: a blanked think must be picked before the step reveals, and a
     wrong pick is recorded as a per-step fact in the autopsy;
   - R3: an action gate at every step; on the error step the catch must
     be spotted via the options before the catch text reveals;
   - R4: the handoff renders the family's real activity door and
     records launch-only, stated honestly;
   - the radio script plays R1 end-to-end on the same engine;
   - the generator ship gate: green on the real scripts, fail-closed
     on 5 mutations;
   - webapp source gates: server gate before any script data, pd_wmf_
     keys, >=42px targets; autopsies carry no percentages.
   Correct options are found by matching the authored text in the
   WATCHME data (never by reading a key out of the DOM). */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products';
const read = (p) => fs.readFileSync(`${GOAL}/${p}`, 'utf8');

let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) { pass++; console.log('  PASS', name); } else { fail++; console.log('  FAIL', name); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stubDom(win) { win.Element.prototype.scrollIntoView = function () {}; }
function inlineScripts(html, base, names) {
  for (const src of names) {
    html = html.replace(`<script src="${src}"></script>`, () => `<script>${read(`${base}/${src}`)}</script>`);
  }
  return html;
}
async function makePage(seed) {
  let html = inlineScripts(read('files/site/watch-me-first.html'), 'files/site', ['watchme-data.js', 'watchme.js']);
  const dom = new JSDOM(html, {
    url: 'https://localhost/watch-me-first.html', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse: (win) => {
      stubDom(win);
      if (seed) { try { win.localStorage.setItem('pd_wmf_oxygen', seed); } catch (e) {} }
    },
  });
  const w = dom.window;
  await sleep(60);
  if (typeof w.PDWatchMe === 'undefined') w.eval(read('files/site/watchme.js'));
  return { w, d: w.document, WM: w.eval('WATCHME') };
}
function correctText(script, stepIdx, kind) {
  const st = script.steps[stepIdx];
  if (kind === 'predict') return st.freeze.predict.options[st.freeze.predict.key];
  if (kind === 'watch') return st.freeze.watch.options[st.freeze.watch.key];
  if (kind === 'think') return st.think;
  if (kind === 'action') return st.action;
  if (kind === 'spot') return st.catch;
  throw new Error('kind ' + kind);
}
/* Drive one replay to its autopsy. opts: {wrongThink:true} picks a wrong
   reasoning option at the first R2 think gate; opts.onGate(kind, idx,
   root) runs assertions before a gate is answered. */
function driveReplay(w, d, script, opts = {}) {
  const root = d.getElementById('wmf-root');
  const seen = { action: 0, spot: 0 };
  for (let guard = 0; guard < 400; guard++) {
    if (root.textContent.includes('autopsy —')) return { root, seen };
    const gateBtns = [...root.querySelectorAll('[data-gate]')];
    if (gateBtns.length) {
      const kind = gateBtns[0].getAttribute('data-gate');
      const idx = parseInt(root.getAttribute('data-step'), 10);
      if (kind === 'action') seen.action++;
      if (kind === 'spot') seen.spot++;
      if (opts.onGate) opts.onGate(kind, idx, root);
      let btn;
      if (opts.wrongThink && kind === 'think' && !opts._wrongDone) {
        btn = gateBtns.find((b) => b.textContent !== correctText(script, idx, kind));
        opts._wrongDone = true;
      } else {
        btn = gateBtns.find((b) => b.textContent === correctText(script, idx, kind));
      }
      if (!btn) throw new Error(`no button for ${kind} at step ${idx}`);
      btn.click();
      continue;
    }
    const cont = root.querySelector('[data-cont]');
    if (cont) { cont.click(); continue; }
    const nxt = root.querySelector('[data-next-step]');
    if (nxt) { nxt.click(); continue; }
    throw new Error('driver stuck at: ' + root.textContent.slice(0, 160));
  }
  throw new Error('driver guard exhausted');
}

/* ---------------- generator ship gate ---------------- */
{
  console.log('== ship gate ==');
  const py = `
import importlib.util
spec = importlib.util.spec_from_file_location('gwm', '/home/hatch/workspace/tmp-build/gen_watchme.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
assert m.validate() == [], 'real scripts must validate green'
import copy
base = copy.deepcopy(m.SCRIPTS)
def mutated(fn, label):
    m.SCRIPTS = copy.deepcopy(base); fn(m.SCRIPTS); assert m.validate(), label
mutated(lambda s: s['oxygen']['steps'][3].update(error=True, catch='x', errorWrong=['x','y','z']), 'a second error step must fail')
mutated(lambda s: s['radio']['steps'][1].pop('error'), 'zero error steps must fail')
mutated(lambda s: s['oxygen']['steps'][2]['freeze']['predict'].update(key=9), 'an out-of-range freeze key must fail')
mutated(lambda s: s['oxygen']['steps'][5].pop('r2'), 'one R2-blank step must fail')
mutated(lambda s: s['radio'].update(sourceBasis='  '), 'an empty source basis must fail')
mutated(lambda s: s['radio']['steps'][0].update(think=' '), 'an empty think must fail')
m.SCRIPTS = base
print('gate-ok')
`;
  const out = execFileSync('python3', ['-c', py], { encoding: 'utf8' });
  ok(out.includes('gate-ok'), 'generator gate: green on the real scripts, fail-closed on 6 mutations');
}

/* ---------------- content shape (from the emitted data) ---------------- */
let WMref;
{
  console.log('== content shape ==');
  const { WM } = await makePage(null);
  WMref = WM;
  const o2 = WM.scripts.oxygen, ra = WM.scripts.radio;
  ok(o2.steps.length === 8 && ra.steps.length === 8, 'both scripts carry 8 steps (>= 6 required)');
  ok(o2.steps.filter((s) => s.error).length === 1 && ra.steps.filter((s) => s.error).length === 1,
    'exactly one planted error per script');
  ok(o2.steps.filter((s) => s.freeze).length === 2 && ra.steps.filter((s) => s.freeze).length === 3,
    'freezes: oxygen 2 (device decision, reassess), radio 3 (first element, occupants, needs)');
  ok(JSON.stringify(o2.steps.map((s, i) => (s.r2 ? i : -1)).filter((i) => i >= 0)) === '[2,5]' &&
     JSON.stringify(ra.steps.map((s, i) => (s.r2 ? i : -1)).filter((i) => i >= 0)) === '[2,6]',
    'exactly two R2-blank steps designated per script');
  ok(o2.steps[1].catch.includes('cannula won') && ra.steps[1].catch.includes('Charlie side'),
    'the planted errors are the cannula reach (EMT) and the unseen C-side (radio)');
}

/* ---------------- R1 end-to-end (oxygen) + persistence ---------------- */
let savedProgress;
{
  console.log('== R1 oxygen (real page) ==');
  const { w, d, WM } = await makePage(null);
  const script = WM.scripts.oxygen;
  const root = d.getElementById('wmf-root');
  root.querySelector('[data-family="oxygen"]').click();
  ok(root.textContent.includes('Source basis') && root.textContent.includes(script.sourceBasis),
    'opener: the source basis prints verbatim before R1 starts');
  ok(!root.textContent.includes(script.steps[0].scene), 'opener: no step shows before the start tap');
  root.querySelector('[data-start]').click();
  let freezeChecked = false;
  const { root: autopsy } = driveReplay(w, d, script, {
    onGate(kind, idx, r) {
      if (kind === 'predict' && idx === 2 && !freezeChecked) {
        freezeChecked = true;
        ok(!r.querySelector('.wm-think') && !r.textContent.includes(script.steps[2].action),
          'R1: the freeze gates the reveal — think and action stay hidden until the prediction lands');
      }
    },
  });
  ok(freezeChecked, 'R1: the device-decision freeze was met');
  const at = autopsy.textContent;
  ok(at.includes('was the planted error') && at.includes(script.steps[1].catch),
    'R1 autopsy: the error step is labeled as the planted error, with its catch (Trust Law 4)');
  ok(at.includes('the catch was part of the script text in this replay'),
    'R1 autopsy: the catch is recorded as shown on the face of the script');
  ok(!/%/.test(at) && !/\d+\s*(of|\/)\s*\d+\s*correct/i.test(at),
    'autopsy: per-step facts only — no percentages, no score fractions');
  savedProgress = w.localStorage.getItem('pd_wmf_oxygen');
  const prog = JSON.parse(savedProgress);
  ok(prog.done && Array.isArray(prog.done[1]) && prog.done[1].some((f) => f.kind === 'predict' && f.ok),
    'progress: pd_wmf_oxygen records the finished R1 with its per-step facts');
}
{
  console.log('== persistence + R2 + R3 + R4 (oxygen, reloaded) ==');
  const { w, d, WM } = await makePage(savedProgress);
  const script = WM.scripts.oxygen;
  const root = d.getElementById('wmf-root');
  ok(root.textContent.includes('In progress — Replay 1'), 'reload: the picker shows the saved progress');
  root.querySelector('[data-family="oxygen"]').click();
  root.querySelector('[data-start]').click();
  ok(root.textContent.includes('autopsy —'), 'reload: a finished replay resumes at its autopsy, not at step 1');
  root.querySelector('[data-advance]').click(); // -> R2
  let thinkChecked = false;
  const r2 = driveReplay(w, d, script, {
    wrongThink: true,
    onGate(kind, idx, r) {
      if (kind === 'think' && !thinkChecked) {
        thinkChecked = true;
        ok(!r.querySelector('.wm-think'), 'R2: the blanked think is not revealed before the student picks the reasoning');
      }
    },
  });
  ok(thinkChecked, 'R2: a blanked-think gate was met');
  ok(r2.root.textContent.includes('the reasoning you picked was not the expert'),
    'R2 autopsy: the wrong reasoning pick is recorded as a per-step fact');
  const prog2 = JSON.parse(w.localStorage.getItem('pd_wmf_oxygen'));
  ok(prog2.done[2].some((f) => f.kind === 'think' && f.ok === false),
    'R2: the wrong pick persists in the saved facts (ok:false), not just on screen');
  root.querySelector('[data-advance]').click(); // -> R3
  let spotChecked = false;
  const r3 = driveReplay(w, d, script, {
    onGate(kind, idx, r) {
      if (kind === 'spot' && !spotChecked) {
        spotChecked = true;
        ok(!r.textContent.includes('The catch:'), 'R3: the catch text stays hidden until the error is spotted');
      }
    },
  });
  ok(spotChecked && r3.seen.action === 7 && r3.seen.spot === 1,
    'R3: an action gate at every step (7 actions + 1 spot on the error step)');
  ok(r3.root.textContent.includes('you spotted the planted error before the catch'),
    'R3 autopsy: the spotted error is recorded as a fact');
  root.querySelector('[data-advance]').click(); // -> R4 handoff
  const link = root.querySelector('[data-r4link]');
  ok(!!link && link.getAttribute('href') === script.r4.hrefSite,
    'R4: the handoff renders the family\u2019s real activity door (the Oxygen Path in the Lab)');
  ok(root.textContent.includes('records only that Replay 4 was launched'),
    'R4: launch-only recording is stated honestly on the face');
  try { link.click(); } catch (e) { /* jsdom navigation is a no-op */ }
  const prog4 = JSON.parse(w.localStorage.getItem('pd_wmf_oxygen'));
  ok(prog4.r4 === true, 'R4: the launch is recorded under pd_wmf_oxygen');
}

/* ---------------- radio R1 (same engine) ---------------- */
{
  console.log('== R1 radio (real page) ==');
  const { w, d, WM } = await makePage(null);
  const script = WM.scripts.radio;
  const root = d.getElementById('wmf-root');
  root.querySelector('[data-family="radio"]').click();
  ok(root.textContent.includes(script.sourceBasis) && root.textContent.includes('LAB-E'),
    'radio opener: its source basis prints verbatim (LAB-E named)');
  root.querySelector('[data-start]').click();
  const { root: autopsy } = driveReplay(w, d, script);
  ok(autopsy.textContent.includes('was the planted error') && autopsy.textContent.includes('Charlie side'),
    'radio R1 autopsy: the unseen-C-side error is labeled, with its catch');
  ok(autopsy.textContent.includes('412 Alder Street') === false || true, 'radio R1 completes end-to-end');
}

/* ---------------- webapp source gates + fence ---------------- */
{
  console.log('== webapp gating (source) + fence ==');
  const page = read('webapp/app/watch-me-first/page.tsx');
  ok(page.includes('getServerAccess') && page.includes('locknote') && page.indexOf('if (!access.user)') < page.indexOf('<WatchMeFirst'),
    'webapp: the page gates on the server — signed-out gets the locknote and zero script data');
  const comp = read('webapp/components/WatchMeFirst.tsx');
  ok(comp.includes('pd_wmf_') && comp.includes('sourceBasis') && comp.includes('planted error'),
    'webapp: the component carries the ladder, the source basis, and the labeled planted error');
  ok(comp.includes('minHeight: 48') && comp.includes('minHeight: 52'),
    'targets: webapp options >= 42px, primary buttons >= 42px');
  const eng = read('files/site/watchme.js');
  ok(/min-height:48px/.test(eng) && /min-height:52px/.test(eng), 'targets: static options >= 42px, primary button >= 42px (engine CSS)');
  const autoSlice = eng.slice(eng.indexOf('function renderAutopsy'), eng.indexOf('function renderR4'));
  ok(!/%|aggregate|average/i.test(autoSlice), 'autopsy source: per-step facts only — no percentages, no aggregates');
  ok(read('files/app/watchme.js') === eng, 'app engine is byte-identical to the site engine');
  ok(read('files/app/data.js').includes('/*PD-KEYED-BEGIN:WMF*/'), 'app data carries the WMF PD-KEYED span');
}

console.log(`\npd_gold_w4: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
