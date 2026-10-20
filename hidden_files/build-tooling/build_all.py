#!/usr/bin/env python3
"""THE PREVENTION DESK — one-command build pipeline (quick win #1, Oct 15, 2026).

    python3 ~/workspace/tmp-build/build_all.py

Regenerates every deliverable from the sources of truth and STOPS at the first
red step, so a broken build can never be packaged or shown:

  1. build_pack.py  — the six delivered 15-question sample packs from the masters
  1b. gen_diagdata.py — refresh the app demo's diagnostic data from the sidecars
  2. gen_certs.py   — cert pages + QOTD page from cert_questions.py
  3. gen_qotd.py    — QOTD pool + archives
  4. buy_gen.py     — the purchase-options page from the catalog
  5. gen_flashcards.py / gen_studyplan.py — decks + study plan
  6. import_banks.py— refresh the webapp question JSON from the masters
  6c. corpus_freshness.mjs — FAIL-CLOSED corpus-freshness gate (Oct 19,
                      2026, on the Combined Recheck's §4 recommendation):
                      recomputes every tutor-corpus question chunk's
                      bankHash against the banks step 6 just wrote; ANY
                      mismatch stops the build with the chunk ids named.
                      The pipeline refreshes banks but never rebuilds the
                      corpus — without this gate a bank cure can leave
                      the tutor teaching stale content while every battery
                      stays green (the Oct 18→19 staleness window, 4
                      chunks, that this gate closes permanently).
  6b. gen_lab.py    — Interactive Training Lab content (site lab-data.js,
                      app LABM/LABP vault spans, webapp lib/lab-data.ts) from
                      the canonical Lab content + its ship gates (Wave L1)
  7. qa.py          — full site QA (links, scripts, tiers, pack counts, balance guards)
  8. app tests      — files/app/tests/run-tests.mjs
  9. bake views     — picker + visitor/member/PLUS copies (tier baked, view.js,
                      analytics tag injected) + the app copy; tier views also get bottomnav.js (mobile bottom bar);
                      app copies get aria-current stamped on their bottom-nav link.
                      SECURITY F3 correction pass (Oct 17): the app bake
                      EXCLUDES the tests/ directory (the suite runs against
                      the sources at step 8; its dev-key fixture must never
                      ship), the site+app ZIP's site half is the BAKED
                      visitor view (F2-contained) rather than the files/site
                      sources, and every preview ZIP carries a
                      README-INTERNAL.txt at its root.
                      SECURITY F1/F2 (Oct 17): the six DRAFT pack masters are
                      EXCLUDED at bake time (sitemap scrubbed to match), every
                      view root is marked _PREVIEW_ONLY_DO_NOT_HOST with
                      noindex signals, and the build FAILS if a master is
                      found in a baked view or in any ZIP source.
                      SECURITY F3 (Oct 17): the app copy's keyed datasets are
                      AES-256-GCM-encrypted into vault.enc.json (bank.js
                      stubbed, data.js redacted, QOTD pool replaced with the
                      public engine), the F3 guard FAILS the build on any
                      plaintext keyed content in the baked app, and both app
                      ZIPs pack the baked app — never the plaintext sources.
  9b. baked a11y guard — qa.py --baked: every baked page keeps its <main>,
                      skip link, single <h1>; corpus aria-live floor holds
 10. zips           — prevention-desk-views.zip, -app.zip, -site-and-app.zip

The analytics tag is injected HERE (not hand-edited into pages) so regeneration
can never wipe it; analytics.js itself stays dormant until the launch sitting.
"""
import glob, os, shutil, subprocess, sys, zipfile

HOME = '/home/hatch'
GOAL = f'{HOME}/workspace/goals/side-business-red-tag-prep-exam-products'
SITE = f'{GOAL}/files/site'
APP = f'{GOAL}/files/app'
TB = f'{HOME}/workspace/tmp-build'
VIEWS = f'{TB}/views'
OUT = f'{HOME}/workspace/your_files'
ANALYTICS = '<script src="analytics.js" defer></script>'

def run(name, cmd, cwd=None):
    print(f'\n=== {name} ===')
    try:
        # A hung generator must fail the build, not hang it forever (the
        # daily-health cron runs this unattended).
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=900)
    except subprocess.TimeoutExpired:
        print(f'\nBUILD STOPPED at step: {name} (timed out after 900s). Fix and re-run.')
        sys.exit(1)
    tail = (r.stdout.strip().split('\n') or [''])[-3:]
    for line in tail:
        print(' ', line)
    if r.returncode != 0:
        print(r.stdout[-2000:])
        print(r.stderr[-2000:])
        print(f'\nBUILD STOPPED at step: {name} (exit {r.returncode}). Fix and re-run.')
        sys.exit(1)

def inject_analytics(html):
    if 'analytics.js' in html:
        return html
    return html.replace('</body>', ANALYTICS + '</body>', 1)

# --- Security F1/F2 fix round (Oct 17, 2026) -------------------------------
# The six DRAFT pack masters are review furniture. They must NEVER appear in
# a baked view or a packed ZIP: ff1-pack.html / emt-pack.html render UNRELEASED
# Wave-1 draft banks WITH answer keys. Exclusion happens HERE, at bake time —
# not as a manual upload step (see goal hidden_files/deploy-exclusions.md and
# the Security Tier-Integrity audit §2/§7). sample-pack.html is the legitimate
# public sample directory and is NOT in this list.
PACK_MASTERS = ('ff1-pack.html', 'ff2-pack.html', 'fi1-pack.html',
                'fi2-pack.html', 'cfi-pack.html', 'emt-pack.html')

PREVIEW_MARKER = (
    'PREVIEW ONLY — DO NOT HOST\n'
    '==========================\n'
    'This folder is an internal, owner-only preview bake of The Prevention\n'
    'Desk. It is NOT the product and must never be uploaded to a public\n'
    'host. Tiering in these bakes is presentational only (Security\n'
    'Tier-Integrity audit, Oct 17 2026, finding F2). Production serves\n'
    'the webapp only. Old preview links are considered burned.\n')

def assert_no_pack_masters(root, label):
    """Fail closed: any DRAFT pack master found under root stops the build."""
    found = []
    for dirpath, _dirs, files in os.walk(root):
        for fn in files:
            if fn in PACK_MASTERS:
                found.append(os.path.join(dirpath, fn))
    if found:
        print('\n*** BUILD STOPPED — SECURITY F1 GUARD ***')
        print(f'DRAFT pack master(s) found in {label}:')
        for f in found:
            print('  ', f)
        print('These files render unreleased draft banks with answer keys.')
        print('They are excluded at bake time; if one reappeared, a generator')
        print('or copy step changed — fix that step, never waive this guard.')
        sys.exit(1)

def exclude_pack_masters(dst, label):
    """Remove the masters from a freshly copied tree + scrub its sitemap."""
    for m in PACK_MASTERS:
        p = os.path.join(dst, m)
        if os.path.exists(p):
            os.remove(p)
            print(f'  excluded DRAFT master from {label}: {m}')
    sm = os.path.join(dst, 'sitemap.xml')
    if os.path.exists(sm):
        s = open(sm, encoding='utf-8').read()
        lines = s.split('\n')
        kept = [ln for ln in lines
                if not ('<loc>' in ln and any(m in ln for m in PACK_MASTERS))]
        if len(kept) != len(lines):
            print(f'  sitemap scrubbed in {label}: '
                  f'{len(lines) - len(kept)} master URL(s) removed')
            s = '\n'.join(kept)
            open(sm, 'w', encoding='utf-8').write(s)
        if any(m in s for m in PACK_MASTERS):
            print(f'\n*** BUILD STOPPED — SECURITY F1 GUARD: sitemap in '
                  f'{label} still names a DRAFT pack master ***')
            sys.exit(1)

def mark_preview_only(dst):
    """F2 enforcement: machine-readable preview marker + noindex signals.

    The source robots.txt invites indexing (right for the real domain); a
    bake must do the opposite, so the baked copies get Disallow-all robots
    and an X-Robots-Tag block appended to their _headers (source untouched).
    """
    open(os.path.join(dst, '_PREVIEW_ONLY_DO_NOT_HOST'), 'w',
         encoding='utf-8').write(PREVIEW_MARKER)
    open(os.path.join(dst, 'robots.txt'), 'w',
         encoding='utf-8').write('User-agent: *\nDisallow: /\n')
    hdrs = os.path.join(dst, '_headers')
    block = '/*\n  X-Robots-Tag: noindex, nofollow\n'
    if os.path.exists(hdrs):
        cur = open(hdrs, encoding='utf-8').read()
        if 'X-Robots-Tag' not in cur:
            open(hdrs, 'w', encoding='utf-8').write(
                cur.rstrip('\n') + '\n\n' + block)
    else:
        open(hdrs, 'w', encoding='utf-8').write(block)

def bake():
    print('\n=== bake views ===')
    if os.path.exists(VIEWS):
        shutil.rmtree(VIEWS)
    os.makedirs(VIEWS)
    open(f'{VIEWS}/_PREVIEW_ONLY_DO_NOT_HOST', 'w',
         encoding='utf-8').write(PREVIEW_MARKER)
    picker = open(f'{TB}/picker.html', encoding='utf-8').read()
    open(f'{VIEWS}/index.html', 'w', encoding='utf-8').write(inject_analytics(picker))
    shutil.copy(f'{SITE}/analytics.js', f'{VIEWS}/analytics.js')
    viewtpl = open(f'{TB}/view_template.js', encoding='utf-8').read()
    for tier in ('visitor', 'member', 'plus'):
        dst = f'{VIEWS}/{tier}'
        shutil.copytree(SITE, dst)
        exclude_pack_masters(dst, tier)   # SECURITY F1: fail-closed, below
        mark_preview_only(dst)             # SECURITY F2: preview marker/noindex
        # Grand Audit L3-01 (Oct 18, 2026): tier scrub — a tier's bytes
        # carry only the datasets at/below that tier (tier_scrub.py,
        # fail-closed with a post-scrub census). PLUS view untouched.
        import tier_scrub as _ts
        for _name in ('games.html', 'flashcards.html', 'timed-bank.js',
                      # Homepage Build (Oct 18, 2026): Today's Mission is a
                      # member surface — its section is removed from the
                      # visitor view's bytes (tier_scrub.scrub_home).
                      'index.html',
                      'qotd-archive.html', 'lab-data.js', 'practicals-data.js',
                      'dailyboard-data.js', 'watchme-data.js', 'walkpath-data.js',
                      # Tier Funnel B2 (Oct 18, 2026): member page bodies
                      # (glossary / study-plan / calculators) stubbed out
                      # of the visitor view's bytes — display-hidden is
                      # not scrubbed (tier_scrub.scrub_page_bodies).
                      'glossary.html', 'study-plan.html', 'calculators.html'):
            _p = f'{dst}/{_name}'
            if os.path.exists(_p):
                _src = open(_p, encoding='utf-8').read()
                open(_p, 'w', encoding='utf-8').write(
                    _ts.scrub_tier_file(_name, _src, tier))
        open(f'{dst}/view.js', 'w', encoding='utf-8').write(viewtpl.replace('__TIER__', tier))
        for f in glob.glob(dst + '/*.html'):
            s = open(f, encoding='utf-8').read()
            s = s.replace('<body>', f"<body><script>document.body.classList.add('tier-{tier}')</script>", 1)
            s = s.replace('</body>', '<script src="view.js"></script><script src="bottomnav.js" defer></script></body>', 1)
            open(f, 'w', encoding='utf-8').write(inject_analytics(s))
        # SECURITY F3 / Foundation F-08 (Oct 17, 2026): the baked site tiers
        # ship the PUBLIC QOTD engine (empty pool + today's one published
        # question) — the full 390-question pool with answer keys never
        # ships in any bake, per the Coordinator's F-08 ruling (License
        # Enforcement record). The site loses no feature: past days are
        # baked archive HTML, and signed-in users draw the pool from the
        # app vault. The files/site SOURCES keep the full pool (dev
        # sources, never hosted — the same record re-confirms that).
        import qotd_pool as _qpt
        open(f'{dst}/qotd-pool.js', 'w', encoding='utf-8').write(
            _qpt.public_js_source())
        print(f'  {tier} baked (qotd-pool.js = public engine, F-08)')
    appdst = f'{VIEWS}/app'
    shutil.copytree(APP, appdst)
    # SECURITY F3 correction pass (Oct 17, 2026): the test suite is build
    # tooling, not product — it runs against the sources at step 8 and is
    # excluded from the baked app, so its dev-key fixture can never reach
    # a baked tree or a ZIP (cross-verification Claim 2). tests.html is
    # self-contained (inline runner over checks.js) and is NOT excluded.
    _tests_dir = os.path.join(appdst, 'tests')
    if os.path.isdir(_tests_dir):
        shutil.rmtree(_tests_dir)
        print('  excluded app tests/ from the bake (suite runs on sources)')
    # Site Review F-08 (Oct 18, 2026) supersedes the tests.html half of
    # the F3 call above: tests.html is the same test tooling (an inline
    # runner over checks.js), not a product page - it leaves the baked
    # app here, and the app SW precache in the app sources drops it too,
    # so nothing shipped installs it on a member's device.
    _tests_html = os.path.join(appdst, 'tests.html')
    if os.path.exists(_tests_html):
        os.remove(_tests_html)
        print('  excluded app tests.html from the bake (Site Review F-08)')
    mark_preview_only(appdst)              # SECURITY F2: app bake is a preview too
    for f in glob.glob(appdst + '/*.html'):
        content = open(f, encoding='utf-8').read()
        # A11Y (Round 2): the app bottom nav is static per-page markup and
        # its visible .active class is added by runtime scripts; assistive
        # tech needs aria-current in the HTML itself. Stamp this page's
        # own nav link in the baked copy only (sources untouched). Pages
        # that are not nav destinations (qotd-archive, tests) get none.
        _base = os.path.basename(f)
        _ns = content.find('<nav class="bottomnav"')
        if _ns >= 0:
            _ne = content.find('</nav>', _ns)
            # Insert after the href attribute itself: most pages use
            # <a href="x">, but profile.html's link is <a class="active"
            # href="x"> — attribute order must not matter.
            _href = f'href="{_base}"'
            _hi = content.find(_href, _ns, _ne)
            if _hi >= 0:
                _ins = _hi + len(_href)
                content = content[:_ins] + ' aria-current="page"' + content[_ins:]
        open(f, 'w', encoding='utf-8').write(inject_analytics(content))
    print('  app copied')
    # SECURITY F3 (Oct 17, 2026): the baked app is the public payload (hosted
    # artifact / future store TWA), so its paid-bank + member/PLUS keyed data
    # ships ENCRYPTED, never as readable JS. vault_bake.mjs extracts the
    # datasets from the fresh copy and AES-256-GCM-encrypts them into
    # vault.enc.json — since Fix Loop B (Oct 17, 2026), TWO envelopes in one
    # v2 file: member datasets under the member key, PLUS datasets (Lookup
    # Racer + the QOTD pool) under their own PLUS key, which /api/app/unlock
    # serves only to PLUS accounts. The bake stubs bank.js and redacts
    # data.js; the QOTD pool file is replaced with the public engine (empty
    # pool + today's one public question); PDVault (vault.js) decrypts after
    # a sign-in unlock. f3_guard.py then fails the build if any plaintext
    # keyed content survives. Fail closed at every step.
    import subprocess as _sp
    r = _sp.run(['node', f'{TB}/vault_bake.mjs', appdst],
                capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    if r.returncode != 0:
        print(r.stderr[-2000:])
        print('\nBUILD STOPPED — SECURITY F3 vault bake failed (see above).')
        sys.exit(1)
    import qotd_pool as _qp
    # App bake: today-only public engine (include_window=False) — the F3
    # guard forbids pool stems as plaintext in the app payload beyond
    # today's published item; the app serves other days from the vault.
    # The static tiers carry the L3-02 window (no envelope exists there).
    open(f'{appdst}/qotd-pool.js', 'w', encoding='utf-8').write(
        _qp.public_js_source(include_window=False))
    print('  F3: qotd-pool.js replaced with the public engine '
          '(no pool; today-only item)')
    r = _sp.run(['python3', f'{TB}/f3_guard.py', appdst],
                capture_output=True, text=True, timeout=300)
    print(r.stdout.strip())
    if r.returncode != 0:
        print(r.stderr[-2000:])
        print('\nBUILD STOPPED — SECURITY F3 guard failed (see above).')
        sys.exit(1)
    # P7 fix (Oct 16) + CB-1 (Oct 19, 2026): stamp the service-worker cache
    # name in every baked view with the build DATETIME plus a short content
    # hash of the view's files — a date-only stamp (pd-YYYYMMDD) let a
    # same-day fix-deploy share the old cache name, so the cache-first
    # worker kept serving the pre-fix pages to installed users. The stamp
    # now changes whenever the build moment OR any baked byte changes, so
    # the activate handler purges the old cache on the next visit. Source
    # files keep the 'pd-v1' / 'pd-app-v1' templates.
    import datetime as _dt, re as _re3, hashlib as _hl
    _now = _dt.datetime.now().strftime('%Y%m%dT%H%M%S')
    for _sw in glob.glob(VIEWS + '/*/sw.js'):
        _viewdir = os.path.dirname(_sw)
        _h = _hl.sha256()
        for _root, _dirs, _files in os.walk(_viewdir):
            _dirs.sort()
            for _fn in sorted(_files):
                _fp = os.path.join(_root, _fn)
                _h.update(os.path.relpath(_fp, _viewdir).encode())
                _h.update(open(_fp, 'rb').read())
        _stamp = f'pd-{_now}-{_h.hexdigest()[:8]}'
        _t = open(_sw, encoding='utf-8').read()
        _t = _re3.sub(r"const C='[^']*'", f"const C='{_stamp}'", _t, count=1)
        _t = _re3.sub(r'const VERSION = "[^"]*"', f'const VERSION = "{_stamp}-app"', _t, count=1)
        open(_sw, 'w', encoding='utf-8').write(_t)
        print('  sw cache stamped', _stamp, '->', os.path.relpath(_sw, VIEWS))
    # Guard: a baked page must never be empty (a nested open('w')/read once
    # truncated the whole app copy to 0 bytes and shipped it).
    empty = [f for f in glob.glob(VIEWS + '/**/*.html', recursive=True) if os.path.getsize(f) == 0]
    if empty:
        print('BUILD STOPPED: empty baked pages:', empty)
        sys.exit(1)
    # SECURITY F1: final proof pass over the whole bake tree — a DRAFT pack
    # master anywhere under views/ (any tier, any depth) fails the build.
    assert_no_pack_masters(VIEWS, 'baked views')
    print('  SECURITY F1 guard: no DRAFT pack masters in any baked view')

# SECURITY F3 correction pass (Oct 17, 2026): every preview ZIP states what
# it is at its root — an internal review artifact, never a hostable site.
ZIP_README = (
    'INTERNAL PREVIEW — contains full question banks for review only.\n'
    'Do not host publicly, do not share the link.\n'
    'Production serves the webapp only.\n')

def zip_tree(src_dir, zip_path, arc_root=None, extra_files=None):
    # SECURITY F1 guard: NO zip this pipeline writes may contain a DRAFT pack
    # master — fail closed before a single byte is packed.
    if os.path.isdir(src_dir):
        assert_no_pack_masters(src_dir,
                               f'zip source for {os.path.basename(zip_path)}')
    # Write to a temp file and rename, so a crash mid-zip can never leave a
    # corrupt archive sitting at the deliverable path.
    tmp_path = zip_path + '.tmp'
    with zipfile.ZipFile(tmp_path, 'w', zipfile.ZIP_DEFLATED) as z:
        for arc, text in (extra_files or {}).items():
            z.writestr(arc, text)
        for root, _dirs, files in os.walk(src_dir):
            for fn in files:
                full = os.path.join(root, fn)
                rel = os.path.relpath(full, src_dir)
                z.write(full, os.path.join(arc_root, rel) if arc_root else rel)
    os.replace(tmp_path, zip_path)
    print(f'  wrote {zip_path} ({os.path.getsize(zip_path)//1024} KB)')

def main():
    run('build_pack', ['python3', f'{TB}/build_pack.py'])
    run('gen_diagdata', ['python3', f'{TB}/gen_diagdata.py'])
    run('gen_certs', ['python3', f'{TB}/gen_certs.py'])
    run('gen_qotd', ['python3', f'{TB}/gen_qotd.py'])
    run('buy_gen', ['python3', f'{TB}/buy_gen.py'])
    run('gen_flashcards', ['python3', f'{TB}/gen_flashcards.py'])
    run('gen_studyplan', ['python3', f'{TB}/gen_studyplan.py'])
    run('import_banks', ['python3', f'{TB}/import_banks.py'])
    run('corpus freshness gate', ['node', f'{TB}/corpus_freshness.mjs'])
    run('gen_lab', ['python3', f'{TB}/gen_lab.py'])
    run('gen_practicals', ['python3', f'{TB}/gen_practicals.py'])
    run('site qa', ['python3', f'{TB}/qa.py'])
    run('app tests', ['node', 'tests/run-tests.mjs'], cwd=APP)
    bake()
    run('baked a11y guard', ['python3', f'{TB}/qa.py', '--baked'])
    print('\n=== zips ===')
    _readme = {'README-INTERNAL.txt': ZIP_README}
    zip_tree(VIEWS, f'{OUT}/prevention-desk-views.zip', extra_files=_readme)
    # SECURITY F3: the app ZIP packs the BAKED app (vault-encrypted), never
    # the plaintext sources — a ZIP is a shippable payload too. (This also
    # ends the old structural warning that the app ZIP carried no bake
    # stamps: it now IS the bake, service-worker stamp included.)
    zip_tree(f'{VIEWS}/app', f'{OUT}/prevention-desk-app.zip',
             arc_root='app', extra_files=_readme)
    # site+app combined: stage both under one root
    stage = f'{TB}/zipstage'
    if os.path.exists(stage):
        shutil.rmtree(stage)
    os.makedirs(stage)
    # SECURITY F3 correction pass (Oct 17, 2026): the site half is the BAKED
    # visitor view — the F2-contained copy (preview marker, Disallow-all
    # robots, X-Robots-Tag headers) — NOT the files/site sources, which carry
    # production robots ("Allow: /") and no containment (cross-verification
    # Claim 6). Every ZIP's contents now come from the baked views trees.
    shutil.copytree(f'{VIEWS}/visitor', f'{stage}/site')
    # Belt-and-braces: the masters were already excluded when the view was
    # baked; re-check the staged copy anyway (zip_tree's F1 guard re-proves
    # it at pack time).
    for m in PACK_MASTERS:
        p = f'{stage}/site/{m}'
        if os.path.exists(p):
            os.remove(p)
    # SECURITY F3: the app half is the BAKED app (vault-encrypted), as above.
    shutil.copytree(f'{VIEWS}/app', f'{stage}/app')
    zip_tree(stage, f'{OUT}/prevention-desk-site-and-app.zip',
             extra_files=_readme)
    shutil.rmtree(stage)
    print('\nBUILD OK — all suites green, views baked, ZIPs fresh.')

if __name__ == '__main__':
    main()
