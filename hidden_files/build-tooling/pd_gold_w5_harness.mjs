/* Walk the Path (Gold W5, G5 / GEN2-1 Egress Path measurement mode) —
   proof harness. Drives the REAL static engine in jsdom on the real
   page:
   - the generator ship gate: green on the real scenarios, fail-closed
     on mutations (geometry, limits, common set, orientation, near exit);
   - orientation gates the scored set (locked buttons + lock line), the
     guided order is enforced (a non-lit segment cannot be walked), the
     totals accumulate 40/80/120, completion persists pd_wtp_orientation;
   - a compliant S1 trace commits clean, with totals equal to segment
     sums at EVERY tap;
   - a non-connected segment cannot be tapped; undo/reset restore totals;
   - the S1 common-path variant keys the common-path breach and names it
     when the student mislabels it travel (Common-path miss line);
   - the S1 far-exit trace + Compliant verdict produces the crow-flight
     AND far-exit autopsy lines;
   - S2's workroom route: travel fine, common path breaches (Common-path
     miss, no crow-flight line);
   - S3 near route + Violation call produces the Over-call line;
   - doors: Lab entry (site + app demo + webapp lab), FI-I/FI-II cert
     doors present, CFI carries NO door;
   - webapp source gates: server gate before any scenario data,
     pd_wtp_ keys, >=42px targets; engines byte-identical site/app. */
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
async function makePage(seedOrient) {
  const html = inlineScripts(read('files/site/walk-the-path.html'), 'files/site', ['walkpath-data.js', 'walkpath.js']);
  const dom = new JSDOM(html, {
    url: 'https://localhost/walk-the-path.html', runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse: (win) => {
      stubDom(win);
      if (seedOrient) { try { win.localStorage.setItem('pd_wtp_orientation', 'done'); } catch (e) {} }
    },
  });
  const w = dom.window;
  await sleep(60);
  if (typeof w.PDWalkPath === 'undefined') w.eval(read('files/site/walkpath.js'));
  return { w, d: w.document, WP: w.eval('WALKPATH') };
}
const totalOf = (d) => parseInt(d.querySelector('[data-wtp-total]').textContent.replace(/\D+/g, ''), 10);
const commonOf = (d) => parseInt(d.querySelector('[data-wtp-common]').textContent.replace(/\D+/g, ''), 10);
function clickSeg(d, sid) { const ln = d.querySelector(`[data-seg="${sid}"]`); if (!ln) throw new Error('no segment ' + sid); ln.dispatchEvent(new d.defaultView.MouseEvent('click', { bubbles: true })); }
function traceChecked(w, d, WP, scId, segs) {
  const sc = WP.scenarios[scId];
  const byId = {}; sc.segments.forEach((s) => { byId[s.id] = s; });
  let total = 0, common = 0;
  for (const sid of segs) {
    clickSeg(d, sid);
    total += byId[sid].len; if (byId[sid].common) common += byId[sid].len;
    if (totalOf(d) !== total) throw new Error(`total after ${sid}: page ${totalOf(d)} != sum ${total}`);
    if (commonOf(d) !== common) throw new Error(`common after ${sid}: page ${commonOf(d)} != sum ${common}`);
  }
  return { total, common };
}
function commitCall(d, verdict, named) {
  d.querySelector(`[data-verdict="${verdict}"]`).click();
  if (verdict === 'violation') d.querySelector(`[data-limit="${named}"]`).click();
  const fin = d.querySelector('[data-commit-final]');
  if (!fin || fin.disabled) throw new Error('commit-final not ready');
  fin.click();
  const aut = d.querySelector('[data-autopsy]');
  if (!aut) throw new Error('no autopsy after commit');
  return aut.textContent;
}

/* ---------------- generator ship gate ---------------- */
{
  console.log('== ship gate ==');
  const py = `
import importlib.util
spec = importlib.util.spec_from_file_location('gwp', '/home/hatch/workspace/tmp-build/gen_walkpath.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
assert m.validate() == [], 'real scenarios must validate green: %s' % m.validate()
import copy
base_s = copy.deepcopy(m.SCENARIOS); base_o = copy.deepcopy(m.ORIENTATION)
def mutated(fn, label):
    m.SCENARIOS = copy.deepcopy(base_s); m.ORIENTATION = copy.deepcopy(base_o)
    fn(m); assert m.validate(), label
mutated(lambda m: m.SCENARIOS[0]['nodes']['p1'].update(x=111), 'a node moved off-axis must fail (length would not be a path length)')
mutated(lambda m: m.SCENARIOS[0]['segments'].pop(5), 'dropping the Exit A segment must fail (route walk / connectivity)')
mutated(lambda m: m.SCENARIOS[0].update(travelLimit=999), 'a travel limit that kills every decoy must fail')
mutated(lambda m: m.SCENARIOS[0]['segments'][2].pop('common'), 'unmarking a common segment must fail (the S1 keys change)')
mutated(lambda m: m.SCENARIOS[1].update(nearExit='eb'), 'a nearExit that is not the crow-flight nearest exit must fail')
mutated(lambda m: m.ORIENTATION.update(order=['os2','os1','os3']), 'a broken orientation order must fail')
mutated(lambda m: m.SCENARIOS[2].update(commonLimit=0), 'a non-positive limit must fail')
m.SCENARIOS = base_s; m.ORIENTATION = base_o
# computed keys, pinned to the design numbers
f = [m.route_facts(m.SCENARIOS[0], r) for r in m.SCENARIOS[0]['routes']]
assert f == [(170,70,'compliant'),(190,90,'common'),(215,70,'travel')], f
f2 = [m.route_facts(m.SCENARIOS[1], r) for r in m.SCENARIOS[1]['routes']]
assert f2 == [(150,60,'compliant'),(170,110,'common'),(265,60,'travel')], f2
f3 = [m.route_facts(m.SCENARIOS[2], r) for r in m.SCENARIOS[2]['routes']]
assert f3 == [(125,65,'compliant'),(215,65,'travel')], f3
assert [m.crow_feet(s)[0] for s in m.SCENARIOS] == [123,112,100]
print('gate-ok')
`;
  const out = execFileSync('python3', ['-c', py], { encoding: 'utf8' });
  ok(out.includes('gate-ok'), 'generator gate: green on the real scenarios, fail-closed on 7 mutations, keys pinned (S1 170/190/215, S2 150/170/265, S3 125/215; crow 123/112/100)');
}

/* ---------------- orientation gates the scored set ---------------- */
{
  console.log('== orientation gating + guided trace (real page) ==');
  const { w, d } = await makePage(false);
  const root = d.getElementById('wtp-root');
  const scenBtns = [...root.querySelectorAll('[data-scenario]')];
  ok(scenBtns.length === 3 && scenBtns.every((b) => b.disabled), 'scored scenarios are locked before orientation');
  ok(root.textContent.includes('Locked — finish the orientation trace first.'), 'the lock line prints on the face');
  root.querySelector('[data-orient-start]').click();
  clickSeg(d, 'os2'); // not the lit segment
  ok(d.querySelector('[data-wtp-total]').textContent.includes('0 ft'), 'orientation: a non-lit segment cannot be walked (total stays 0)');
  clickSeg(d, 'os1');
  ok(d.querySelector('[data-wtp-total]').textContent.includes('40 ft'), 'orientation: first lit segment adds its 40 ft');
  clickSeg(d, 'os2'); clickSeg(d, 'os3');
  ok(!!d.querySelector('[data-orient-done]') && root.textContent.includes('Orientation complete'), 'orientation: the guided trace completes at the exit');
  ok(w.localStorage.getItem('pd_wtp_orientation') === 'done', 'orientation: completion persists under pd_wtp_orientation');
  d.querySelector('[data-orient-finish]').click();
  ok([...d.querySelectorAll('[data-scenario]')].every((b) => !b.disabled), 'scored scenarios unlock once orientation is done');
}

/* ---------------- S1: compliant trace + tap discipline + undo/reset ---------------- */
{
  console.log('== S1 compliant trace (orientation seeded) ==');
  const { w, d, WP } = await makePage(true);
  d.querySelector('[data-scenario="s1-mercantile"]').click();
  ok(d.querySelector('[data-wtp-total]') !== null, 'play view opens with the running total on the face');
  ok(d.body.textContent.includes('The stem states the travel-distance limit as 200 ft — check it against your adopted code.'), 'travel limit prints as a stem given');
  ok(d.body.textContent.includes('The stem states the common-path limit as 75 ft — check it against your adopted code.'), 'common-path limit prints as a stem given');
  ok(d.body.textContent.includes('§1017.3') && d.body.textContent.includes('§1006.2.1'), 'both citations print on the face');
  ok(d.body.textContent.includes('Straight-line ("as the crow flies") to the nearest exit: 123 ft'), 'the crow-flight distractor prints, labeled, at 123 ft');
  clickSeg(d, 's12'); // far-exit segment, not connected to the remote point
  ok(totalOf(d) === 0, 'a non-connected segment cannot be tapped (total stays 0)');
  clickSeg(d, 's1'); clickSeg(d, 's2');
  ok(totalOf(d) === 70 && commonOf(d) === 70, 'two segments in: 70 ft total, 70 ft common');
  d.querySelector('[data-undo]').click();
  ok(totalOf(d) === 40, 'undo-last restores the total to 40 ft');
  d.querySelector('[data-reset]').click();
  ok(totalOf(d) === 0 && commonOf(d) === 0, 'reset restores both totals to 0');
  const sums = traceChecked(w, d, WP, 's1-mercantile', ['s1', 's2', 's4', 's5', 's6']);
  ok(sums.total === 170 && sums.common === 70, 'near route: totals equal segment sums at every tap (170 / 70)');
  ok(!!d.querySelector('[data-commit-panel]'), 'the commit panel opens when the trace reaches the exit entrance');
  const at = commitCall(d, 'compliant', null);
  ok(at.includes('matches the measured route'), 'compliant trace commits clean: the call matches');
  ok(at.includes('170 ft of path, of which 70 ft is common path'), 'autopsy prints the traced total and common portion');
  ok(!at.includes('Crow-flight error') && !at.includes('Far-exit error') && !at.includes('Common-path miss') && !at.includes('Over-call'), 'a clean trace names no errors');
  const saved = JSON.parse(w.localStorage.getItem('pd_wtp_s1-mercantile'));
  ok(saved && saved.total === 170 && saved.ok === true, 'the run facts persist under pd_wtp_s1-mercantile');
}

/* ---------------- S1: common-path variant, mislabeled as travel ---------------- */
{
  console.log('== S1 common-path variant, mislabeled ==');
  const { w, d, WP } = await makePage(true);
  d.querySelector('[data-scenario="s1-mercantile"]').click();
  const sums = traceChecked(w, d, WP, 's1-mercantile', ['s1', 's2', 's3', 's7', 's8', 's9', 's6']);
  ok(sums.total === 190 && sums.common === 90, 'variant route: 190 ft total (under 200), 90 ft common (over 75)');
  const at = commitCall(d, 'violation', 'travel');
  ok(at.includes('matches the measured route'), 'the Violation call itself is right');
  ok(at.includes('You named travel distance, but the limit this route breaches is common path.'), 'the autopsy names the mislabeled limit');
  ok(at.includes('Common-path miss'), 'the common-path miss diagnostic prints');
  ok(!at.includes('Crow-flight error'), 'no crow-flight line when the verdict was Violation');
}

/* ---------------- S1: far-exit trace + Compliant verdict ---------------- */
{
  console.log('== S1 far-exit trace + Compliant verdict ==');
  const { w, d, WP } = await makePage(true);
  d.querySelector('[data-scenario="s1-mercantile"]').click();
  const sums = traceChecked(w, d, WP, 's1-mercantile', ['s1', 's2', 's10', 's11', 's12']);
  ok(sums.total === 215 && sums.common === 70, 'far route: 215 ft total (over 200), 70 ft common');
  const at = commitCall(d, 'compliant', null);
  ok(at.includes('does not match the measured route'), 'the Compliant call is wrong on a 215 ft trace');
  ok(at.includes('Crow-flight error') && at.includes('123 ft') && at.includes('§1017.3 measures along the natural and unobstructed path, not the straight line') && at.includes('215 ft'), 'the crow-flight autopsy line prints the figure, the limit rule, and the measured total');
  ok(at.includes('Far-exit error') && at.includes('keys compliant at 170 ft'), 'the far-exit autopsy line prints, with the nearer route\u2019s compliant total');
}

/* ---------------- S2: travel fine ≠ legal ---------------- */
{
  console.log('== S2 workroom route called compliant ==');
  const { w, d, WP } = await makePage(true);
  d.querySelector('[data-scenario="s2-business"]').click();
  const sums = traceChecked(w, d, WP, 's2-business', ['t1', 't2', 't6', 't7', 't8', 't9', 't5']);
  ok(sums.total === 170 && sums.common === 110, 'workroom route: 170 ft travel (limit 250), 110 ft common (limit 100)');
  const at = commitCall(d, 'compliant', null);
  ok(at.includes('Common-path miss') && at.includes('travel fine is not the same as legal'), 'the lesson line prints: travel fine ≠ legal');
  ok(!at.includes('Crow-flight error'), 'no crow-flight line — the travel distance never breached');
}

/* ---------------- S3: over-call ---------------- */
{
  console.log('== S3 near route + Violation call (over-call) ==');
  const { w, d, WP } = await makePage(true);
  d.querySelector('[data-scenario="s3-assembly"]').click();
  const sums = traceChecked(w, d, WP, 's3-assembly', ['u1', 'u2', 'u3', 'u4']);
  ok(sums.total === 125 && sums.common === 65, 'near route: 125 ft / 65 ft — compliant on both limits');
  const at = commitCall(d, 'violation', 'travel');
  ok(at.includes('Over-call') && at.includes('125 ft against the 200 ft travel limit') && at.includes('65 ft against the 75 ft common-path limit'), 'the over-call line shows both numbers under their limits');
  ok(at.includes('does not match the measured route'), 'the Violation call is wrong on a compliant route');
}

/* ---------------- doors + webapp gates + parity ---------------- */
{
  console.log('== doors, webapp gating, parity ==');
  const lab = read('files/site/lab.html');
  ok(lab.includes('id="lab-egress"') && lab.includes('Gate Circuit — The Egress Path') && lab.includes('href="walk-the-path.html"'), 'static Lab: the Egress Path entry sits in the Inspector pathway section, in the Oxygen Path entry form');
  ok(lab.includes('measurement mode') && lab.includes('separate follow-on'), 'static Lab entry copy: measurement mode carried; the circuit run named as the separate follow-on, no promise date');
  const fi1 = read('files/site/fi1.html'), fi2 = read('files/site/fi2.html'), cfi = read('files/site/cfi.html');
  ok(fi1.includes('walk-the-path.html') && fi1.includes('lab.html#lab-egress'), 'FI-I cert page carries the door (cert-keyed)');
  ok(fi2.includes('walk-the-path.html') && fi2.includes('lab.html#lab-egress'), 'FI-II cert page carries the door (cert-keyed)');
  ok(!cfi.includes('walk-the-path') && !cfi.includes('lab-egress'), 'CFI carries NO door and no NFPA-101 content (rank-23 re-base, never blended)');
  const demo = read('files/app/demo.html');
  ok(demo.includes('Gate Circuit — The Egress Path') && demo.includes('href="walk-the-path.html"'), 'app Lab (demo): the Egress Path card is seated in the Lab section');
  const genCerts = read('hidden_files/build-tooling/gen_certs.py');
  ok(genCerts.split('walk-the-path.html').length - 1 === 2, 'gen_certs carries the door for FI-I/FI-II only (regeneration-safe)');
  const page = read('webapp/app/walk-the-path/page.tsx');
  ok(page.includes('getServerAccess') && page.includes('locknote') && page.indexOf('if (!access.user)') < page.indexOf('<WalkThePath'), 'webapp: the page gates on the server — signed-out gets the locknote and zero scenario data');
  const labPage = read('webapp/app/lab/page.tsx');
  ok(labPage.includes('Gate Circuit — The Egress Path') && labPage.includes('href="/walk-the-path"'), 'webapp Lab: the Inspector section carries the Egress Path entry');
  const comp = read('webapp/components/WalkThePath.tsx');
  ok(comp.includes('pd_wtp_') && comp.includes('pd_wtp_orientation') && comp.includes('minHeight: 52') && comp.includes('strokeWidth={46}'), 'webapp component: pd_wtp_ keys, >=42px targets, 46-unit hit strokes');
  const eng = read('files/site/walkpath.js');
  ok(eng === read('files/app/walkpath.js'), 'engines byte-identical site/app');
  ok(eng.includes('min-height:52px') && eng.includes('stroke-width="46"'), 'static engine: >=42px targets (52px buttons, 46-unit hit strokes)');
  const appData = read('files/app/data.js');
  ok(appData.includes('/*PD-KEYED-BEGIN:WTP*/') && appData.includes('const WALKPATH'), 'app data carries the WTP PD-KEYED span');
  const scrub = read('hidden_files/build-tooling/tier_scrub.py');
  const ball = read('hidden_files/build-tooling/build_all.py');
  ok(scrub.includes('scrub_walkpath_data') && ball.includes("'walkpath-data.js'"), 'tier scrub learned walkpath-data.js and build_all scrubs it');
  const allText = [lab, fi1, fi2, page, labPage, comp, eng].join('\n');
  ok(!/Table 1017|Table 1006/.test(allText), 'no code table is reproduced on any W5 surface');
}

console.log(`\n== pd_gold_w5: ${pass} passed, ${fail} failed ==`);
process.exit(fail ? 1 : 0);
