#!/usr/bin/env python3
"""Write site/study-plan.html — the interactive 8-week FI-II study plan.
Grounded in the Study Guide Outline (15 chapters / 5 parts, domain weights
36/22/22/20) and its week mapping. Week 1 is open to everyone (the sample);
Weeks 2–8 sit in the member library, per the members-page design.
Progress persists in the browser (localStorage) — accounts make it portable."""
GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products'
SITE = GOAL + '/files/site/'

prof = open(SITE + 'profile.html').read()
header = prof[prof.index('<header'):prof.index('</header>') + len('</header>')]
# Fix Loop A (Oct 17, 2026): the tabs + certbar navs sit between </header> and
# <main in the standard chrome — copy them too, so this page carries the full
# site chrome (funnel orientation) like every other page.
subnav = prof[prof.index('</header>') + len('</header>'):prof.index('<main')]
footer = prof[prof.index('<footer'):prof.index('</footer>') + len('</footer>')]

WEEKS = [
    (1, 'Foundations + the heaviest domain', [
        'Read Chapter 1 — Fire apparatus access, water supply, premises identification',
        'Read Chapter 4 — Means of Egress I: occupant load and number of exits',
        'Tab your IFC: Chapters 5, 10, and 50 get tabs this week',
        'Work the <a href="sample-pack.html">free sample pack</a> — log every miss in an error log',
        'Flip the <a href="flashcards.html?deck=fi2">FI-II flashcard deck</a> twice through',
    ]),
    (2, 'Systems + egress, continued', [
        'Read Chapter 2 — Automatic sprinklers and standpipes',
        'Read Chapter 5 — Means of Egress II: arrangement of the exit system',
        'Play the Exam 67 Sprint game on the FI-II page until you clear 5 of 6',
        'Re-run last week\'s error-log questions from the code book, open-book',
    ]),
    (3, 'Alarms, extinguishers, and the catch-alls', [
        'Read Chapter 3 — Fire alarm, detection, and portable extinguishers',
        'Read Chapter 6 — Interior finish, general precautions, impaired systems',
        'Lookup drill: time yourself finding 10 sections in under 10 minutes',
        'Flashcards: full deck, then re-run only your Still-learning pile',
    ]),
    (4, 'Occupancies week (Domain 2 · 22%)', [
        'Read Chapter 7 — Occupancy classification masterclass',
        'Read Chapter 8 — Mixed, accessory, and incidental uses; height and area',
        'Read Chapter 9 — Construction types and fire-resistance ratings',
        'Drill the occupancy groups until classification is reflexive (A through U)',
    ]),
    (5, 'Materials and processes (Domain 3 · 22%)', [
        'Read Chapter 10 — Hazardous materials: classification, MAQs, control areas',
        'Read Chapter 11 — Material-specific chapters survey (IFC Chapters 51–67)',
        'Read Chapter 12 — Special operations and processes',
        'Flashcards + sample pack again — compare your misses to Week 1\'s error log',
    ]),
    (6, 'Administration and enforcement (Domain 4 · 20%)', [
        'Read Chapter 13 — Authority, permits, and the inspection process',
        'Read Chapter 14 — Enforcement: violations, appeals, stop work, unsafe conditions',
        'Full tab-and-highlight pass: your book should now open where you think',
        'Take the Member Sprint on the Timed Test page — target 20 of 25 or better',
    ]),
    (7, 'Exam execution', [
        'Read Chapter 15 — Timed practice exams and the error log system',
        'First full Exam Sim (PLUS): 50 questions, 2 hours, no pausing',
        'Error-log review: every miss gets a code-book lookup, not just a re-read',
        'Re-drill your weakest domain with its flashcards and game',
    ]),
    (8, 'Pass week', [
        'Second full Exam Sim — target: at or above the scaled-75 line with time to spare',
        'Light review only: error log + Still-learning pile, nothing new',
        'Work the Exam Day Checklist (Members page) the night before',
        'Book — or sit — Exam 67. You have done the reps; trust the tabs',
    ]),
]

def week_html(n, title, tasks):
    lis = ''.join(
        f'<li><label><input type="checkbox" class="planbox" data-k="w{n}t{i}"> {t}</label></li>'
        for i, t in enumerate(tasks))
    return (f'<div class="card plan-week"><span class="status">Week {n} of 8</span>'
            f'<h3>Week {n} — {title}</h3><ul class="planlist">{lis}</ul></div>')

weeks1 = week_html(*WEEKS[0])
weeks_rest = ''.join(week_html(*w) for w in WEEKS[1:])

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>The 8-Week Tour — FI-II Study Plan — The Prevention Desk</title><meta name="description" content="The interactive 8-week study plan for ICC Fire Inspector II (Exam 67): chapters, drills, flashcards, and timed exams in the order that passes. Week 1 free; the full plan is member content."><link rel="stylesheet" href="styles.css"><link rel="icon" type="image/png" href="favicon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#B3271E"></head><body><a class="skip-link" href="#main-content">Skip to main content</a>{header}{subnav}<main id="main-content">
<section><h1>🗓️ The 8-Week Tour — FI-II Study Plan</h1><p style="max-width:680px;color:var(--slate)">Exam 67, taken apart in the order that passes: the heaviest domain first (General Provisions, 36%), occupancies and materials at full weeks of their own, and two full timed simulations before exam day. Check tasks off as you finish them — your progress saves on this device. <b>Week 1 is open to everyone; the full plan is member content.</b></p>
<div class="plan-progress"><div class="plan-bar" id="planBar" role="progressbar" aria-label="Study plan progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="planFill"></div></div><p id="planText" role="status" aria-live="polite">0 of 33 tasks done</p></div></section>
<section><h2>Week 1 — open to everyone</h2>{weeks1}</section>
<section><h2>Weeks 2–8 — the full plan</h2><div data-lock="member"><div class="live"><div class="cards">{weeks_rest}</div></div></div></section>
<section><h2>The rules of the plan</h2><div class="cards"><div class="card"><h3>Short beats long</h3><p>Five 45-minute sessions a week beat one five-hour Sunday. The plan assumes a working adult's calendar — because its author has one.</p></div><div class="card"><h3>The error log is the plan</h3><p>Every miss, everywhere — packs, games, sims — goes in the log with its citation. Weeks 7–8 are mostly the log coming back at you.</p></div><div class="card"><h3>Open book is a skill</h3><p>Exam 67 lets you bring the code. The winners aren't the ones who memorized it — they're the ones who can find anything in it in under a minute.</p></div></div></section>
</main>{footer}<script>
(function(){{
  var boxes=document.querySelectorAll('.planbox');
  var KEY='pd_plan_fi2';
  var saved={{}};
  try{{ saved=JSON.parse(localStorage.getItem(KEY)||'{{}}'); }}catch(e){{}}
  function render(){{
    var done=0;
    boxes.forEach(function(b){{ b.checked=!!saved[b.getAttribute('data-k')]; if(b.checked)done++; }});
    var pct=(boxes.length?Math.round(done/boxes.length*100):0);document.getElementById('planFill').style.width=pct+'%';document.getElementById('planBar').setAttribute('aria-valuenow',pct);
    document.getElementById('planText').textContent=done+' of '+boxes.length+' tasks done';
  }}
  boxes.forEach(function(b){{ b.addEventListener('change',function(){{ saved[b.getAttribute('data-k')]=b.checked; try{{ localStorage.setItem(KEY,JSON.stringify(saved)); }}catch(e){{}} render(); }}); }});
  render();
}})();
</script><script>if('serviceWorker' in navigator){{navigator.serviceWorker.register('sw.js').catch(function(){{}})}}</script></body></html>'''

open(SITE + 'study-plan.html', 'w').write(html)
total = sum(len(w[2]) for w in WEEKS)
print('wrote study-plan.html | weeks:', len(WEEKS), '| tasks:', total)
