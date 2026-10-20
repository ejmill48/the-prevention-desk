#!/usr/bin/env python3
"""Generate site/flashcards.html — per-cert flashcard decks.
Free decks = THE canonical 15-question sample for each cert (Foundation fix
F-07, Oct 17, 2026): the decks render the packdata sidecars that
build_pack.py draws from the masters — the same 15 the sample pack pages
and the app diagnostic play. One sample per cert, on every surface; this
generator no longer makes its own draw. Front: stem. Back: correct answer +
why + citation. Know it / Still learning sorting with a review pass."""
import json, os, sys

GOAL = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products'
SITE = GOAL + '/files/site/'
PACKDATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'packdata')

CERTS = [
    ('fi2', 'ICC Fire Inspector II', '#B3271E'),
    ('fi1', 'ICC Fire Inspector I', '#E4572E'),
    ('cfi', 'NFPA Certified Fire Inspector', '#2563EB'),
    ('ff1', 'Firefighter I', '#E39B2D'),
    ('ff2', 'Firefighter II', '#3E5C7A'),
    ('emt', 'NREMT EMT', '#0E7C7B'),
]

decks = {}
for slug, name, color in CERTS:
    sample = json.load(open(os.path.join(PACKDATA, slug + '.json')))
    assert len(sample) == 15, (slug, len(sample))
    decks[slug] = {
        'name': name, 'color': color,
        'cards': [{'d': q['domain'], 'q': q['stem'], 'a': q['options'][q['answerIndex']],
                   'w': q['why'] or '', 'c': (q['citation'] or '').split('⚠️')[0].strip()} for q in sample],
    }
    print(slug, 'deck:', len(decks[slug]['cards']), 'cards — canonical sample (packdata)')

# page chrome copied from a current site page so the header/footer match exactly
prof = open(SITE + 'profile.html').read()
header = prof[prof.index('<header'):prof.index('</header>') + len('</header>')]
# Fix Loop A (Oct 17, 2026): the tabs + certbar navs sit between </header> and
# <main in the standard chrome — copy them too, so this page carries the full
# site chrome (funnel orientation) like every other page.
subnav = prof[prof.index('</header>') + len('</header>'):prof.index('<main')]
footer = prof[prof.index('<footer'):prof.index('</footer>') + len('</footer>')]

data = json.dumps(decks, ensure_ascii=False).replace('</script', '<\\/script')

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Flashcards — The Prevention Desk</title><meta name="description" content="Flashcard decks for every certification track: flip the card, get the answer, the why, and the source citation. Free sample decks; full decks with PLUS."><link rel="stylesheet" href="styles.css"><link rel="icon" type="image/png" href="favicon.png"><link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#B3271E"></head><body><a class="skip-link" href="#main-content">Skip to main content</a>{header}{subnav}<main id="main-content">
<section><h1>🃏 Flashcards</h1><p style="max-width:680px;color:var(--slate)">The fastest reps at the Desk. Pick your track, flip the card, and sort honestly — <b>Know it</b> or <b>Still learning</b>. Every card's back carries the answer, the why, and the citation, because a flashcard that can't show its source is just a rumor. Free decks are the 15-card sample draw from each bank. <b>Members play the decks free</b> — the Desk List is a free account.</p>
<p style="max-width:680px;color:var(--slate)">Still-learning cards resurface in 1 day, then 3 days, then 7 — and a card you know cold at its review graduates off the schedule. Due cards lead the deck when their day comes.</p>
<div data-lock="member"><div class="live">
<div class="fc-picker" id="fcPicker"></div>
<div class="fc-stage" id="fcStage" style="display:none">
<p class="fc-meta"><span id="fcDeckName"></span> · <span id="fcCount"></span></p>
<div class="fc-card" id="fcCard" tabindex="0" role="button" aria-label="Flashcard. Press Enter to flip the card." onkeydown="if(event.key==='Enter'||event.key===' '){{event.preventDefault();document.getElementById('fcFlip').click();}}"><div class="fc-inner" id="fcInner">
<div class="fc-face fc-front"><span class="fc-domain" id="fcDomain"></span><p class="fc-q" id="fcQ"></p><p class="fc-hint">Tap the card or hit Flip to see the answer</p></div>
<div class="fc-face fc-back"><span class="fc-domain">Answer</span><p class="fc-a" id="fcA"></p><p class="fc-w" id="fcW"></p><p class="fc-c" id="fcC"></p></div>
</div></div>
<div class="fc-controls"><button class="gbtn alt" id="fcFlip">Flip card</button><button class="gbtn" id="fcKnow" style="display:none">✓ Know it</button><button class="gbtn warn" id="fcLearn" style="display:none">↻ Still learning</button></div>
<p class="fc-score" id="fcScore" role="status" aria-live="polite"></p>
</div>
<div class="fc-done" id="fcDone" style="display:none"><h3>Deck complete</h3><p id="fcSummary" role="status" aria-live="polite"></p><p><button class="gbtn" id="fcAgain">Restart this deck</button> <button class="gbtn alt" id="fcReview" style="display:none">Review the Still-learning pile</button></p></div>
<div class="card" style="margin-top:18px"><span class="status">Desk Marks</span><h3>🛡️ Your service record at the Desk</h3><p style="color:var(--slate)">Marks fill in as the work lands and never un-earn. Clear a full deck into the Know pile and the Deck Cleared mark lands here.</p><ul class="marks-strip" id="fcMarks"></ul></div>
</div></div>
</section>
<section id="missdesk"><h2>↻ Due at the Desk — your missed questions</h2><p style="max-width:680px;color:var(--slate)">Every miss from every graded run — samples, Sprints, sims, the mini-exam — lands here automatically (IBS-5), with its SOURCE CHECK rationale, on the same ladder as the decks: due tomorrow, then +3 days, then +7, and a question graduates only on a correct re-answer at its due day. No manual step — the run files its own misses.</p>
<div data-lock="member"><div class="live"><div class="card"><div id="missReview"></div></div></div><p class="locknote">🔒 Members only — become a member (free, just your email) to work the miss pile. Your runs file their misses either way; the review run is a member shelf.</p></div>
</section>
<section><div class="joinband"><h2>Your piles, kept</h2><p>Piles save on this device — join free for the member library, where your decks, saved sample packs, and Desk Check reports live in your account.</p><p><a class="btn" href="profile.html">Join free</a></p></div></section>
<section><div data-lock="plus"><div class="live"><h2>Full-bank decks</h2><p>Every track's complete bank as flashcards — every card, every domain, with the same answer + why + citation on every back. PLUS members flip the full decks here; packet owners get their track's deck in the Exam System.</p></div></div></section>
<section><h2>How to use these well</h2><div class="cards"><div class="card"><h3>Sort honestly</h3><p>"Know it" means you could say the answer out loud before flipping — not that it looks familiar after. Familiarity is how people fail open-book exams slowly.</p></div><div class="card"><h3>Little and often</h3><p>One deck is five minutes. Two decks a day beats a Sunday cram — spaced reps are the whole point of cards.</p></div><div class="card"><h3>Chase the citation</h3><p>On the real exam the book is open — the skill is finding it fast. When a card stumps you, open the cited section before you move on.</p></div></div></section>
</main>{footer}<script>var FC_DECKS={data};</script><script src="retention.js"></script><script src="missdeck.js"></script><script src="flashcards.js"></script><script>if(window.PDMiss)PDMiss.mountReview(document.getElementById('missReview'),{{}});</script><script>if('serviceWorker' in navigator){{navigator.serviceWorker.register('sw.js').catch(function(){{}})}}</script></body></html>'''

open(SITE + 'flashcards.html', 'w').write(html)
print('wrote flashcards.html', len(html))
