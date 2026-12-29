
/* Shared Functional Interactive Engine Runtime (Session 20)
 * Distinct DOM widgets, scoring contracts, first-attempt tracking, duplicate-XP guard.
 */
(function (global) {
  function initAcademy(storageKey, exercises, svgMap) {
    let state = loadState();
    function loadState() {
      try {
        const raw = JSON.parse(localStorage.getItem(storageKey) || "{}");
        return {
          firstAttempt: raw.firstAttempt || {},
          completed: raw.completed || {},
          attempts: raw.attempts || {},
          xp: Number(raw.xp || 0),
        };
      } catch {
        return { firstAttempt: {}, completed: {}, attempts: {}, xp: 0 };
      }
    }
    function save() { localStorage.setItem(storageKey, JSON.stringify(state)); updateHud(); }
    function recordAttempt(ex, isCorrect, fbEl, customMsg) {
      const id = ex.lesson_code;
      state.attempts[id] = (state.attempts[id] || 0) + 1;
      if (!(id in state.firstAttempt)) state.firstAttempt[id] = isCorrect;
      let msg = customMsg || "";
      if (isCorrect) {
        if (!state.completed[id]) {
          state.completed[id] = true;
          state.xp += ex.xp;
          msg = (msg || "Passed.") + ` (+${ex.xp} XP awarded once)`;
        } else {
          msg = (msg || "Passed.") + " (Already completed — 0 duplicate XP)";
        }
        fbEl.className = "fb ok";
      } else {
        msg = (msg || "Not yet.") + " Remediation: " + ex.remediation;
        fbEl.className = "fb bad";
      }
      fbEl.textContent = msg;
      save();
      return isCorrect;
    }
    function updateHud() {
      const total = exercises.length;
      const done = Object.keys(state.completed).length;
      const firstOk = Object.values(state.firstAttempt).filter(Boolean).length;
      const hud = document.getElementById("hud-stats");
      if (hud) hud.textContent = `Completed: ${done}/${total} • First-Attempt Pass: ${firstOk}/${total} • Practice XP: ${state.xp}`;
    }

    function renderAll() {
      const grid = document.getElementById("academy-grid");
      if (!grid) return;
      grid.innerHTML = "";
      exercises.forEach(ex => {
        const card = document.createElement("article");
        card.className = "card" + (state.completed[ex.lesson_code] ? " solved" : "");
        card.dataset.lesson = ex.lesson_code;
        card.dataset.engine = ex.engine;
        card.innerHTML = `<div class="meta"><span>${ex.lesson_code} • ${ex.difficulty}</span><span class="pill">${ex.engine.replace(/_/g," ")}</span></div>
          <h2 style="font-size:1rem;margin:0;">${ex.title}</h2>
          <p style="font-size:0.86rem;margin:0;color:#cbd5e1;">${ex.prompt}</p>
          <div class="widget"></div>
          <div class="fb-slot" aria-live="polite"></div>`;
        const w = card.querySelector(".widget");
        const fb = card.querySelector(".fb-slot");
        const onDone = (ok, msg) => {
          const r = recordAttempt(ex, ok, fb, msg);
          if (r) card.classList.add("solved");
        };
        buildEngineWidget(ex, w, onDone, svgMap);
        grid.appendChild(card);
      });
      updateHud();
    }

    function buildEngineWidget(ex, w, onDone, svgs) {
      const p = ex.payload;
      if (ex.engine === "calculation" || ex.engine === "measurement") {
        w.innerHTML = `<label for="in-${ex.lesson_code}">${p.input_label || "Enter calculated value"} (${p.unit})</label>
          <input id="in-${ex.lesson_code}" type="number" step="any" placeholder="Numeric value" />
          ${p.formula_hint ? `<div style="font-size:0.76rem;color:#94a3b8;margin:4px 0;">Formula: ${p.formula_hint}</div>` : ""}
          <button class="btn" type="button">Check Calculation</button>`;
        w.querySelector("button").addEventListener("click", () => {
          const val = parseFloat(w.querySelector("input").value);
          if (isNaN(val)) return onDone(false, "Enter a valid number.");
          const ok = Math.abs(val - p.expected) <= (p.tolerance || 0.5);
          onDone(ok, ok ? `Verified: ${val} ${p.unit} (target ${p.expected} ${p.unit}).` : `Got ${val} ${p.unit}; expected ${p.expected} ± ${p.tolerance || 0.5} ${p.unit}.`);
        });
      } else if (ex.engine === "sequencing") {
        let order = [...p.initial_order];
        const draw = () => {
          w.innerHTML = "";
          order.forEach((step, idx) => {
            const row = document.createElement("div");
            row.className = "seq-item";
            row.innerHTML = `<span>${idx + 1}. ${step}</span><span style="display:flex;gap:4px;"><button class="btn-ghost" data-dir="-1" type="button" aria-label="Move up">↑</button><button class="btn-ghost" data-dir="1" type="button" aria-label="Move down">↓</button></span>`;
            row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
              const ni = idx + parseInt(b.dataset.dir, 10);
              if (ni >= 0 && ni < order.length) {
                [order[idx], order[ni]] = [order[ni], order[idx]];
                draw();
              }
            }));
            w.appendChild(row);
          });
          const sub = document.createElement("button");
          sub.className = "btn"; sub.type = "button"; sub.textContent = "Verify Sequence";
          sub.addEventListener("click", () => {
            const ok = order.every((s, i) => s === p.correct_order[i]);
            onDone(ok, ok ? "Exact procedural sequence verified." : "Sequence out of order.");
          });
          w.appendChild(sub);
        };
        draw();
      } else if (ex.engine === "document_review") {
        w.innerHTML = p.records.map((rec, i) => `<label class="chk-row"><input type="checkbox" data-i="${i}" style="width:auto;" /><span>${rec}</span></label>`).join("") +
          `<button class="btn" type="button" style="margin-top:6px;">Submit Audit Findings</button>`;
        w.querySelector("button").addEventListener("click", () => {
          const picked = Array.from(w.querySelectorAll("input:checked")).map(x => parseInt(x.dataset.i, 10)).sort((a,b)=>a-b);
          const want = [...p.deficient_indices].sort((a,b)=>a-b);
          const ok = picked.length === want.length && picked.every((v, i) => v === want[i]);
          onDone(ok, ok ? "All record deficiencies correctly flagged." : `Flagged ${picked.length} item(s); expected exact ${want.length} deficient record(s).`);
        });
      } else if (ex.engine === "code_navigation") {
        w.innerHTML = `<label>Code Family</label><select class="cn-fam">${p.families.map(f=>`<option value="${f}">${f}</option>`).join("")}</select>
          <label style="margin-top:6px;">Edition / Section Reference</label><select class="cn-sec">${p.sections.map(s=>`<option value="${s}">${s}</option>`).join("")}</select>
          <button class="btn" type="button" style="margin-top:8px;">Verify Code Citation</button>`;
        w.querySelector("button").addEventListener("click", () => {
          const fam = w.querySelector(".cn-fam").value;
          const sec = w.querySelector(".cn-sec").value;
          const ok = fam === p.correct_family && sec === p.correct_section;
          onDone(ok, ok ? `Verified citation: ${fam} — ${sec}.` : "Incorrect family or section reference.");
        });
      } else if (ex.engine === "report_preparation" || ex.engine === "multi_stage_capstone") {
        w.innerHTML = `<label>Location (Side A–D)</label><select class="rp-side" aria-label="Location (Side A–D)"><option>Side A</option><option>Side B</option><option>Side C</option><option>Side D</option></select>
          <label style="margin-top:6px;">Objective Finding &amp; Citation</label><textarea class="rp-txt" aria-label="Objective Finding &amp; Citation" rows="2" placeholder="State observable facts, code authority, and corrective deadline..."></textarea>
          <button class="btn" type="button" style="margin-top:8px;">Validate Report Draft</button>`;
        w.querySelector("button").addEventListener("click", () => {
          const side = w.querySelector(".rp-side").value;
          const txt = w.querySelector(".rp-txt").value.trim().toLowerCase();
          const hasSide = side === p.required_side;
          const hasTerms = p.required_keywords.every(k => txt.includes(k.toLowerCase()));
          const ok = hasSide && hasTerms && txt.length >= 20;
          onDone(ok, ok ? `Report draft validated for ${side}.` : `Include ${p.required_side} and factual terms: ${p.required_keywords.join(", ")}.`);
        });
      } else if (ex.engine === "interactive_diagram" || ex.engine === "equipment_recognition") {
        const svgHtml = svgs[p.svg_file] || "";
        w.innerHTML = `<div style="border:1px solid #26334d;border-radius:8px;overflow:hidden;margin-bottom:8px;">${svgHtml}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${p.hotspots.map((h, i)=>`<button class="btn-ghost hs-btn" data-i="${i}" type="button">${h}</button>`).join("")}</div>`;
        w.querySelectorAll(".hs-btn").forEach(b => b.addEventListener("click", () => {
          const ok = parseInt(b.dataset.i, 10) === p.correct_index;
          onDone(ok, ok ? `Identified target region: ${p.hotspots[p.correct_index]}.` : "Incorrect diagram region.");
        }));
      } else if (ex.engine === "branching") {
        let stage = 0;
        const drawBranch = () => {
          const step = p.stages[stage];
          w.innerHTML = `<div style="font-size:0.84rem;margin-bottom:6px;"><strong>Step ${stage + 1}/${p.stages.length}:</strong> ${step.prompt}</div>` +
            step.choices.map((c, i) => `<button class="btn-ghost br-btn" data-i="${i}" type="button" style="display:block;width:100%;text-align:left;margin-bottom:5px;">${c.label}</button>`).join("");
          w.querySelectorAll(".br-btn").forEach(b => b.addEventListener("click", () => {
            const c = step.choices[parseInt(b.dataset.i, 10)];
            if (!c.ok) return onDone(false, c.consequence);
            if (stage + 1 < p.stages.length) {
              stage += 1;
              drawBranch();
            } else {
              onDone(true, c.consequence);
            }
          }));
        };
        drawBranch();
      }
    }

    document.getElementById("btn-reset")?.addEventListener("click", () => {
      localStorage.removeItem(storageKey);
      state = { firstAttempt: {}, completed: {}, attempts: {}, xp: 0 };
      renderAll();
    });
    renderAll();
  }
  global.TPD_ENGINES = { initAcademy };
})(window);
