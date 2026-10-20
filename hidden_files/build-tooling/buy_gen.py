#!/usr/bin/env python3
"""Generate buy.html — the purchase-options page. Every Buy button on the site
lands here with ?item=<key>: price, PLUS price, bundle/upgrade options, and a
checkout button that honestly explains checkout opens at launch (merchant-of-record partner, vendor-neutral copy)."""
import json
import sys as _sys; _sys.path.insert(0, '/home/hatch/workspace/tmp-build')
from sample_report import report_html as _report_html

SITE = '/home/hatch/workspace/goals/side-business-red-tag-prep-exam-products/files/site/'
# Amazon Associates tag — EMPTY until Eric's Associates account exists (launch sitting).
# With no tag, Amazon links are plain ISBN searches and earn nothing; the affiliate
# disclosure on kit-fi2.html describes the program, so the tag MUST be set (or the
# disclosure adjusted) before that page deploys. Same dormant pattern as analytics.js.
AMAZON_TAG = ''
def amz(isbn_digits):
    u = 'https://www.amazon.com/s?k=' + isbn_digits
    return u + ('&tag=' + AMAZON_TAG if AMAZON_TAG else '')

LOGO = '<svg viewBox="0 0 240 240" width="52" height="52" class="mark mark-lg" aria-hidden="true"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><rect x="106" y="48" width="28" height="22" rx="4" fill="#F7F4EE"/><path d="M84 196 V134 C84 108 100 94 120 94 C140 94 156 108 156 134 V196 Z" fill="#F7F4EE"/><rect x="90" y="140" width="60" height="5" fill="#B3271E"/><rect x="90" y="158" width="60" height="5" fill="#B3271E"/><rect x="90" y="176" width="60" height="5" fill="#B3271E"/></svg>'

# E3 chrome (Cadet/Header, Oct 19, 2026): compact mark + header-row zones.
LOGO_C = '<svg viewBox="0 0 240 240" width="40" height="40" class="mark mark-c" aria-hidden="true"><g transform="translate(-13.2,-10.98) scale(1.11)"><path d="M120 10 C157 10 191 24 204 42 L204 115 C204 171 168 207 120 226 C72 207 36 171 36 115 L36 42 C49 24 83 10 120 10 Z" fill="#B3271E"/><path d="M88 204 V138 C88 110 102 84 120 84 C138 84 152 110 152 138 V204 Z" fill="#F7F4EE"/></g></svg>'
CHIP = '<a class="station-chip" href="index.html" aria-label="Back to the Station" title="Back to the Station"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 20.5v-8.7L12 4.2l8.5 7.6v8.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 4.2V2.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 2.2l3.2 0.9-3.2 0.9z" fill="#f0765b"/><path d="M9.2 20.5v-4.6a2.8 2.8 0 0 1 5.6 0v4.6z" fill="#f0765b"/></svg><span class="st-short">Station</span><span class="st-full">Back to the Station</span></a>'
CAREER = '<a class="career-door" href="profile.html#note-signin"><span class="cd-state cd-login"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3.5h6.5v17H13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M3 12h10.5M10.5 8.5L14 12l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Log in</span></span><span class="cd-state cd-career"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 20.5H8v-5.2h5.2v-5.1H18.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M13.2 10.2h5.3" stroke="#e39b2d" stroke-width="1.9" stroke-linecap="round"/><path d="M19.8 2.6l0.62 1.42 1.55 0.17-1.15 1.03 0.33 1.52-1.35-0.76-1.35 0.76 0.33-1.52-1.15-1.03 1.55-0.17z" fill="#e39b2d"/></svg><span>My Career</span></span></a>'

NAV = '<nav aria-label="Primary"><a href="index.html">Home</a><a href="products.html">Products</a><a href="sample-pack.html">First-Due Samples</a><a href="members.html">Membership</a><a href="games.html">Play &amp; Practice</a><a href="calculators.html">Code Calculators</a><a href="faq.html">FAQ</a><a href="about.html">About</a><a href="contact.html">Contact</a></nav>'
PROMO = '<div class="apppromo"><b>📱 NEW — THE PREVENTION DESK APP</b><span>Free diagnostics, member games, and PLUS exam sims — in your pocket, works offline.</span><a href="app.html">Download the app →</a></div>'
TABS = '<nav class="tabs" aria-label="Quick links"><a href="cadet.html" class="tab">🎓 Cadet</a><a href="products.html" class="tab">🛒 Products</a><a href="qotd.html" class="tab">❓ The Daily Size-Up</a><a href="app.html" class="tab app">📱 Get the App</a><a href="profile.html" class="tab">👤 My Career</a></nav>'
CERTBAR = '<nav class="certbar" aria-label="Certifications"><span>Certifications:</span><span class="cb-group" role="group" aria-label="Firefighter"><a class="cb-tab cb-lead gl-ff" href="ff1.html">Firefighter</a><a href="ff1.html">Firefighter 1</a><a href="ff2.html">Firefighter 2</a><a href="driver-operator.html">Driver/Operator</a></span><span class="cb-group" role="group" aria-label="Fire Inspector"><a class="cb-tab cb-lead gl-insp" href="cfi.html">Fire Inspector</a><a href="cfi.html">NFPA Certified Fire Inspector</a><a href="fi1.html">ICC Fire Inspector 1</a><a href="fi2.html">ICC Fire Inspector 2</a></span><span class="cb-group" role="group" aria-label="EMT"><a class="cb-tab cb-lead gl-emt" href="emt.html">EMT</a><a href="emt.html">NREMT / EMT</a></span><span class="cb-group" role="group" aria-label="HazMat"><a class="cb-tab cb-lead gl-haz" href="hazmat-awareness.html">HazMat</a><a href="hazmat-awareness.html">Hazmat Awareness</a><a href="hazmat-operations.html">Hazmat Operations</a></span></nav>'
FOOTER = '<footer><span class="tag">Built by professionals. Backed by the code.</span><br>The Prevention Desk · Exam prep for firefighters, EMTs, and fire inspectors. Original practice questions with source citations — no dumps, no recycled questions, no guaranteed-pass promises.<br><a href="contact.html">Contact</a> · <a href="help.html">Help &amp; Contact</a> · <a href="profile.html">Join the Desk List — free</a> · <a href="legal.html">Privacy, Terms &amp; Refunds</a> · <a href="glossary.html">Glossary</a> · <a href="updates.html">The Code Watch</a> · <a href="inspector-career.html">Inspector Careers</a> · <a href="profession.html">The Profession</a> · <a href="mailto:HereToHelp@thepreventiondesk.com">HereToHelp@thepreventiondesk.com</a><br><a href="wellbeing.html">First responder mental health resources — Mental Health Corner →</a> · <a href="help-now.html">Help Now →</a><br><span style="font-size:12px">Not affiliated with ICC, NFPA, or NREMT.</span><br>© 2026 The Prevention Desk.</footer>'

CERTS = {'fi1': 'ICC Fire Inspector I', 'fi2': 'ICC Fire Inspector II', 'cfi': 'NFPA CFI-I',
         'ff1': 'Firefighter I', 'ff2': 'Firefighter II', 'emt': 'NREMT EMT'}

ITEMS = {}
for slug, name in CERTS.items():
    ITEMS[f'{slug}-guide'] = dict(name=f'{name} Study Guide + Flashcards', price=59, plus=53.10,
        blurb=f'The complete study guide for the {name} exam — chapter by chapter in instructor language, with the full flashcard deck.',
        includes=['Chapter-by-chapter teaching keyed to the exam blueprint', 'Complete flashcard deck for daily drilling', 'Every rule tied to its code section or standard'],
        options=([f'{slug}-system', f'{slug}-system-upgrade', 'guides-bundle', 'career-track', 'plus'] if slug in ('fi1', 'fi2') else [f'{slug}-system', f'{slug}-system-upgrade', 'all-access', 'plus']))
    ITEMS[f'{slug}-system'] = dict(name=f'{name} Exam System', price=99, plus=89.10,
        blurb=f'Timed, exam-pace practice for {name} — full-length runs scored by domain, with a personal weak-spot report.',
        includes=['Full timed practice exams at real exam pace', 'Domain-by-domain scoring after every run', 'Personal weak-spot report that tells you what to study next'],
        options=([f'{slug}-system-upgrade', 'systems-bundle', 'career-track', 'plus'] if slug in ('fi1', 'fi2') else [f'{slug}-system-upgrade', 'all-access', 'plus']))
    ITEMS[f'{slug}-system-upgrade'] = dict(name=f'{name} Exam System — Guide-owner upgrade', price=69,
        blurb=f'Already own the {name} Study Guide? This is your Exam System at the owner price — $69 instead of $99.',
        includes=['Everything in the full Exam System', 'Owner pricing — no coupon needed', 'Stacks with your existing Guide from day one'],
        options=['career-track', 'plus'])
ITEMS['fi2-guide-upgrade'] = dict(name='ICC Fire Inspector II Study Guide — FI-I owner price', price=39, list=59,
    blurb='Already own the Fire Inspector I Study Guide? Your Inspector II Guide is $39 instead of $59 — the ladder rewards climbing.',
    includes=['The full FI-II Study Guide + Flashcards', 'Owner pricing — no coupon needed'], options=['fi2-system', 'career-track', 'plus'])
ITEMS['guides-bundle'] = dict(name='Study Guides Bundle — FI-I + FI-II', price=82, list=118,
    blurb='Both inspector study guides together. Buy the pair and save $36 versus separate guides.',
    includes=['Fire Inspector I Study Guide + Flashcards', 'Fire Inspector II Study Guide + Flashcards'], options=['systems-bundle', 'career-track', 'all-access'])
ITEMS['systems-bundle'] = dict(name='Exam Systems Bundle — FI-I + FI-II', price=119, list=198,
    blurb='Both inspector exam systems together — save $79 versus separate systems.',
    includes=['Fire Inspector I Exam System', 'Fire Inspector II Exam System'], options=['guides-bundle', 'career-track', 'all-access'])
ITEMS['career-track'] = dict(name='Full Career Track — FI-I + FI-II, Guides + Systems', price=187, list=316, plus=168.30,
    blurb='The whole inspector ladder in one purchase: both guides and both exam systems. Save $129 versus buying separately.',
    includes=['FI-I Guide + System', 'FI-II Guide + System', 'The complete path from first rung to senior inspector'], options=['all-access', 'plus'])
ITEMS['all-access'] = dict(name='All-Access Pass — 12 packets', price=499, list=948,
    blurb='Every packet on the shelf: all six desks, guides and exam systems. Save $449 versus list — 47.4%.',
    includes=['6 Study Guides + 6 Exam Systems', 'Inspector, firefighter, and EMT packets — the whole desk'], options=['plus', 'crew-5'])
ITEMS['byob-2'] = dict(name='Build Your Own Bundle — any 2 packets', price=119,
    blurb='Your pick of any two packets on the desk at one flat price — up to $198 of list value (two Exam Systems) for $119.',
    includes=['Any 2 packets — Study Guides and Exam Systems both eligible', 'You name the certifications at checkout (launch flow)', 'One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices'],
    options=['byob-3', 'career-track', 'all-access', 'plus'])
ITEMS['byob-3'] = dict(name='Build Your Own Bundle — any 3 packets', price=169,
    blurb='Your pick of any three packets on the desk at one flat price — up to $297 of list value (three Exam Systems) for $169.',
    includes=['Any 3 packets — Study Guides and Exam Systems both eligible', 'You name the certifications at checkout (launch flow)', 'One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices'],
    options=['byob-2', 'byob-4', 'career-track', 'all-access', 'plus'])
ITEMS['byob-4'] = dict(name='Build Your Own Bundle — any 4 packets', price=219,
    blurb='Your pick of any four packets on the desk at one flat price — up to $396 of list value (four Exam Systems) for $219. Chasing the inspector ladder specifically? The Career Track bundles the FI-I + FI-II four for $187.',
    includes=['Any 4 packets — Study Guides and Exam Systems both eligible', 'You name the certifications at checkout (launch flow)', 'One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices'],
    options=['byob-5', 'byob-6', 'career-track', 'all-access', 'plus'])
ITEMS['byob-5'] = dict(name='Build Your Own Bundle — any 5 packets', price=269,
    blurb='Your pick of any five packets on the desk at one flat price — up to $495 of list value (five Exam Systems) for $269.',
    includes=['Any 5 packets — Study Guides and Exam Systems both eligible', 'You name the certifications at checkout (launch flow)', 'One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices'],
    options=['byob-6', 'byob-4', 'career-track', 'all-access', 'plus'])
ITEMS['byob-6'] = dict(name='Build Your Own Bundle — any 6 packets', price=319,
    blurb='Your pick of any six packets on the desk at one flat price — up to $594 of list value (six Exam Systems) for $319. Want the whole shelf instead? All-Access covers all 12 packets for $499.',
    includes=['Any 6 packets — Study Guides and Exam Systems both eligible', 'You name the certifications at checkout (launch flow)', 'One pricing path per order — does not stack with fixed bundles, owner upgrades, or PLUS packet prices'],
    options=['all-access', 'byob-5', 'career-track', 'plus'])
ITEMS['plus'] = dict(name='Prevention Desk PLUS — membership', price=None,
    blurb='The paid practice layer: the full game suite, the 50-question Exam Sim — Fire Inspector II, at real Exam 67 pace — the puzzle and Daily Size-Up archives, and 10% off Guides, Exam Systems, and the Career Track while you are a member. Sold in locked terms only — your rate is locked for the whole term.',
    includes=['3 months — $39', '6 months — $65', '1 year — $89', '10% off Guides, Exam Systems, and the Career Track while a member'], options=['career-track', 'all-access'])
ITEMS['crew-5'] = dict(name='Exam System Crew Pack — 5 seats', price=345, list=495,
    blurb='Five Exam System seats for a crew, a class, or a bureau training together.',
    includes=['5 individual Exam System seats', 'One purchase, five learners'], options=['crew-10'])
ITEMS['crew-10'] = dict(name='Exam System Crew Pack — 10 seats', price=589, list=990,
    blurb='Ten Exam System seats — the department option.',
    includes=['10 individual Exam System seats', 'One purchase, ten learners'], options=['crew-5'])
ITEMS['fi2-exam-room-kit'] = dict(name='ICC Fire Inspector II — Exam Room Kit', price=169,
    blurb="One desk, deep: the FI-II Study Guide + Exam System, plus the concierge layer — the exact-edition materials list with purchase links, a Tab & Find plan for the books, a step-by-step scheduling walkthrough, and an exam-day checklist built from ICC's published test-site rules. Chasing both inspector desks instead? The Career Track ($187) covers the FI-I + FI-II packets — the Kit is deeper, the Track is wider. Exam booked? Kit. Still climbing? Track. PLUS members: your Career Track price is $168.30 — check it before the Kit.",
    includes=['Fire Inspector II Study Guide + Flashcards', 'Fire Inspector II Exam System',
      'Exact-edition materials list: 2021 IFC · 2021 IBC · IFSTA Fire Inspection and Code Enforcement, 9th ed. — item numbers, ISBNs, publisher links',
      'Tab & Find plan: the chapter and section tabs that turn those books into exam tools',
      'Scheduling walkthrough: myICC → Exam 67 purchase → Pearson VUE or PRONTO',
      "Exam-day checklist from ICC's published test-site rules",
      'Bundle-class item: PLUS 10% packet pricing does not stack on the Kit'],
    options=['career-track', 'all-access', 'plus'])
ITEMS['ff1-exam-room-kit'] = dict(name='Firefighter I — Exam Room Kit', price=169,
    blurb="One desk, deep: the FF-I Study Guide + Exam System, plus the concierge layer — the exact-edition materials list (IFSTA Essentials of Fire Fighting, 8th edition), the 'Find your testing authority' walkthrough (there is no national Firefighter I ticket — the Kit shows you who actually tests you), the JPR study map that pairs every NFPA 1010 Chapter 6 area with the Essentials topics and this bank's drills, and a written + skills-day checklist. Reaching for the whole shelf instead? All-Access ($499) covers every desk — the Kit is deeper on this one; the Pass is wider.",
    includes=['Firefighter I Study Guide + Flashcards', 'Firefighter I Exam System',
      'Exact-edition materials list: IFSTA Essentials of Fire Fighting, 8th ed. (written to NFPA 1010 (2024) Ch. 6) + the standard itself',
      'Find your testing authority: academy / state fire marshal / IFSAC — who tests you, and the five questions to ask them',
      'JPR study map: all 13 NFPA 1010 Chapter 6 areas paired with the Essentials topics and the bank drills that cover them',
      'Written + skills-day checklist for academy test day',
      'Bundle-class item: PLUS 10% packet pricing does not stack on the Kit'],
    options=['all-access', 'plus'])
ITEMS['emt-voucher-bundle'] = dict(name='NREMT EMT — Voucher Bundle (Guide + Exam System + Exam Voucher)', price=229, list=262,
    blurb="The EMT Study Guide + Flashcards and the Exam System, plus a genuine NREMT EMT exam voucher — the $104 exam fee, prepaid. Your voucher code is prepared for your order after you buy — it lands in your library and your Day 0 email as soon as it's ready, and NREMT voucher value never expires, so it waits until you are ready to schedule. Launches with the EMT desk.",
    includes=['NREMT EMT Study Guide + Flashcards', 'NREMT EMT Exam System',
      'A genuine NREMT EMT exam voucher ($104) — code prepared for your order, delivered to your library + Day 0 email',
      'Redemption steps: apply at nremt.org → Authorization to Test → enter the code when you pay'],
    deliverynote="How the voucher reaches you: when your order completes, one voucher code is prepared for your order and placed in your account library — permanently, because NREMT treats codes like cash and cannot replace a lost one, so the library copy is your backup — and sent in your Day 0 delivery email with the redemption steps. Preparing the code can take a little time after checkout; your library card shows its state while you wait.",
    refundnote="Voucher terms — read before you pay: if the packet was never accessed AND your voucher code was never revealed, the standard policy above applies in full. Once the code is revealed, the $104 voucher portion is non-refundable: NREMT sells vouchers as final, non-refundable purchases, so there is no refund for us to pass on — and the code never expires, so it stays yours for any future attempt. The remaining $125 of this bundle still follows the standard policy: a full refund within 14 days if the packet was never accessed.",
    options=['all-access', 'plus'])
ITEMS['ff1-guide']['options'] = ['ff1-system', 'ff1-system-upgrade', 'ff1-exam-room-kit', 'all-access', 'plus']
ITEMS['ff1-system']['options'] = ['ff1-system-upgrade', 'ff1-exam-room-kit', 'all-access', 'plus']

# Cross-sells for the two ruled products (Oct 17): Kit on the FI-II packet pages,
# voucher bundle on the EMT packet pages, Kit as the Track's depth alternative.
ITEMS['fi2-guide']['options'] = ['fi2-system', 'fi2-system-upgrade', 'fi2-exam-room-kit', 'guides-bundle', 'career-track', 'plus']
ITEMS['fi2-system']['options'] = ['fi2-system-upgrade', 'fi2-exam-room-kit', 'systems-bundle', 'career-track', 'plus']
ITEMS['emt-guide']['options'] = ['emt-system', 'emt-system-upgrade', 'emt-voucher-bundle', 'all-access', 'plus']
ITEMS['emt-system']['options'] = ['emt-system-upgrade', 'emt-voucher-bundle', 'all-access', 'plus']
ITEMS['career-track']['options'] = ['all-access', 'fi2-exam-room-kit', 'plus']

# CFI-I pipeline scoping (Oct 17, 2026): NFPA closed CFI-I to new applications
# on June 30, 2026. The CFI-I buy pages carry the scope in the blurb AND the
# banner below — the products serve pipeline candidates and retesters only.
# The desk's headline credential is the current CFI (NFPA 1030), which is why
# CERTS labels these items CFI-I, never the unqualified CFI name.
ITEMS['fi1-guide']['blurb'] += ' Climbing the whole inspector ladder one packet at a time? $236 all-in staged, or $187 today on the Track — committing saves $49.'
# N-2 (Exam 66 2024 Delta Audit, Oct 19, 2026): the FI-I purchase path
# names the edition between the cert page and the sale — Exam 66 lists
# in two code years, and this desk teaches the 2021 year.
for _fi1_item in ('fi1-guide', 'fi1-system', 'fi1-system-upgrade'):
    ITEMS[_fi1_item]['blurb'] += ' Built on the 2021 IFC, the 2021 IBC, and IFSTA Fire Inspection and Code Enforcement, 9th edition — the references for the 2021 code-year Exam 66.'
ITEMS['cfi-guide']['blurb'] = 'The complete study guide for the CFI-I exam — for candidates already accepted into the CFI-I program and retesters (NFPA closed new CFI-I applications on June 30, 2026), chapter by chapter in instructor language, with the full flashcard deck.'
ITEMS['cfi-system']['blurb'] = 'Timed, exam-pace practice for CFI-I — for candidates already accepted into the program and retesters (NFPA closed new CFI-I applications on June 30, 2026): full-length runs scored by domain, with a personal weak-spot report.'

items_js = json.dumps(ITEMS, ensure_ascii=False)

# Proof Plan Build B (§3B): the published sample Desk Check report renders
# beneath the includes list on the emt-system / ff1-system buy contexts only.
# Single source: tmp-build/sample_report.py, transcribed from the dated run
# records. A cert with no completed run renders nothing here.
sample_reports_js = json.dumps({k: v for k, v in {
    'emt-system': _report_html('emt', 'buy'),
    'ff1-system': _report_html('ff1', 'buy'),
}.items() if v}, ensure_ascii=False)

# Dated pipeline-scope banner on the CFI-I buy pages (same wording as the
# cert page banner in gen_certs.py — keep the two in sync).
CFI_BUY_BANNER = ('<div class="card" style="border-left:6px solid var(--ember);margin:16px 0"><p><b>⏰ Program update — who this prep is for.</b> '
 'NFPA closed CFI-I to new applications on June 30, 2026. This prep serves candidates already accepted into the program (your 12-month completion window) and retesters. '
 'New to NFPA inspector certification? The current credential is the NFPA Certified Fire Inspector (CFI) under NFPA 1030 — our CFI (1030) prep is in build; <a href="members.html">join the Desk List</a> for its launch.</p>'
 '<p style="color:var(--slate);font-size:13px">Verified Oct 17, 2026 against NFPA\'s program pages.</p></div>')
BANNERS = {'cfi-guide': CFI_BUY_BANNER, 'cfi-system': CFI_BUY_BANNER, 'cfi-system-upgrade': CFI_BUY_BANNER}
banners_js = json.dumps(BANNERS, ensure_ascii=False)

html = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Purchase Options — The Prevention Desk</title><meta name="description" content="Purchase options for The Prevention Desk training packets, bundles, and PLUS membership.">
<meta name="theme-color" content="#B3271E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="stylesheet" href="styles.css"><link rel="manifest" href="manifest.webmanifest"></head><body>
<a class="skip-link" href="#main-content">Skip to main content</a>
""" + PROMO + """
<header><div class="header-row">""" + CHIP + """<a class="brand" href="index.html" aria-label="The Prevention Desk — home" title="Back to the Station">""" + LOGO + LOGO_C + """<div class="wordmark">THE PREVENTION DESK<small>FIND IT FAST. KNOW WHY. WALK IN READY.</small></div></a>""" + CAREER + """</div>
""" + NAV + """</header>
""" + TABS + CERTBAR + """
<main id="main-content"><section><h1>🛒 Purchase options</h1>
<div id="buyroot"><div class="card" style="max-width:760px"><span class="badge">HOW BUYING WORKS</span><h2>Every price, and how a purchase lands</h2><p><b>Guides $59 · Exam Systems $99</b> — every desk, same prices. Bundles save more: Guides Bundle <b>$82</b> · Systems Bundle <b>$119</b> · Full Career Track <b>$187</b> · All-Access <b>$499</b> (all 12 packets, list $948). PLUS members pay 10% less on Guides, Systems, and Career Track packets — PLUS itself is $39 / $65 / $89 by term, one payment, never a subscription.</p><p>Purchases live on your free account: create it (or log in), pay, and the packet is in your library the moment payment clears — study online, on any device. Licensed to you alone: no downloads, no sharing. Refunds: full refund within 14 days of purchase if never accessed; once accessed, the sale is final. <a href="legal.html">Full policy</a>.</p><p>Buying for a crew? Crew Exam System seats are quoted per roster — <a href="departments.html">see Departments</a>.</p></div></div>
<p style="margin-top:22px"><a href="products.html">← Back to all products</a></p></section><section><div class="joinband"><h2>Not ready to buy? Start free.</h2><p>Join the Desk List — free, no card — play the 15-question sample on your track's desk, save your Desk Check report, and keep your samples, games, and streak in your member library until you're ready.</p><p><a class="btn" href="profile.html">Join free</a> <a class="gbtn" href="sample-pack.html" style="text-decoration:none">Play the free samples</a></p></div></section></main>
""" + FOOTER + """
<script>
const ITEMS=""" + items_js + """;
const SAMPLE_REPORTS=""" + sample_reports_js + """;
const BANNERS=""" + banners_js + """;
const root=document.getElementById('buyroot');
const key=new URLSearchParams(location.search).get('item');
function money(v){return '$'+(Number.isInteger(v)?v:v.toFixed(2));}
function priceLine(it){
  if(it.price===null)return '<div class="price">$39 · $65 · $89</div><p style="color:var(--slate)">Pick your term below — the rate is locked for the whole term.</p>';
  let h='<div class="price">'+money(it.price)+'</div>';
  if(it.list)h+='<p style="color:var(--slate)">List '+money(it.list)+' — you save '+money(it.list-it.price)+'.</p>';
  if(it.plus)h+='<p style="color:#2F6B2F;font-weight:700">PLUS members pay '+money(it.plus)+' (10% off).</p>';
  return h;}
function card(k){
  const it=ITEMS[k];const p=it.price===null?'$39 · $65 · $89':money(it.price);
  return '<div class="card" id="item-'+k+'"><h2>'+it.name+'</h2><div class="price">'+p+'</div><p>'+it.blurb+'</p><p><a class="btn" href="buy.html?item='+k+'">See purchase options</a></p></div>';}
if(key&&ITEMS[key]){
  const it=ITEMS[key];
  let h='<div class="card" id="item-'+key+'" style="max-width:760px"><span class="badge">PURCHASE OPTIONS</span><h2>'+it.name+'</h2>'+priceLine(it)+'<p>'+it.blurb+'</p><h3>What is included</h3><ul>'+it.includes.map(x=>'<li>'+x+'</li>').join('')+'</ul>'+(BANNERS[key]||'')+(SAMPLE_REPORTS[key]||'')
    +'<p style="color:var(--slate)">After you pay: your purchase lands in your account library — study online any time, on any device. Packets are licensed to you alone: no downloads, no sharing.</p>'
    +(it.deliverynote?'<p>'+it.deliverynote+'</p>':'')
    +'<p><a class="btn" href="/signup?next=%2Fproducts">Create your free account — '+(it.price===null?'$39':money(it.price))+'</a></p>'
    +'<p class="locknote">Purchases live on your free account — that is what attaches this to your library the moment you pay. Create it, or log in, and you will land on the products page with live buy buttons — same prices, same terms as this page.</p>'
    +'<p style="color:var(--slate);font-size:14px">Refund terms: full refund within 14 days of purchase if never accessed; once accessed, the sale is final. <a href="legal.html">Full policy</a>.</p>'
    +(it.refundnote?'<p style="font-size:14px;border-left:4px solid var(--ember);padding:8px 12px">'+it.refundnote+'</p>':'')
    +'</div>';
  if(it.options&&it.options.length){
    h+='<h2 style="margin-top:34px">Recommended for this step</h2><div class="cards">'+card(it.options[0])+'</div><p style="margin-top:14px"><a href="products.html">Compare everything on Products →</a></p>';}
  root.innerHTML=h;
}else{
  root.innerHTML='<div class="card" style="max-width:760px"><span class="badge">HOW BUYING WORKS</span><h2>Every price, and how a purchase lands</h2><p><b>Guides $59 · Exam Systems $99</b> — every desk, same prices. Bundles save more: Guides Bundle <b>$82</b> · Systems Bundle <b>$119</b> · Full Career Track <b>$187</b> · All-Access <b>$499</b> (all 12 packets, list $948). PLUS members pay 10% less on Guides, Systems, and Career Track packets — PLUS itself is $39 / $65 / $89 by term, one payment, never a subscription.</p><p>Purchases live on your free account: create it (or log in), pay, and the packet is in your library the moment payment clears — study online, on any device. Licensed to you alone: no downloads, no sharing. Refunds: full refund within 14 days of purchase if never accessed; once accessed, the sale is final. <a href="legal.html">Full policy</a>.</p><p>Buying for a crew? Crew Exam System seats are quoted per roster — <a href="departments.html">see Departments</a>.</p></div><p style="color:var(--slate);max-width:680px;margin-top:22px">Every packet, bundle, and membership — pick one to see its purchase options, member prices, and bundle savings.</p><nav class="doorindex" aria-label="Shop by track"><a href="#item-ff1-guide">Firefighter</a><a href="#item-fi1-guide">Inspector</a><a href="#item-emt-guide">EMT</a><a href="#item-guides-bundle">Bundles</a><a href="#item-plus">PLUS</a></nav><div class="cards">'+Object.keys(ITEMS).map(card).join('')+'</div>';
}
</script>
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""
open(SITE + 'buy.html', 'w').write(html)
print('wrote buy.html with', len(ITEMS), 'items')


# ---- Exam Room Kit (FI-II): the concierge layer, delivered in the buyer's library.
# This page IS the deliverable (materials list + tab plan + scheduling walkthrough +
# exam-day checklist); buy_gen writes it alongside buy.html. Facts: feasibility memo
# (Oct 17, 2026) + Exam Scheduling Build report. Amazon links use amz() above.
KIT = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Inside the Exam Room Kit — Fire Inspector II — The Prevention Desk</title><meta name="description" content="The full contents of the Fire Inspector II Exam Room Kit: the exact-edition books, the Tab & Find plan, the scheduling walkthrough, and the exam-day checklist.">
<meta name="theme-color" content="#B3271E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="stylesheet" href="styles.css"><link rel="manifest" href="manifest.webmanifest"></head><body>
<a class="skip-link" href="#main-content">Skip to main content</a>
""" + PROMO + """
<header><div class="header-row">""" + CHIP + """<a class="brand" href="index.html" aria-label="The Prevention Desk — home" title="Back to the Station">""" + LOGO + LOGO_C + """<div class="wordmark">THE PREVENTION DESK<small>FIND IT FAST. KNOW WHY. WALK IN READY.</small></div></a>""" + CAREER + """</div>
""" + NAV + """</header>
""" + TABS + CERTBAR + """
<main id="main-content">
<nav aria-label="Breadcrumb"><p style="color:var(--slate);font-size:.9rem"><a href="products.html">Products</a> › <span aria-current="page">Fire Inspector II Exam Room Kit</span></p></nav>
<section><h1>🧰 Inside the Exam Room Kit — Fire Inspector II</h1>
<p style="max-width:680px">The Kit is the FI-II <b>Study Guide + Flashcards</b> and the <b>Exam System</b>, plus this concierge layer. Everything on this page lands in your library when you buy, right next to the packets — we show it in full here because the Desk sells nothing you can't inspect first.</p>
<p style="max-width:680px"><b>One desk, deep.</b> The Kit takes a single exam — Exam 67 — all the way from bookshelf to exam room. Reaching for two inspector desks instead? The <a href="buy.html?item=career-track">Career Track ($187)</a> covers the FI-I + FI-II packets. The Kit is deeper; the Track is wider.</p>
<div class="card acc-fi2" style="max-width:760px"><span class="status">Exam Room Kit</span><div class="price">$169</div><p>One-time purchase — yours permanently. Bundle-class item: PLUS 10% packet pricing doesn't stack on the Kit.</p><p><a class="btn" href="buy.html?item=fi2-exam-room-kit">Buy the Exam Room Kit — $169</a></p></div>
</section>
<section><h2>📚 1 · The exact books — and only the exact books</h2>
<p style="max-width:680px">Exam 67 is open book, keyed to the <b>2021 IFC</b> and <b>2021 IBC</b>. Bring a different edition and the section numbers your tabs point to won't be where you expect. These are the three books the exam — and everything the Desk teaches — is built on:</p>
<div class="cards">
<div class="card"><span class="status">Exam reference</span><h3>2021 International Fire Code® (IFC), softcover</h3><p>International Code Council · ICC Store item <b>3400S21</b> · ISBN <b>978-1-60983-959-8</b> · ICC list price <b>$169</b> (checked Oct 17, 2026).</p><p><a class="btn alt" href="https://shop.iccsafe.org/international-codes/ifc-references/2021-international-fire-coder.html">ICC Store — the publisher's page</a></p><p><a href="__AMZ_IFC__">Find it on Amazon</a></p></div>
<div class="card"><span class="status">Exam reference</span><h3>2021 International Building Code® (IBC), softcover</h3><p>International Code Council · ICC Store item <b>3000S21</b> · ISBN <b>978-1-60983-955-0</b> · ICC list price <b>$203</b> (checked Oct 17, 2026).</p><p><a class="btn alt" href="https://shop.iccsafe.org/">ICC Store</a></p><p><a href="__AMZ_IBC__">Find it on Amazon</a></p><p style="color:var(--slate)">Street-price honesty: this book trades well under list in the wild — we've seen it new for under $100. Price-check before you pay list. What matters is the edition and the ISBN, not where you buy it.</p></div>
<div class="card"><span class="status">Study text</span><h3>Fire Inspection and Code Enforcement, 9th edition</h3><p>IFSTA / Fire Protection Publications · IFSTA item <b>36913</b> · ISBN <b>978-0-87939-685-5</b> · <b>$80</b> at ifsta.org (checked Oct 17, 2026).</p><p><a class="btn alt" href="https://www.ifsta.org/shop/fire-inspection-and-code-enforcement-9th-edition/36913">IFSTA store — the publisher's page</a></p><p><a href="__AMZ_IFSTA__">Find it on Amazon</a></p><p style="color:var(--slate)">The study text for the exam. Note: the book's own code references run to the newest I-Codes, but Exam 67 is keyed to the 2021 editions — which is why the Tab &amp; Find work below lives in the 2021 IFC/IBC.</p></div>
</div>
<p style="max-width:720px"><b>Link disclosure:</b> The Amazon links on this page are plain searches today — they carry no affiliate tag and earn the Desk nothing. When the Desk's Amazon Associates tag is applied at launch, those links become affiliate links: a buy through one would earn a small commission at no extra cost to you, and this disclosure will say so plainly. The ICC Store and IFSTA links are <b>not</b> affiliate links; they earn us nothing and are here because they are the publishers' own stores. Prices above are the publishers' list prices, checked October 17, 2026 — confirm the current price at the store before you buy. We don't state Amazon prices because they change constantly.</p>
<p style="max-width:720px;border-left:4px solid var(--ember);padding:8px 12px"><b>⚠️ Print is what goes into the room.</b> ICC's test-site rules require copyrighted, <b>bound printed</b> references — original binding, three-ring binder, or stapled. <b>Photocopies are prohibited.</b> Highlighting and handwritten ink notes are allowed; permanently attached tabs are allowed. A digital code subscription or ebook is a fine study tool, but it is <b>not</b> an exam-room reference — the only screen in the room is the exam's.</p>
</section>
<section><h2>🔖 2 · The Tab &amp; Find plan</h2>
<p style="max-width:680px">Open book doesn't mean easy — it means the exam is a race to the right section. Two passes: <b>chapter tabs first</b> (top edge, every chapter, both code books), then the <b>high-yield section tabs</b> below (side edge). Permanently attached tabs only — that's an ICC rule, not a style choice.</p>
<div class="cards">
<div class="card"><h3>2021 IFC — section tabs</h3><ul>
<li><b>Ch. 1 administration:</b> §104.3 right of entry · §105.5/§105.6 permits · §108.2.2 inspections · §112.3 notices of violation · §113.2 stop work orders · §114.2 unsafe buildings</li>
<li><b>§503</b> — fire apparatus access roads</li>
<li><b>Ch. 9:</b> §903 automatic sprinklers · §906 portable extinguishers (tab §906.1 and §906.4 — the Class K rules live there) · §907 fire alarm and detection</li>
<li><b>Ch. 32</b> — high-piled combustible storage</li>
<li><b>§3504</b> — hot work, with <b>§3504.2.1</b> (the 30-minute fire watch)</li>
<li><b>§2303.2</b> — motor fuel-dispensing disconnect switches</li>
<li><b>§5704.3.2.2</b> — flammable-liquid storage cabinets</li>
<li><b>§5601.2 / §5608.2</b> — fireworks prohibitions and display rules</li>
</ul></div>
<div class="card"><h3>2021 IBC — section tabs</h3><ul>
<li><b>Ch. 3</b> — occupancy classifications</li>
<li><b>Table 508.4</b> — mixed-occupancy separations</li>
<li><b>§803.1.2</b> — interior finish classifications</li>
<li><b>Table 1004.5</b> — occupant load factors</li>
<li><b>§1005.3</b> — egress capacity (widths)</li>
<li><b>Table 1006.3.2</b> — stories and exits</li>
<li><b>§1010.2</b> — door operations, with <b>§1010.2.9</b> (panic hardware)</li>
<li><b>§1013.6.1</b> — exit-sign graphics</li>
</ul></div>
<div class="card"><h3>IFSTA, 9th ed. — chapter tabs</h3><p>Tab all 16 chapters; these carry the study weight:</p><ul>
<li><b>Ch. 5</b> Occupancy Classifications · <b>Ch. 6</b> Means of Egress</li>
<li><b>Ch. 8</b> Fire Hazard Recognition · <b>Ch. 9</b> Hazardous Materials</li>
<li><b>Ch. 11</b> Water-Based Fire Suppression Systems</li>
<li><b>Ch. 13</b> Fire Detection and Alarm Systems</li>
<li><b>Ch. 16</b> Inspection Procedures</li>
</ul></div>
</div>
<p style="max-width:680px"><b>Then drill it:</b> run a timed Exam System exam with the tabbed books open. Every miss earns either a new tab or an ink margin note — ink is allowed in the room. By exam day your books should look used, because in that room they are your second brain.</p>
</section>
<section><h2>🗓️ 3 · The scheduling walkthrough — myICC → Pearson VUE / PRONTO</h2>
<ol style="max-width:680px">
<li><b>Hold the prerequisite.</b> Exam 67 requires a current Fire Inspector I certification — ICC checks it when you purchase.</li>
<li><b>Create your free myICC account</b> at my.iccsafe.org, using your legal name — it must match your government photo ID exactly.</li>
<li><b>Buy Exam 67 in the ICC Store — $320</b> (price verified on the official ICC Store product page, Oct 17, 2026). The purchase gives you <b>one year</b> to schedule and reschedule.</li>
<li><b>Schedule</b> at a Pearson VUE test center, or take it through ICC PRONTO online proctoring, available 24/7.</li>
<li><b>Save your confirmation</b> — and keep the exam-day checklist below with it.</li>
</ol>
<p><a class="btn alt" href="https://shop.iccsafe.org/fire-inspector-ii.html">ICC Store — Exam 67</a> <a class="btn alt" href="https://www.pearsonvue.com/icc">Pearson VUE — ICC</a> <a class="btn alt" href="https://my.iccsafe.org/">myICC account</a></p>
</section>
<section><h2>✅ 4 · The exam-day checklist</h2>
<p style="max-width:680px">Built from ICC's published test-site rules — the same rules summarized in the print warning above:</p>
<ul style="max-width:680px">
<li>☐ Government-issued photo ID — the name matches your exam record <b>exactly</b>.</li>
<li>☐ Your three books, <b>bound print only</b> (original binding, three-ring binder, or stapled). No photocopies.</li>
<li>☐ Ink notes and highlighting in the books: allowed. Permanently attached tabs: allowed.</li>
<li>☐ No electronics besides the exam device — phone and personal items stay outside the testing room.</li>
<li>☐ Digital subscriptions and PDFs stay home: study tools, not room references.</li>
<li>☐ PRONTO candidates: run ICC's system check and read the online-proctor rules in myICC before your slot.</li>
</ul>
<p style="max-width:680px">And the number that makes this checklist worth reading: if the day goes wrong, <b>the retake costs the same $320 again</b>. Preparation is the cheap part.</p>
</section>
<section><div class="card acc-fi2" style="max-width:760px"><h2>The Exam Room Kit — Fire Inspector II</h2><div class="price">$169</div><p>Study Guide + Flashcards · Exam System · this concierge layer — delivered in your account library. One-time purchase, yours permanently. PLUS 10% packet pricing doesn't stack on the Kit.</p><p><a class="btn" href="buy.html?item=fi2-exam-room-kit">Buy the Exam Room Kit — $169</a></p><p style="color:var(--slate);font-size:14px">Refund terms: full refund within 14 days of purchase if never accessed; once accessed, the sale is final.</p></div>
<p style="margin-top:22px"><a href="products.html">← Back to all products</a></p></section><section><div class="joinband"><h2>Not ready to buy? Start free.</h2><p>Join the Desk List — free, no card — play the 15-question sample on your track's desk, save your Desk Check report, and keep your samples, games, and streak in your member library until you're ready.</p><p><a class="btn" href="profile.html">Join free</a> <a class="gbtn" href="sample-pack.html" style="text-decoration:none">Play the free samples</a></p></div></section></main>
""" + FOOTER + """
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""
KIT = (KIT.replace('__AMZ_IFC__', amz('9781609839598'))
          .replace('__AMZ_IBC__', amz('9781609839550'))
          .replace('__AMZ_IFSTA__', amz('9780879396855')))
open(SITE + 'kit-fi2.html', 'w').write(KIT)
print('wrote kit-fi2.html')



# ---- Exam Room Kit (FF-I): the concierge layer, delivered in the buyer's library.
# Mirrors the FI-II Kit page section for section, with the FF-I facts: there is
# NO national Firefighter I exam or ticket — certification runs through the
# candidate's academy / state system (IFSAC / Pro Board where the state takes
# part), and this page says so in plain language. Materials: IFSTA Essentials
# of Fire Fighting, 8th edition (written to NFPA 1010 (2024) Ch. 6/7 — the 7th
# edition teaches the retired NFPA 1001 (2019)). No prices or fees are printed
# for the materials or the testing: none were verified for this desk, and
# academy/state fees are set locally. Amazon link is a title search (the same
# dormant Associates pattern: the tag joins when Eric's account exists).
import urllib.parse as _up
def amz_title(q):
    u = 'https://www.amazon.com/s?k=' + _up.quote_plus(q)
    return u + ('&tag=' + AMAZON_TAG if AMAZON_TAG else '')

KIT_FF1 = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Inside the Exam Room Kit — Firefighter I — The Prevention Desk</title><meta name="description" content="The full contents of the Firefighter I Exam Room Kit: the exact-edition materials, the Find-your-testing-authority walkthrough, the JPR study map, and the written + skills-day checklist.">
<meta name="theme-color" content="#B3271E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="stylesheet" href="styles.css"><link rel="manifest" href="manifest.webmanifest"></head><body>
<a class="skip-link" href="#main-content">Skip to main content</a>
""" + PROMO + """
<header><div class="header-row">""" + CHIP + """<a class="brand" href="index.html" aria-label="The Prevention Desk — home" title="Back to the Station">""" + LOGO + LOGO_C + """<div class="wordmark">THE PREVENTION DESK<small>FIND IT FAST. KNOW WHY. WALK IN READY.</small></div></a>""" + CAREER + """</div>
""" + NAV + """</header>
""" + TABS + CERTBAR + """
<main id="main-content">
<nav aria-label="Breadcrumb"><p style="color:var(--slate);font-size:.9rem"><a href="products.html">Products</a> › <span aria-current="page">Firefighter I Exam Room Kit</span></p></nav>
<section><h1>🧰 Inside the Exam Room Kit — Firefighter I</h1>
<p style="max-width:680px">The Kit is the FF-I <b>Study Guide + Flashcards</b> and the <b>Exam System</b>, plus this concierge layer. Everything on this page lands in your library when you buy, right next to the packets — we show it in full here because the Desk sells nothing you can't inspect first.</p>
<p style="max-width:680px"><b>One desk, deep.</b> The Kit takes a single credential — Firefighter I — all the way from bookshelf to test day: the written exam and the skills stations. Reaching for the whole shelf instead? <a href="buy.html?item=all-access">All-Access ($499)</a> covers every desk. The Kit is deeper on this one; the Pass is wider.</p>
<div class="card acc-ff1" style="max-width:760px"><span class="status">Exam Room Kit</span><div class="price">$169</div><p>One-time purchase — yours permanently. Bundle-class item: PLUS 10% packet pricing doesn't stack on the Kit.</p><p><a class="btn" href="buy.html?item=ff1-exam-room-kit">Buy the Exam Room Kit — $169</a></p></div>
</section>
<section><h2>📚 1 · The exact materials — edition is the whole point</h2>
<p style="max-width:680px">Firefighter I is taught from one academy text and one standard — and the standard has two layers, so this page names both. Washington certifies Firefighter I to <b>NFPA 1001 (2019)</b>: its published skills packet is a 1001 packet, and that is the basis you will be tested against. <b>NFPA 1010 (2024), Chapter 6</b> is the successor standard that consolidated the firefighter standards — NFPA 1001 among them — and the current academy text is written to it. This Kit is built for the basis you will actually sit: its study map pairs every Chapter 6 area with the Essentials topics and with Washington's packet, so the edition question never steers you wrong.</p>
<div class="cards">
<div class="card"><span class="status">The academy text</span><h3>Essentials of Fire Fighting, 8th edition</h3><p>IFSTA / Fire Protection Publications — the standard academy textbook, written to the NFPA 1010 (2024) Chapter 6 (Firefighter I) and Chapter 7 (Firefighter II) job performance requirements. <b>Edition check:</b> the 7th edition teaches NFPA 1001 (2019) — the standard Washington still certifies Firefighter I to, so it is not a dead book; the 8th edition is the current text, written to the successor standard, NFPA 1010 (2024). If a listing doesn't say 8th edition, it isn't the current text.</p><p><a class="btn alt" href="https://www.ifsta.org/">IFSTA — the publisher's store</a></p><p><a href="__AMZ_ESS__">Find it on Amazon</a></p><p style="color:var(--slate)">We don't print a price: it moves between sellers and formats, and many academies bundle the book into tuition. What matters is the edition — check the publisher's store for the current figure.</p></div>
<div class="card"><span class="status">The standard itself</span><h3>NFPA 1010 (2024), Chapter 6</h3><p>The job performance requirements in NFPA's consolidated successor standard — the list this Desk's bank is organized by, area for area. Washington's certification and its skills packet are still keyed to NFPA 1001 (2019) — the packet card below is the document your skills stations are built from. NFPA posts its standards for free read-only viewing on its site; an hour with Chapter 6 tells you exactly what "ready" means.</p><p><a class="btn alt" href="https://www.nfpa.org/">NFPA — read the standard online</a></p></div>
<div class="card"><span class="status">Your program's packet</span><h3>Your academy's own skills sheets</h3><p>Most academies and state programs hand you JPR checklists or a skills packet of their own — the exact stations, in the exact order, with the exact pass marks. If your program's packet names a different text edition or adds state content, <b>that packet outranks any list, including this one</b>. Bring it to your study sessions and study against it.</p></div>
</div>
<p style="max-width:720px"><b>Link disclosure:</b> The Amazon link on this page is a plain search today — it carries no affiliate tag and earns the Desk nothing. When the Desk's Amazon Associates tag is applied at launch, that link becomes an affiliate link: a buy through it would earn a small commission at no extra cost to you, and this disclosure will say so plainly. The IFSTA and NFPA links are <b>not</b> affiliate links; they earn us nothing and are here because they are the publishers' own sites.</p>
<p style="max-width:720px;border-left:4px solid var(--ember);padding:8px 12px"><b>No book goes into the room with you.</b> Unlike the open-book ICC inspector exams, Firefighter I testing follows your academy's rules — most written exams are closed book, and the skills stations are hands, not pages. The book work happens here, before test day; §4 below is how the day itself runs.</p>
</section>
<section><h2>🧭 2 · Find your testing authority — there is no national ticket</h2>
<p style="max-width:680px"><b>Read this first, because it saves you money:</b> there is <b>no national Firefighter I exam, ticket, or testing company</b>. Nobody — not us, not anyone — can sell you a seat at "the FF-I exam," because it doesn't exist as a single exam. Firefighter I certification is issued through your state and academy system. Anyone offering to sell you a national FF-I ticket is selling something that isn't real.</p>
<ol style="max-width:680px">
<li><b>Your state fire marshal's office / state fire academy</b> accredits the programs, sets the testing rules, and records your certification. That office is your testing authority — find it first (your state's fire marshal or fire training academy pages carry the program list).</li>
<li><b>Two doors in:</b> an approved academy or college fire program, or a department hiring process that runs its own academy. Enrollment is the entry — there is no walk-in registration.</li>
<li><b>IFSAC / Pro Board:</b> many states certify through one of these accreditation systems, and the seal matters if you later move your certification across state lines. Ask which seal your program issues.</li>
<li><b>Ask your authority five questions</b> before you study a page: (1) Which standard and edition — NFPA 1010 Chapter 6, or still NFPA 1001 (2019)? (2) What does the written exam look like — length, format, who writes it? (3) Which skills stations will I be tested on? (4) What are the retake rules if a station or the written goes wrong? (5) Does my certification carry an IFSAC or Pro Board seal?</li>
<li><b>Dates and fees are local</b> — set by your academy and state, which is why this page prints none. Your program's office has the real numbers; anything printed here would be a guess wearing a uniform.</li>
</ol>
</section>
<section><h2>🗺️ 3 · The JPR study map — Essentials topics ↔ NFPA 1010 Chapter 6 ↔ this bank</h2>
<p style="max-width:680px">Thirteen areas, one map. The left column is the NFPA 1010 Chapter 6 area and how many of this bank's 150 questions drill it; the right is where it lives in <i>Essentials of Fire Fighting</i> (8th ed.). Match by chapter title in your copy's table of contents — the 8th edition reorganized its chapters, and IFSTA keys each chapter to the JPRs it covers. The workflow: take an Exam System run, read the weak-spot report, open the mapped Essentials topics for your weakest area, then re-run.</p>
<div class="cards">
<div class="card"><h3>Area 1 — Organization & Communication · 12 questions</h3><p>Essentials: the fire service orientation and fire department communications topics — the department, the incident command system, and how the radio stays disciplined.</p></div>
<div class="card"><h3>Area 2 — Fire Behavior · 14 questions</h3><p>Essentials: fire dynamics / fire behavior — how fire starts, grows, and moves through a compartment.</p></div>
<div class="card"><h3>Area 3 — Building Construction · 12 questions</h3><p>Essentials: building construction — the five types, structural members, and what fire does to each.</p></div>
<div class="card"><h3>Area 4 — PPE & SCBA · 14 questions</h3><p>Essentials: firefighter personal protective equipment, including SCBA — donning, limitations, and air discipline.</p></div>
<div class="card"><h3>Area 5 — Ladders · 12 questions</h3><p>Essentials: ground ladders — carries, raises, placement, and climbing.</p></div>
<div class="card"><h3>Area 6 — Hose, Water Supply & Fire Streams · 15 questions</h3><p>Essentials: water supply, fire hose, and hose operations & streams — the biggest single block of the bank, because it is the biggest block of the job.</p></div>
<div class="card"><h3>Area 7 — Ventilation · 12 questions</h3><p>Essentials: tactical ventilation — horizontal, vertical, and mechanical, coordinated with the attack.</p></div>
<div class="card"><h3>Area 8 — Search & Rescue · 12 questions</h3><p>Essentials: structural search and rescue — primary and secondary searches, victim removal, and rescuer survival.</p></div>
<div class="card"><h3>Area 9 — Fire Suppression, Overhaul & Salvage · 12 questions</h3><p>Essentials: fire suppression / fire control, plus overhaul, property conservation (salvage), and scene preservation.</p></div>
<div class="card"><h3>Area 10 — Forcible Entry Basics · 10 questions</h3><p>Essentials: forcible entry — tools, doors, locks, and through-the-lock technique.</p></div>
<div class="card"><h3>Area 11 — Ropes & Knots · 8 questions</h3><p>Essentials: ropes and knots — the working knots, hoisting, and rope care.</p></div>
<div class="card"><h3>Area 12 — Hazardous Materials Awareness Interface · 9 questions</h3><p>Essentials: the hazardous materials awareness topics — recognizing the incident, protecting yourself, isolating, and notifying.</p></div>
<div class="card"><h3>Area 13 — Fire & Life-Safety Basics · 8 questions</h3><p>Essentials: fire prevention and public education (community risk reduction) and portable fire extinguishers.</p></div>
</div>
</section>
<section><h2>✅ 4 · Test day — the written exam and the skills stations</h2>
<p style="max-width:680px">Two different tests on (usually) two different days, both run by your academy. The pattern below holds at most programs — <b>your academy's own instructions outrank this list</b>, and §2's five questions get you their version.</p>
<div class="cards">
<div class="card"><h3>📝 The written exam</h3><ul>
<li>☐ Photo ID and your academy registration — the name must match the roster exactly.</li>
<li>☐ Arrive early; written exams start on academy time, not yours.</li>
<li>☐ Closed book unless your program says otherwise — nothing goes in but you (see §1).</li>
<li>☐ Work the paper the way the Exam System trained you: answer, mark the uncertain ones, come back — never leave a blank.</li>
<li>☐ Know your program's retake rule before you sit (§2, question 4) — it changes how a bad morning feels.</li>
</ul></div>
<div class="card"><h3>🧑‍🚒 The skills stations</h3><ul>
<li>☐ Full issued PPE, inspected the night before: coat, pants, hood, gloves, helmet, boots — and your SCBA facepiece seal checked.</li>
<li>☐ PASS device on and working; radio discipline the way your academy taught it.</li>
<li>☐ The stations are the JPR list performed live — ladders, hose, search, forcible entry, SCBA. Verbalize as you work if your evaluators expect it; many do.</li>
<li>☐ Water, food, and rest the night before are test equipment. Skills are graded on hands that shake less when you slept.</li>
<li>☐ A failed station is usually retestable — ask the rule (§2) before test day, not after a bad station.</li>
</ul></div>
</div>
<p style="max-width:680px">And the number that makes this Kit worth it: the Desk's half of the day — the written side — is the half you can rehearse to reflexes before you ever walk in. A 150-question bank, timed runs, and a weak-spot report that names the area to drill next.</p>
</section>
<section><div class="card acc-ff1" style="max-width:760px"><h2>The Exam Room Kit — Firefighter I</h2><div class="price">$169</div><p>Study Guide + Flashcards · Exam System · this concierge layer — delivered in your account library. One-time purchase, yours permanently. PLUS 10% packet pricing doesn't stack on the Kit.</p><p><a class="btn" href="buy.html?item=ff1-exam-room-kit">Buy the Exam Room Kit — $169</a></p><p style="color:var(--slate);font-size:14px">Refund terms: full refund within 14 days of purchase if never accessed; once accessed, the sale is final.</p></div>
<p style="margin-top:22px"><a href="products.html">← Back to all products</a></p></section><section><div class="joinband"><h2>Not ready to buy? Start free.</h2><p>Join the Desk List — free, no card — play the 15-question sample on your track's desk, save your Desk Check report, and keep your samples, games, and streak in your member library until you're ready.</p><p><a class="btn" href="profile.html">Join free</a> <a class="gbtn" href="sample-pack.html" style="text-decoration:none">Play the free samples</a></p></div></section></main>
""" + FOOTER + """
<script>if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}</script></body></html>
"""
KIT_FF1 = KIT_FF1.replace('__AMZ_ESS__', amz_title('Essentials of Fire Fighting 8th edition IFSTA'))
open(SITE + 'kit-ff1.html', 'w').write(KIT_FF1)
print('wrote kit-ff1.html')
