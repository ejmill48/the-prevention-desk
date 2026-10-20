#!/usr/bin/env python3
"""Teaser registry — the 36 CERTQ/TRACKQ questions under the bank regime
(Foundation fix F-06, Oct 17, 2026).

The cert-page teasers (cert_questions.QUESTIONS, site) and their app twin
(TRACKQ, files/app/data.js keyed block) were a seventh, unbanked question
set: no IDs, no citation fields, no review state — invisible to every bank
census (Foundation Review NEW-3). This script registers them as a NAMED SET:

- every teaser gets a stable ID (teaser-<cert>-<nn>) and a citation field
  (extracted from its note where the note carries a code reference; null
  where it does not — never invented);
- review state comes from the review overlay (teaser_review.json, beside
  this script): an item with no overlay entry is stamped
  "held-unreviewed" — registration is NOT a vetting.

ACCURACY PASS — Oct 18, 2026: Eric delegated the questions packets
("do your recommendation for the questions"), and the SME pass recorded
in teaser_review.json reviewed all 36 teasers against their governing
sources. Items the overlay marks reviewed carry that state here, with the
reviewer, date, and final citation (completed where the governing source
gives one; null where none governs — never invented). Eric's item-level
reversal stays open; nothing is deployed and the pass is reversible
pre-launch. The set is still not part of any bank, is not counted in any
bank size, and is in neither the QOTD pool nor the tutor corpus.

Re-run after any edit to cert_questions.py or the TRACKQ block. The output
(teaser_registry.json, beside this script) is the census artifact; a copy
lives in hidden_files/build-tooling/ with the rest of the tooling.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products'

from cert_questions import QUESTIONS  # CERTQ

def extract_citation(note):
    m = re.search(r'(20\d\d\s+(?:IFC|IBC)\s+§[\d.]+)', note)
    if m:
        return m.group(1).rstrip('.')
    m = re.search(r'\b(NFPA\s+\d+)\b', note)
    if m:
        return m.group(1)
    m = re.search(r'\b(IFC|IBC)\s+§([\d.]+)', note)
    if m:
        return f'2021 {m.group(1)} §{m.group(2)}'
    m = re.search(r'\b(IFC|IBC)\s+Ch(?:apter)?\s+(\d+)', note)
    if m:
        return f'2021 {m.group(1)} Ch. {m.group(2)}'
    return None

# Review overlay (teaser_review.json): the SME accuracy pass record. An
# item listed there is reviewed; its citation there is FINAL (a completed
# citation, or null where no code section governs — never invented).
REVIEW = {}
_review_path = os.path.join(HERE, 'teaser_review.json')
if os.path.exists(_review_path):
    REVIEW = json.load(open(_review_path))

# TRACKQ: the app twin, inside the PD-KEYED block of files/app/data.js.
src = open(GOAL + '/files/app/data.js').read()
m = re.search(r'/\*PD-KEYED-BEGIN:TRACKQ\*/.*?const TRACKQ = (\{.*\})\s*;\s*/\*PD-KEYED-END:TRACKQ\*/',
              src, re.S)
assert m, 'TRACKQ block not found in files/app/data.js'
TRACKQ = json.loads(m.group(1))

entries, problems = [], []
for cert, qs in QUESTIONS.items():
    twin = TRACKQ.get(cert, [])
    if [q['q'] for q in twin] != [q[0] for q in qs]:
        problems.append(f'{cert}: CERTQ/TRACKQ stem sets differ')
    for i, (stem, options, answer, note) in enumerate(qs, 1):
        entry = {
            'id': f'teaser-{cert}-{i:02d}', 'cert': cert, 'stem': stem,
            'options': options, 'answerIndex': answer, 'note': note,
            'citation': extract_citation(note),
            'reviewStatus': 'held-unreviewed'}
        ov = REVIEW.get('items', {}).get(entry['id'])
        if ov:
            entry['reviewStatus'] = 'reviewed'
            entry['disposition'] = ov['disposition']
            if 'citation' in ov:
                entry['citation'] = ov['citation']
            entry['reviewedBy'] = REVIEW['pass']['reviewer']
            entry['reviewDate'] = REVIEW['pass']['date']
        entries.append(entry)

_n_reviewed = sum(1 for e in entries if e['reviewStatus'] == 'reviewed')
if _n_reviewed == len(entries):
    _status = ('REVIEWED — SME accuracy pass completed Oct 18, 2026 under '
               'Eric\'s delegation of the questions packets (item-level '
               'reversal stays open; nothing deployed, reversible '
               'pre-launch). Still not part of any bank; not counted in '
               'any bank size; not in the QOTD pool or the tutor corpus.')
else:
    _status = ('HELD — registered, UNREVIEWED in part '
               f'({_n_reviewed}/{len(entries)} reviewed). Not part of any '
               'bank; not counted in any bank size; not in the QOTD pool '
               'or the tutor corpus.')
registry = {
    'set': 'CERTQ/TRACKQ cert-page teasers',
    'status': _status,
    'reviewPass': REVIEW.get('pass'),
    'count': len(entries),
    'questions': entries,
}
out = os.path.join(HERE, 'teaser_registry.json')
json.dump(registry, open(out, 'w'), indent=1, ensure_ascii=False)
print(f'registered {len(entries)} teasers -> {out}')
print('citations populated:', sum(1 for e in entries if e['citation']),
      '/', len(entries))
print('reviewStatus values:', set(e['reviewStatus'] for e in entries))
print('dispositions:', {d: sum(1 for e in entries if e.get('disposition') == d)
                         for d in ('pass', 'corrected', 'held')})
if problems:
    print('PROBLEMS:', problems); sys.exit(1)
print('CERTQ/TRACKQ stem sets identical per cert: yes')
