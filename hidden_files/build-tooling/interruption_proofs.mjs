/* TDOC-2 interruption matrix — played proofs for the CLIENT-ONLY surfaces
   (static timed, app timed, Lab runs). These engines carry no server
   state, so their interruption behavior is whatever the device does;
   the cells below CHARACTERIZE that behavior against the copy each
   surface actually prints (TDOC-2: every cell proven or named).

   Cells:
   ST-A  static timed — refresh/tab-close mid-run: is anything saved?
   ST-F  static timed — the clock: device-clock shifts vs tick counting
         (sleep/throttle stretch), and whether a stretch is ever noted.
   ST-D  static timed — two tabs: independent runs; the shared stores
         (miss pile / snapshot) merge or overwrite at finish.
   ST-C  static timed — network: the run needs none after page load.
   LAB-A Lab drill — refresh mid-run: autosave + resume, played.
   LAB-B Lab timed — resume: the queue resumes; the 90s clock restarts.
   APP-A app timed — app interruption mid-run: same family as ST-A.
   APP-F app timed — the clock counts ticks, same as the site's.
*/
import pkg from "jsdom";
const { JSDOM, requestInterceptor } = pkg;
import { readFileSync, existsSync } from "fs";
import { webcrypto } from "node:crypto";
import { join as pathJoin } from "path";

const VIEWS = "/home/hatch/workspace/tmp-build/views";
const MEMBER_KEY = readFileSync("/home/hatch/workspace/tmp-build/.vault-key", "utf8").trim();
const MIME = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".html": "text/html", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond, extra = "") {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name + (extra ? " — " + extra : "")); }
}
async function waitFor(fn, tries = 240) {
  for (let i = 0; i < tries; i++) { try { if (fn()) return true; } catch (e) {} await sleep(50); }
  return false;
}
/* A dom whose intervals are CAPTURED (never auto-fired) so the clock
   cells can fire exact tick counts while wall time (Date.now) is moved
   independently — the sleep/throttle simulation. Timeouts accelerate. */
function makeDom(root, html, page, seeds = {}) {
  const interceptor = requestInterceptor((request) => {
    const u = new URL(request.url);
    if (u.hostname !== "localhost") return new Response("", { status: 404 });
    const p = pathJoin(root, decodeURIComponent(u.pathname));
    if (!existsSync(p)) return new Response("", { status: 404 });
    const ext = p.slice(p.lastIndexOf("."));
    return new Response(readFileSync(p), { status: 200, headers: { "content-type": MIME[ext] || "application/octet-stream" } });
  });
  return new JSDOM(html, {
    url: `https://localhost/${page}`, resources: { interceptors: [interceptor] }, runScripts: "dangerously", pretendToBeVisual: true,
    beforeParse(window) {
      try { Object.defineProperty(window, "crypto", { value: webcrypto, configurable: true }); } catch (e) {}
      try { for (const [k, v] of Object.entries(seeds)) window.localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {}
      const realSet = window.setTimeout.bind(window);
      window.setTimeout = (fn, ms, ...rest) => realSet(fn, Math.min(ms ?? 0, 25), ...rest);
      window.__tickers = [];
      window.setInterval = (fn) => { window.__tickers.push(fn); return window.__tickers.length; };
      window.clearInterval = () => {};
      let fakeNow = Date.now();
      window.__fakeNow = () => fakeNow;
      window.__advanceNow = (sec) => { fakeNow += sec * 1000; };
      window.Date.now = () => fakeNow;
      window.HTMLElement.prototype.scrollIntoView = () => {};
    },
  });
}
function fireTicks(w, n) { const t = w.__tickers.slice(); for (let i = 0; i < n; i++) for (const fn of t) fn(); }
function harvestStorage(w) {
  const out = {};
  for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); out[k] = w.localStorage.getItem(k); }
  return out;
}
const J = (w, expr) => JSON.parse(w.eval(`JSON.stringify((${expr}))`));
async function waitRender(w, d, tiNext) {
  return waitFor(() => {
    if (w.eval("tfin")) return true;
    const bs = d.querySelectorAll("#tbody .optbtn");
    return w.eval("ti") === tiNext && bs.length > 0 && ![...bs].some((b) => b.disabled);
  }, 80);
}

/* ================= ST-A + ST-F + ST-C — site timed-test.html ============ */
{
  const root = `${VIEWS}/plus`;
  const html = readFileSync(`${root}/timed-test.html`, "utf8");
  check("ST-C: the timed page issues no fetch/XHR calls (post-load network need = none)",
    !/fetch\(|XMLHttpRequest/.test(html));
  const dom = makeDom(root, html, "timed-test.html");
  const w = dom.window, d = w.document;
  await waitFor(() => w.eval("typeof startTest") === "function" && w.eval("typeof TBANK") === "object");

  /* ST-F: the clock is a tick counter */
  w.eval("startTest(50, 7200, 'Exam Sim')");
  const stem0 = J(w, "tq[0].q");
  w.__advanceNow(3600); // device clock jumps an hour; zero ticks fire
  check("ST-F: a +1h device-clock shift moves the Sim clock by 0s (the clock never reads the device clock)",
    w.eval("tsec") === 7200, "tsec=" + w.eval("tsec"));
  w.__advanceNow(600); // 10 wall minutes pass while the tab is throttled/sleeps
  fireTicks(w, 60);    // …but only 60 one-second ticks ever run
  check("ST-F: 600s of wall time under throttle costs the run 60s (tick counting stretches the exam window)",
    w.eval("tsec") === 7140, "tsec=" + w.eval("tsec"));
  check("ST-F: the stretch is NOT recorded as a pause (tpauses stays 0 — the copy's paused=practice note never fires for it)",
    w.eval("tpauses") === 0 && w.eval("tpaused") === false);

  /* ST-A: answer work, then 'close the tab' (harvest + fresh dom) */
  for (let k = 0; k < 3; k++) {
    const ti = w.eval("ti");
    d.querySelectorAll("#tbody .optbtn")[0].click();
    await waitRender(w, d, ti + 1);
  }
  const store = harvestStorage(w);
  const keys = Object.keys(store);
  const runInStorage = keys.some((k) => (store[k] || "").includes(stem0));
  check("ST-A: 3 answers in, localStorage holds NO timed-run state (no key carries the run)",
    !runInStorage && !keys.some((k) => /timed|ttest|_run_/i.test(k)), "keys=" + keys.join(","));
  const dom2 = makeDom(root, html, "timed-test.html", store);
  const w2 = dom2.window, d2 = w2.document;
  await waitFor(() => w2.eval("typeof startTest") === "function");
  await sleep(150);
  const visibleText = (() => {
    const clone = d2.querySelector("main").cloneNode(true);
    clone.querySelectorAll("script,style").forEach((n) => n.remove());
    return clone.textContent;
  })();
  check("ST-A: after a reload with the same storage, no run is restored and no resume is offered (tbox hidden, ti=0)",
    d2.getElementById("tbox").style.display === "none" && w2.eval("ti") === 0 &&
    !/resumed|left off|in progress/i.test(visibleText),
    "display=" + d2.getElementById("tbox").style.display);
  dom.window.close(); dom2.window.close();
}

/* ================= ST-D — two tabs, shared stores at finish ============= */
{
  const root = `${VIEWS}/plus`;
  const html = readFileSync(`${root}/timed-test.html`, "utf8");
  async function playRun(seeds, wrongCount) {
    const dom = makeDom(root, html, "timed-test.html", seeds);
    const w = dom.window, d = w.document;
    await waitFor(() => w.eval("typeof startTest") === "function");
    w.eval("startTest(25, 1800, 'Member Sprint')");
    for (let k = 0; k < wrongCount; k++) {
      const ti = w.eval("ti");
      const q = J(w, "tq[ti]");
      d.querySelectorAll("#tbody .optbtn")[(q.a + 1) % q.o.length].click();
      await waitRender(w, d, ti + 1);
    }
    const bis = J(w, "tq.slice(0," + wrongCount + ").map(q=>'timed:'+q.bi)");
    w.eval("tend(false)");
    await waitFor(() => w.eval("tfin") === true, 60);
    const store = harvestStorage(w);
    dom.window.close();
    return { store, bis };
  }
  const run1 = await playRun({}, 2);
  const run2 = await playRun(run1.store, 3); // second tab inherits tab 1's storage, as a real second tab would
  const pile = JSON.parse(run2.store["pd_missdeck_v1"] || "{}");
  const pileKeys = Object.keys(pile.items || pile || {});
  const allMissed = [...run1.bis, ...run2.bis];
  check("ST-D: two tabs' runs are independent, and the shared miss pile keeps BOTH tabs' misses (addMisses merges by item)",
    allMissed.every((k) => pileKeys.some((pk) => pk.includes(k))) || allMissed.every((k) => JSON.stringify(pile).includes(k)),
    "pile=" + JSON.stringify(pile).slice(0, 160));
  const snap = JSON.parse(run2.store["pd_autopsy_fi2"] || "null");
  check("ST-D: the per-cert autopsy snapshot is last-finisher-wins (a named overwrite, not a merge)",
    !!snap && snap.runLabel === "Member Sprint", snap ? "label=" + snap.runLabel : "no snapshot");
}

/* ================= LAB-A / LAB-B — member lab.html ====================== */
{
  const root = `${VIEWS}/member`;
  const html = readFileSync(`${root}/lab.html`, "utf8");
  const dom = makeDom(root, html, "lab.html");
  const w = dom.window, d = w.document;
  const mount = () => d.getElementById("mount-pack-ladder");
  await waitFor(() => mount() && mount().querySelectorAll(".labmode").length > 0, 240);
  const modeBtn = (label) => [...mount().querySelectorAll(".labmode")].find((b) => b.textContent.trim().startsWith(label));
  modeBtn("Drill").click();
  await waitFor(() => !!mount().querySelector(".labprompt") && mount().querySelector(".labprompt").textContent.includes("Show me:"));
  const targetHot = () => mount().querySelector(".labhot .target")?.closest(".labhot");
  const otherHot = () => [...mount().querySelectorAll(".labhot")].find((b) => !b.querySelector(".target"));
  targetHot().click(); // one correct find
  await waitFor(() => (mount().querySelector(".labfeed")?.textContent || "").startsWith("✓"));
  otherHot().click(); // one miss — the run state must now be saved
  await sleep(60);
  const savedRaw = w.localStorage.getItem("pd_lab_run_v1:ladder");
  const saved = savedRaw ? JSON.parse(savedRaw) : null;
  check("LAB-A: a drill run autosaves to this device on every answer (pd_lab_run_v1:<pack>)",
    !!saved && saved.mode === "drill" && Array.isArray(saved.run.queue) && saved.run.found.length === 1,
    savedRaw ? savedRaw.slice(0, 140) : "nothing saved");
  const promptBefore = mount().querySelector(".labprompt").textContent;
  const store = harvestStorage(w);
  dom.window.close();

  const dom2 = makeDom(root, html, "lab.html", store);
  const w2 = dom2.window, d2 = w2.document;
  const mount2 = () => d2.getElementById("mount-pack-ladder");
  await waitFor(() => mount2() && mount2().querySelectorAll(".labmode").length > 0, 240);
  [...mount2().querySelectorAll(".labmode")].find((b) => b.textContent.trim().startsWith("Drill")).click();
  await waitFor(() => (mount2().querySelector(".labfeed")?.textContent || "").includes("Resumed"));
  check("LAB-A: after a refresh the drill resumes with the honest line ('Resumed where you left off — runs autosave on this device')",
    (mount2().querySelector(".labfeed")?.textContent || "").includes("Resumed where you left off"));
  check("LAB-A: the resumed run's head of queue matches the interrupted run's (same target prompt)",
    mount2().querySelector(".labprompt").textContent === promptBefore,
    "before=" + promptBefore + " after=" + mount2().querySelector(".labprompt").textContent);
  dom2.window.close();

  /* LAB-B: a timed run's queue resumes — its 90-second clock does not */
  const dom3 = makeDom(root, html, "lab.html");
  const w3 = dom3.window, d3 = w3.document;
  const mount3 = () => d3.getElementById("mount-pack-ladder");
  await waitFor(() => mount3() && mount3().querySelectorAll(".labhot").length > 0, 240);
  const ids = [...mount3().querySelectorAll(".labhot")].map((b) => b.dataset.id);
  dom3.window.close();
  const seeds = {
    "pd_lab_rec_v1": JSON.stringify({ ladder: { recallBest: 0.9 } }),
    "pd_lab_run_v1:ladder": JSON.stringify({ mode: "timed", run: { queue: ids.slice(0, 3), requeued: [], misses: 2, found: [ids[3]] } }),
  };
  const dom4 = makeDom(root, html, "lab.html", seeds);
  const w4 = dom4.window, d4 = w4.document;
  const mount4 = () => d4.getElementById("mount-pack-ladder");
  await waitFor(() => mount4() && mount4().querySelectorAll(".labmode").length > 0, 240);
  [...mount4().querySelectorAll(".labmode")].find((b) => b.textContent.trim().startsWith("Timed")).click();
  await waitFor(() => (mount4().querySelector(".labprompt")?.textContent || "").includes("Show me:"));
  const prompt4 = mount4().querySelector(".labprompt").textContent;
  check("LAB-B: a resumed Timed run restarts its clock at the full 90s (the queue resumes; the clock does not)",
    /^⏱ 90s/.test(prompt4) && (mount4().querySelector(".labfeed")?.textContent || "").includes("Resumed"),
    "prompt=" + prompt4);
  dom4.window.close();
}

/* ================= APP-A / APP-F — baked app demo.html ================== */
{
  const root = `${VIEWS}/app`;
  const html = readFileSync(`${root}/demo.html`, "utf8");
  async function unlock(seeds = {}) {
    const dom = makeDom(root, html, "demo.html", seeds);
    const w = dom.window, d = w.document;
    await waitFor(() => w.eval("typeof PDVaultInternals") === "object" && w.eval("typeof fcMark") === "function", 240);
    const encText = readFileSync(`${root}/vault.enc.json`, "utf8");
    const state = await w.eval(`PDVaultInternals.decryptGrant(${JSON.stringify(encText)}, { tier: "member", keys: { member: ${JSON.stringify(MEMBER_KEY)} } }).then(() => PDVault.state).catch((e) => "ERR:" + e.message)`);
    if (state !== "ready") throw new Error("app unlock failed: " + state);
    w.eval("pdKeyedBoot()");
    await waitFor(() => w.eval("typeof TBANK") === "object" && w.eval("typeof startTest") === "function", 240);
    return { dom, w, d };
  }
  const { dom, w, d } = await unlock();
  /* APP-F: tick counting, same family as the site's */
  w.eval("startTest(50, 7200, 'Exam Sim')");
  fireTicks(w, 30);
  check("APP-F: 30 ticks cost the app Sim 30s regardless of wall time (tick counter, device-clock never consulted)",
    w.eval("tsec") === 7170, "tsec=" + w.eval("tsec"));
  /* APP-A: answer, then 'the app is killed' — fresh dom, same storage */
  for (let k = 0; k < 2; k++) {
    const ti = w.eval("ti");
    d.querySelectorAll("#tbody .optbtn")[0].click();
    await waitRender(w, d, ti + 1);
  }
  const stem0 = J(w, "tq[0].q");
  const store = harvestStorage(w);
  const runInStorage = Object.keys(store).some((k) => (store[k] || "").includes(stem0));
  check("APP-A: 2 answers in, the app stores NO timed-run state (no key carries the run)",
    !runInStorage, "keys=" + Object.keys(store).join(",").slice(0, 160));
  dom.window.close();
  const again = await unlock(store);
  check("APP-A: after an app restart with the same storage, no timed run is restored or offered (fresh start state)",
    again.w.eval("ti") === 0 && again.w.eval("tfin") === false &&
    ![...again.d.querySelectorAll("#tbody .optbtn")].length,
    "ti=" + again.w.eval("ti"));
  again.dom.window.close();
}

console.log(`\n== INTERRUPTION PROOFS (client surfaces): ${pass} passed, ${fail} failed ==`);
process.exit(fail ? 1 : 0);
