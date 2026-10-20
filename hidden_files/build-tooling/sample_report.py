#!/usr/bin/env python3
"""Published sample Desk Check reports — Proof Plan Build B (§3B).

The artifact on a page is rendered from the data below, and the data below is
transcribed from the dated run record in the goal's hidden_files/:

  ff1 -> 'Sample Report Run Record - FF-I (static) - 2026-10-17.md'
         (the static site's own run of the static sample; the webapp surface
         has a different 15-question selection and its own run record —
         'Sample Report Run Record - FF-I - 2026-10-17.md', Webapp Lead)
  emt -> 'Sample Report Run Record - EMT (static) - 2026-10-17.md'
         (regenerated Oct 17, 2026 after Assembly A + Wave 1 integration
         changed the bank to 90 and re-drew the sample; the webapp surface
         carries its own run in 'Sample Report Run Record - EMT - 2026-10-17.md')

REGENERABILITY RULE (§3B): same recorded answers into the current diagnostic
-> same report out. If the sample or the report template changes, the data
here is regenerated from the record in the same build, or the artifact comes
down until it is. Hand-editing these numbers is falsification (Proof Plan §4,
R3's logic) — numbers change only by re-running and updating the record.

A cert with no completed run record has NO entry in REPORTS and renders
nothing — placement machinery can be live while the artifact waits for its
run (that was the EMT state until the bank-parser fix landed, the pipeline
rebuilt, and the EMT run was taken on Oct 17, 2026).
"""

CAPTION = 'A sample Desk Check report from a real run of the free 15-question diagnostic. Take the sample and your report is built from your answers.'
LEADS = {
    'cert': 'A real Desk Check report — from a run of the free 15-question sample on this page:',
    'buy': 'A real Desk Check report — from a run of the free 15-question sample:',
}
CHIP = 'SAMPLE REPORT'

REPORTS = {
    'ff1': dict(
        cert_name='Firefighter I',
        score=10, total=15,
        verdict='Close. The breakdown below is your study map.',
        rows=[
            ('Area 1 — Fire Department Organization & Communication', 1, 1),
            ('Area 2 — Fire Behavior', 2, 2),
            ('Area 3 — Building Construction', 0, 1),
            ('Area 4 — PPE & SCBA', 0, 1),
            ('Area 5 — Ladders', 0, 1),
            ('Area 6 — Hose, Water Supply & Fire Streams', 0, 2),
            ('Area 7 — Ventilation', 1, 1),
            ('Area 8 — Search & Rescue', 1, 1),
            ('Area 9 — Fire Suppression, Overhaul & Salvage', 1, 1),
            ('Area 10 — Forcible Entry Basics', 1, 1),
            ('Area 11 — Ropes & Knots', 1, 1),
            ('Area 12 — Hazardous Materials Awareness Interface', 1, 1),
            ('Area 13 — Fire & Life-Safety Basics', 1, 1),
        ],
        strong=('Area 1 — Fire Department Organization & Communication', 1, 1),
        weak=('Area 6 — Hose, Water Supply & Fire Streams', 0, 2),
        run_record='Sample Report Run Record - FF-I (static) - 2026-10-18.md',
        run_date='Oct 18, 2026',
    ),
    'emt': dict(
        cert_name='NREMT EMT',
        score=10, total=15,
        verdict='Close. The breakdown below is your study map.',
        rows=[
            ('Primary Assessment', 6, 6),
            ('Patient Treatment & Transport', 2, 3),
            ('Operations', 1, 2),
            ('Secondary Assessment', 1, 1),
            ('Scene Size-Up & Safety', 0, 3),
        ],
        strong=('Primary Assessment', 6, 6),
        weak=('Scene Size-Up & Safety', 0, 3),
        run_record='Sample Report Run Record - EMT (static) - 2026-10-18.md',
        run_date='Oct 18, 2026',
    ),
}


def report_html(slug, context='cert'):
    """The §3B artifact for a cert, or '' when no run record exists yet."""
    r = REPORTS.get(slug)
    if not r:
        return ''
    rows = ''.join(
        f'<p style="margin:2px 0">{d}: <b>{a} / {t}</b></p>' for (d, a, t) in r['rows'])
    alt = (f"Sample Desk Check report — {r['cert_name']} free sample diagnostic: "
           f"score {r['score']} of {r['total']}; verdict Close; "
           f"strongest area {r['strong'][0]}, {r['strong'][1]} of {r['strong'][2]}; "
           f"weakest area {r['weak'][0]}, {r['weak'][1]} of {r['weak'][2]}.")
    return (
        f'<div class="samplereport" style="margin-top:18px">'
        f'<p style="max-width:680px;color:var(--slate)">{LEADS[context]}</p>'
        f'<figure class="card" role="img" aria-label="{alt}" style="margin:0">'
        f'<span style="display:inline-block;background:#FDF3E0;border:1px solid var(--amber);color:var(--ink);border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700">{CHIP}</span>'
        f'<p><b>📊 Your diagnostic report — the Desk Check verdict</b></p>'
        f'<p><b>Sample complete: {r["score"]} of {r["total"]}.</b> {r["verdict"]}</p>'
        f'<p style="color:var(--slate)">A 15-question sample diagnostic — a snapshot, not a prediction.</p>'
        f'<div>{rows}</div>'
        f'<p>Weakest domain: <b>{r["weak"][0]}</b> — that is where the next study hour goes.</p>'
        f'</figure>'
        f'<p style="color:var(--slate);font-size:14px;margin-top:8px">{CAPTION}</p>'
        f'</div>'
    )
